import type {SupabaseClient} from '@supabase/supabase-js';
import {retrieve,retrievePhoto,SourceError,type Snapshot} from './source.ts';

export const normalise=(s:string)=>s.toLowerCase().replaceAll('ħ','h').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
type Media={url:string;path:string;width:number;height:number;alt:string};
export async function mappedFields(db:SupabaseClient,s:Snapshot,agent:string|null){
  const [loc,types,features]=await Promise.all([db.from('locations').select('id,name,slug,aliases,island').eq('active',true),
    db.from('property_types').select('id,name').eq('active',true),db.from('features').select('id,name').eq('active',true)]);
  if(loc.error||types.error||features.error)throw new Error('Taxonomy could not be loaded.');
  const locality=normalise(s.location??'');
  const known=locality==='zebbug' && s.region==='Central'?'haz-zebbug-malta':'';
  const places=(loc.data??[]).filter(x=>x.slug===known||[x.name,...x.aliases].some(n=>normalise(n)===locality));
  const aliases:Record<string,string>={ac:'airconditioning',pool:'swimmingpool'};
  const names=s.features.map(f=>aliases[normalise(f)]??normalise(f));
  return {slug:((s.title??'property').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,120)||'property')+'-'+s.reference,
    title:s.title,description:s.description,location_id:places.length===1?places[0].id:null,
    property_type_id:types.data?.find(x=>normalise(x.name)===normalise(s.property_type??''))?.id??null,
    price:s.currency==='EUR' && s.price && s.price>0?s.price:null,transaction:s.transaction,bedrooms:s.bedrooms,bathrooms:s.bathrooms,
    internal_area:s.internal_area,external_area:s.external_area,total_area:s.total_area,furnishing:s.furnishing,
    status:s.status??'draft',source_features:s.features,feature_ids:features.data?.filter(f=>names.includes(normalise(f.name))).map(f=>f.id)??[],
    assigned_agent_id:agent,featured:false};
}
export async function runWorker(db:SupabaseClient){
  const {data,error}=await db.rpc('claim_import');
  if(error)throw new Error('Cannot claim queued work.');
  const job=data?.[0];if(!job)return 'idle';
  async function save(patch:Record<string,unknown>){
    const r=await db.from('import_jobs').update({...patch,updated_at:new Date().toISOString()})
      .eq('id',job.id).eq('token',job.token).eq('state','running').select('id').single();
    if(r.error)throw new Error('The job lease is no longer available.');
  }
  try {
    const {data:cfg,error:cfgError}=await db.from('import_settings').select('*').single();
    if(cfgError)throw new Error('Settings unavailable.');
    const snap:Snapshot=job.payload??await retrieve(job.reference);
    if(!job.payload)await save({payload:snap});
    const media:Media[]=job.media??[];
    const end=Math.min(snap.photos.length,media.length+cfg.batch_size);
    for(let i=media.length;i<end;i++){
      await new Promise(resolve=>setTimeout(resolve,2050));
      const url=snap.photos[i];
      let photo;
      try{photo=await retrievePhoto(url);}catch(e){
        if(e instanceof SourceError && e.kind==='removed')throw new SourceError('invalid','A gallery photo is missing. The property itself has not been marked removed.');
        throw e;
      }
      const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',photo.data.buffer as ArrayBuffer)),x=>x.toString(16).padStart(2,'0')).join('');
      const path='imports/'+snap.reference+'/'+digest+'.'+photo.type;
      const uploaded=await db.storage.from('property-photos').upload(path,photo.data,{contentType:photo.mime,upsert:false});
      if(uploaded.error && !/already exists|duplicate/i.test(uploaded.error.message))throw new Error('Original photograph could not be stored.');
      if(!media.some(m=>m.url===url))media.push({url,path,width:photo.width,height:photo.height,alt:(snap.title??snap.reference)+' – photograph '+(i+1)});
      await save({media});
    }
    if(media.length<snap.photos.length){
      await save({state:'pending',lease_until:null,due:new Date(Date.now()+2100).toISOString(),detail:'Gallery download in progress.'});return 'progress';
    }
    // The gallery may reference identical bytes more than once. Keep the first occurrence.
    const unique=media.filter((p,i)=>media.findIndex(other=>other.path===p.path)===i);
    if(unique.length!==media.length)await save({media:unique});
    const fields=await mappedFields(db,snap,cfg.default_agent);
    const finish=await db.rpc('finish_import',{job:job.id,worker:job.token,fields});
    if(finish.error)throw new Error('Draft transaction failed. Review database constraints and retry.');
    return 'done';
  }catch(err){
    const issue=err instanceof SourceError?err:new SourceError('temporary','The importer could not finish this step. Check storage, source connectivity and database configuration.');
    const attempts=job.attempts+1;
    const retry=issue.kind==='temporary' && attempts<4;
    const wait=Math.max(60*2**attempts,issue.delay);
    const {error}=await db.rpc('fail_import',{job_id:job.id,lease:job.token,category:issue.kind,note:issue.message,retry,
      wait_seconds:Math.min(wait,2147483646)});
    if(error)throw new Error('Could not record failure. The lease will expire.');
    return retry?'retry':'failed';
  }
}
