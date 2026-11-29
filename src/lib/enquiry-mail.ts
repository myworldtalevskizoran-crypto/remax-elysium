import 'server-only';
import nodemailer from 'nodemailer';
import {serviceDatabase} from './supabase/service';
import {getCompany} from './settings';

// Claim a short lease so simultaneous submissions and retries do not both send the same message.
export async function deliverEnquiry(id:string) {
  const db = serviceDatabase();
  const {SMTP_HOST:host, SMTP_PORT, SMTP_USER:user, SMTP_PASSWORD:pass, SMTP_FROM:from} = process.env;
  if (!host || !user || !pass || !from) return;
  const port = Number(SMTP_PORT || 465);
  const {data:job} = await db.from('notification_outbox').select('attempts').eq('enquiry_id',id)
    .neq('status','sent').lte('next_attempt_at', new Date().toISOString()).maybeSingle();
  if (!job) return;
  const attempt = job.attempts + 1;
  const {data:claimed} = await db.from('notification_outbox').update({
    attempts:attempt, next_attempt_at:new Date(Date.now()+300000).toISOString(),
  }).eq('enquiry_id',id).eq('attempts',job.attempts).neq('status','sent').select('id').maybeSingle();
  if (!claimed) return;
  const row = () => db.from('notification_outbox');
  try {
    const {data:lead,error} = await db.from('enquiries').select('type,full_name,email,phone,message,property_id').eq('id',id).single();
    if (error || !lead) throw new Error('Lead unavailable');
    const company = await getCompany();
    const mail = nodemailer.createTransport({host,port,secure:port===465,requireTLS:true,auth:{user,pass},
      connectionTimeout:6000,greetingTimeout:6000,socketTimeout:12000,disableFileAccess:true,disableUrlAccess:true});
    await mail.sendMail({from,to:company.email,replyTo:lead.email,messageId:`<${id}@${company.domain}>`,
      subject:`RE/MAX Elysium | ${lead.type} enquiry`,
      text:[lead.full_name, lead.email, lead.phone, lead.message, lead.property_id && 'Listing ID: '+lead.property_id, 'CRM reference: '+id].filter(Boolean).join('\n\n')});
    await row().update({status:'sent',last_error:null}).eq('id',claimed.id).eq('attempts',attempt);
  } catch {
    await row().update({status:'failed',last_error:'Delivery could not be confirmed.'}).eq('id',claimed.id).eq('attempts',attempt);
  }
}
