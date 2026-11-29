'use server';
import {requireAdmin} from '@/lib/auth';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {z} from 'zod';
import {createHash,randomUUID} from 'node:crypto';
import {inspectImage} from '../../../supabase/functions/property-import-worker/source';
import {parseEditor} from '@/lib/importer/editor';
export async function saveProperty(form:FormData){
 const {db}=await requireAdmin();const pid=z.uuid().safeParse(form.get('id'));
 const back='/admin/properties/'+(pid.success?pid.data:'new');const fields=parseEditor(form);
 if(!fields)redirect(back+'?error=validation');
 const r=await db.rpc('save_catalog_property',{pid:pid.success?pid.data:null,fields,paths:form.getAll('photos'),
 make_public:form.get('published')==='on',confirmed:form.get('verified')==='on'});
 if(r.error)redirect(back+'?error=save');revalidatePath('/','layout');redirect('/admin/properties/'+r.data+'?saved=1');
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
