'use server';
import {createHmac} from 'node:crypto';
import {headers} from 'next/headers';
import {telephone,enquiryTypes} from '@/lib/lead';
import {z} from 'zod';
import {publicDatabase} from '@/lib/supabase/public';
import {serviceDatabase} from '@/lib/supabase/service';
import {deliverEnquiry} from '@/lib/enquiry-mail';
import {deliverWebsiteLead,retryWebsiteLeads} from '@/lib/website-lead-delivery';
import {after} from 'next/server';
import {hasDatabase} from '@/lib/env';

const schema = z.object({
  guide:z.literal('malta-residency-property').optional().catch(undefined),
  programme:z.enum(['','MPRP','Family relocation','Property investment','Professional referral','Other']).optional().catch(undefined),
  source:z.enum(['','chatgpt','claude','perplexity','gemini','copilot','grok','manus','kimi','google','bing','facebook']).optional().catch(''),
  id:z.uuid(), intent:z.enum(enquiryTypes),
  name:z.string().trim().min(2).max(150), email:z.email().max(254), phone:telephone,contactMethod:z.enum(['','phone','whatsapp','email']).optional(),marketing:z.literal('on').optional(),location:z.string().trim().max(280).optional(),type:z.string().trim().max(160).optional(),budget:z.string().max(16).regex(/^\d*(?:\.\d{1,2})?$/).optional(),moving:z.union([z.iso.date(),z.literal('')]).optional(),bedrooms:z.string().regex(/^\d{0,2}$/).optional(),
  message:z.string().trim().min(3).max(4000), privacy:z.literal('on'), property:z.union([z.uuid(),z.literal('')]),
});

export async function submitEnquiry(_previous:string, form:FormData):Promise<string> {
  const input = schema.safeParse(Object.fromEntries(form));
  if (!input.success && input.error.issues.some(issue=>issue.path[0]==='phone')) return 'Enter a telephone number with its international country code, for example +356 7760 1936.';
  if (!input.success) return 'Please check your contact details, message and acknowledgement.';
  const token = process.env.WEBSITE_ENQUIRY_TOKEN;
  const secret = token || process.env.SUPABASE_SECRET_KEY;
  if (!hasDatabase() || !secret) return 'Online submission is unavailable. Please use the office email or WhatsApp link.';
  const d = input.data;
  const distribution = process.env.VERCEL_ENV==='production' && Boolean(process.env.SUPABASE_SECRET_KEY);
  const db = distribution ? serviceDatabase() : token ? publicDatabase() : serviceDatabase();
  const ip = process.env.VERCEL === '1' ? (await headers()).get('x-vercel-forwarded-for')?.split(',')[0].trim() : 'local';
  const bucket = createHmac('sha256',secret).update('enquiry:'+ (ip || 'unknown')).digest('hex');
  const {error,data} = await db.rpc(distribution?'submit_website_enquiry_for_distribution':'submit_qualified_enquiry',{submission_id:d.id, intent:d.intent==='valuation'?'sell':['commercial','investment','general','career'].includes(d.intent)?'property':d.intent,
    lead_details:{...(d.guide?{guide:d.guide,programme:d.programme||undefined}:{}),source:d.source||'unknown',purpose:d.intent,location:d.location,type:d.type,budget:d.budget,moving:d.moving,bedrooms:d.bedrooms,contactMethod:d.contactMethod,marketing:d.marketing==='on'}, contact_name:d.name,
    contact_email:d.email, contact_phone:d.phone,enquiry_message:d.message,listing_id:d.property || null,server_token:token || null,rate_bucket:bucket});
  if (data === 'limited') return 'Too many submissions. Please try again in 15 minutes.';
  if (error || data !== 'received') return 'Your enquiry could not be saved. Please retry or contact the office.';
  if (distribution) after(async()=>{
    await deliverWebsiteLead(d.id).catch(()=>console.error('Website lead delivery deferred.'));
    await retryWebsiteLeads().catch(()=>console.error('Website lead retry deferred.'));
  });
  if (process.env.SUPABASE_SECRET_KEY) await deliverEnquiry(d.id).catch(() => {});
  return 'received';
}
