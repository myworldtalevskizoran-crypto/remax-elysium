'use server';
import {createHmac} from 'node:crypto';
import {headers} from 'next/headers';
import {z} from 'zod';
import {publicDatabase} from '@/lib/supabase/public';
import {serviceDatabase} from '@/lib/supabase/service';
import {deliverEnquiry} from '@/lib/enquiry-mail';
import {hasDatabase} from '@/lib/env';

const schema = z.object({
  id:z.uuid(), intent:z.enum(['buy','rent','sell','let','property','viewing']),
  name:z.string().trim().min(2).max(150), email:z.email().max(254), phone:z.string().trim().max(40),
  message:z.string().trim().min(3).max(4000), privacy:z.literal('on'), property:z.union([z.uuid(),z.literal('')]),
});

export async function submitEnquiry(_previous:string, form:FormData):Promise<string> {
  const input = schema.safeParse(Object.fromEntries(form));
  if (!input.success) return 'Please check your contact details, message and acknowledgement.';
  const token = process.env.WEBSITE_ENQUIRY_TOKEN;
  const secret = token || process.env.SUPABASE_SECRET_KEY;
  if (!hasDatabase() || !secret) return 'Online submission is unavailable. Please use the office email or WhatsApp link.';
  const d = input.data;
  const db = token ? publicDatabase() : serviceDatabase();
  const ip = process.env.VERCEL === '1' ? (await headers()).get('x-vercel-forwarded-for')?.split(',')[0].trim() : 'local';
  const bucket = createHmac('sha256',secret).update('enquiry:'+ (ip || 'unknown')).digest('hex');
  const {error,data} = await db.rpc('submit_website_enquiry',{submission_id:d.id, intent:d.intent, contact_name:d.name,
    contact_email:d.email, contact_phone:d.phone,enquiry_message:d.message,listing_id:d.property || null,server_token:token || null,rate_bucket:bucket});
  if (data === 'limited') return 'Too many submissions. Please try again in 15 minutes.';
  if (error || data !== 'received') return 'Your enquiry could not be saved. Please retry or contact the office.';
  if (process.env.SUPABASE_SECRET_KEY) await deliverEnquiry(d.id).catch(() => {});
  return 'received';
}
