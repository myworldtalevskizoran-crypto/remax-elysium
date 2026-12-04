'use server';
import {after} from 'next/server';
import {notifyIndexNow} from '@/lib/indexnow';
import {publicDatabase} from '@/lib/supabase/public';
import {propertyPath} from '@/lib/properties';
import {indexingEnabled} from '@/lib/env';
async function indexedPath(id:unknown):Promise<string|null>{
 if(!indexingEnabled()||typeof id!=='string'||!z.uuid().safeParse(id).success)return null;
 try{const {data}=await publicDatabase().from('property_search').select('transaction,location_slug,slug').eq('id',id).eq('published',true).eq('status','available').maybeSingle();return data?propertyPath(data):null;}catch{return null;}
}
function queueIndexNow(paths:(string|null)[]){const valid=paths.filter((p):p is string=>Boolean(p));if(valid.length)after(async()=>{await notifyIndexNow(valid);});}
import {requireAdmin} from '@/lib/auth';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {z} from 'zod';
import {createHash,randomUUID} from 'node:crypto';
import {inspectImage} from '../../../supabase/functions/property-import-worker/source';
import {parseEditor} from '@/lib/importer/editor';
import {slugify} from '@/lib/taxonomy';
import {publicationError} from '@/lib/importer/publication';
export async function saveProperty(form:FormData){
 const {db}=await requireAdmin();
 const id=z.uuid().nullable().parse(form.get('id')||null);
 const ref=z.string().regex(/^\d{6,12}-\d{1,8}$/).nullable().parse(form.get('import_ref')||null);
 const back=ref?'/admin/importer/review/'+ref:'/admin/properties/'+(id??'new');
 if(!String(form.get('title')??'').trim()){
   const [type,place]=await Promise.all([
     db.from('property_types').select('name').eq('id',form.get('property_type_id')).maybeSingle(),
     db.from('locations').select('name').eq('id',form.get('location_id')).maybeSingle(),
   ]);
   if(type.data&&place.data)form.set('title',type.data.name+' in '+place.data.name);
 }
 if(!String(form.get('slug')??'').trim()){
   const title=slugify(String(form.get('title')??'')).slice(0,100).replace(/-$/,'')||'property';
   const refText=String(form.get('reference')??'').trim();
   form.set('slug',title+'-'+(slugify(refText).slice(0,48).replace(/-$/,'')||'listing')+'-'+createHash('sha256').update(refText).digest('hex').slice(0,10));
 }
 const result=parseEditor(form);
 if(!result.ok)redirect(back+'?error=validation&field='+encodeURIComponent(result.field));
 const intent=z.enum(['save','draft','publish','unpublish']).safeParse(form.get('intent'));
 if(!intent.success)redirect(back+'?error=action');
 const previous=await indexedPath(id);
 const {data,error}=await db.rpc('edit_property_listing',{pid:id,import_ref:ref,
   expected_revision:ref?Number(form.get('revision')):null,fields:result.fields,paths:form.getAll('photos'),intent:intent.data});
 if(error)redirect(back+'?error='+publicationError(error));
 queueIndexNow([previous,await indexedPath(data)]);
 revalidatePath('/','layout');
 redirect((ref?back:'/admin/properties/'+data)+'?saved='+intent.data);
}
export async function deleteProperty(form:FormData){
 const {db}=await requireAdmin();
 const id=z.uuid().parse(form.get('id'));
 const previous=await indexedPath(id);
 const {error}=await db.rpc('delete_catalog_property',{pid:id,expected:form.get('editor_version'),confirmation:form.get('confirmation')});
 if(error)redirect('/admin/properties/'+id+'?error='+publicationError(error));
 queueIndexNow([previous]);
 revalidatePath('/','layout');
 redirect('/admin/properties?deleted=1');
}
export async function signPhotoUpload(id:string){
 const {db}=await requireAdmin();const pid=z.uuid().parse(id);
 const {data}=await db.from('properties').select('id').eq('id',pid).single();if(!data)throw Error('Save the property first.');
 const path='incoming/'+pid+'/'+randomUUID();const signed=await db.storage.from('property-photos').createSignedUploadUrl(path);
 if(signed.error)throw Error('Upload unavailable.');return {path,url:signed.data.signedUrl};
}
export async function attachPhoto(id:string,path:string){
 const {db}=await requireAdmin();const pid=z.uuid().parse(id);
 if(!path.startsWith('incoming/'+pid+'/')||!z.uuid().safeParse(path.split('/')[2]).success||path.split('/').length!==3)throw Error('Invalid upload.');
 const bucket=db.storage.from('property-photos');
 try{
 const {data,error}=await bucket.download(path);if(error||!data||data.size>15728640)throw Error('Invalid upload size.');
 const bytes=new Uint8Array(await data.arrayBuffer());const image=inspectImage(bytes);
 const output='manual/'+pid+'/'+createHash('sha256').update(bytes).digest('hex')+'.'+image.type;
 const stored=await bucket.upload(output,bytes,{contentType:image.mime,upsert:false});
 if(stored.error&&!/duplicate|already exists/i.test(stored.error.message))throw Error('Unable to store photo.');
 const row=await db.rpc('attach_catalog_photo',{pid,object_path:output,w:image.width,h:image.height});
 if(row.error)throw Error('Unable to attach photo.');revalidatePath('/admin/properties/'+pid);
 }finally{await bucket.remove([path]);}
}
