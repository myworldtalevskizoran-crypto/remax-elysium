import 'server-only';
import {serviceDatabase} from './supabase/service';
import {postWebsiteLead} from './website-lead-api';

export const websiteLeadDeliveryReady=()=>process.env.VERCEL_ENV==='production'&&Boolean(process.env.SUPABASE_SECRET_KEY&&process.env.LEAD_SYSTEM_SOURCE_TOKEN);

export async function deliverWebsiteLead(id:string):Promise<void> {
  if(!websiteLeadDeliveryReady())return;
  const db=serviceDatabase();
  const now=new Date().toISOString();
  const {data:job,error}=await db.from('website_lead_delivery')
    .select('payload,attempts').eq('enquiry_id',id).neq('status','sent').lte('next_attempt_at',now).maybeSingle();
  if(error)throw new Error('Website lead queue could not be read.');
  if(!job)return;
  const attempt=job.attempts+1;
  const {data:claimed,error:claimError}=await db.from('website_lead_delivery')
    .update({attempts:attempt,next_attempt_at:new Date(Date.now()+300000).toISOString()})
    .eq('enquiry_id',id).eq('attempts',job.attempts).neq('status','sent').lte('next_attempt_at',now)
    .select('enquiry_id').maybeSingle();
  if(claimError)throw new Error('Website lead delivery could not be claimed.');
  if(!claimed)return;
  const result=await postWebsiteLead(id,job.payload,process.env.LEAD_SYSTEM_SOURCE_TOKEN!);
  const values=result.ok
    ?{status:'sent',reference:result.reference,last_error:null}
    :{status:'failed',last_error:result.reason,next_attempt_at:new Date(Date.now()+Math.min(3600,30*2**Math.min(attempt,7))*1000).toISOString()};
  const saved=await db.from('website_lead_delivery').update(values).eq('enquiry_id',id).eq('attempts',attempt);
  if(saved.error)throw new Error('Website lead delivery status could not be recorded.');
}

// A single request processes a bounded number of due records concurrently.
export async function retryWebsiteLeads(limit=5):Promise<number> {
  if(!websiteLeadDeliveryReady())return 0;
  const {data,error}=await serviceDatabase().from('website_lead_delivery').select('enquiry_id')
    .neq('status','sent').lte('next_attempt_at',new Date().toISOString()).order('next_attempt_at').limit(limit);
  if(error)throw new Error('Website lead queue could not be read.');
  const results=await Promise.allSettled((data??[]).map(r=>deliverWebsiteLead(r.enquiry_id)));
  return results.filter(r=>r.status==='fulfilled').length;
}
