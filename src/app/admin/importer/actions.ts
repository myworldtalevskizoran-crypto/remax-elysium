'use server';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {requireAdmin} from '@/lib/auth';
import {parseEditor} from '@/lib/importer/editor';
import {reference} from '../../../../supabase/functions/property-import-worker/source';
const base='/admin/importer/';
const flag=(form:FormData,key:string)=>form.get(key)==='on';
export async function queue(form:FormData){
 const {db}=await requireAdmin();const raw=String(form.get('items')??form.getAll('refs').join(' ')).trim();
 const single=form.get('entry')==='single';
 const op=form.get('operation')==='sync'?'sync':'import';
 const tokens=raw.split(/[\s,]+/);let refs:string[]=[];
 try{if(!raw||raw.length>300000||tokens.length>(single?1:2000))throw Error();refs=[...new Set(tokens.map(reference))];}
 catch{redirect(base+(single?'single':'bulk')+'?error=references');}
 const result=await db.rpc('queue_imports',{refs,operation:op});
 if(result.error)redirect(base+'history?error=queue');
 redirect(base+'history'+(refs.length===1?'?ref='+refs[0]+(single?'&follow=1':''):''));
}
export async function manageJob(form:FormData){
 const {db}=await requireAdmin();
 const r=await db.rpc('manage_import_job',{job:form.get('id'),action:form.get('action')});
 if(r.error)redirect(base+'history?error=job');revalidatePath(base+'history');
}
export async function syncAll(){
 const {db}=await requireAdmin();const r=await db.rpc('admin_sync_all');
 redirect(base+'history'+(r.error?'?error=queue':''));
}
export async function settings(form:FormData){
 const {db}=await requireAdmin();
 const {error}=await db.from('import_settings').update({default_agent:form.get('agent')||null,default_review:form.get('review'),
 interval_hours:Number(form.get('interval')),batch_size:Number(form.get('batch')),
 auto_sync:flag(form,'auto_sync'),auto_price:flag(form,'auto_price'),auto_status:flag(form,'auto_status'),auto_photos:flag(form,'auto_photos'),
 protect_edits:flag(form,'protect_edits'),unpublish_unavailable:flag(form,'unpublish_unavailable')}).eq('id',true);
 redirect(base+'settings?'+(error?'error=save':'saved=1'));
}
export async function review(form:FormData){
 const {db}=await requireAdmin();const ref=reference(String(form.get('reference')));const fields=parseEditor(form);
 const url=base+'review/'+ref;
 if(!fields)redirect(url+'?error=fields');
 const {error}=await db.rpc('review_import',{ref,expected:Number(form.get('revision')),fields,paths:form.getAll('photos'),make_public:form.get('submit')==='publish',confirmed:flag(form,'verified')});
 if(error)redirect(url+'?error=review');
 revalidatePath('/','layout');redirect(url+'?saved=1');
}
export async function bulkApprove(form:FormData){
 const {db}=await requireAdmin();const selected=form.getAll('selection').map(String);
 if(!flag(form,'verified')||!selected.length||selected.length>100)redirect(base+'properties?error=approval');
 const {data,error}=await db.rpc('approve_import_batch',{selection:selected});
 revalidatePath('/','layout');redirect(base+'properties?'+(error?'error=approval':'approved='+String(data)));
}
export async function linkExisting(form:FormData){
 const {db}=await requireAdmin();const ref=reference(String(form.get('ref')));
 const r=await db.rpc('link_manual_import',{ref});redirect(r.error?base+'history?error=link':base+'history?ref='+ref);
}
