import Link from 'next/link';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {z} from 'zod';
import {requireAdmin} from '@/lib/auth';
import {deliverEnquiry} from '@/lib/enquiry-mail';
import {deliverWebsiteLead,websiteLeadDeliveryReady} from '@/lib/website-lead-delivery';

async function retry(form:FormData) {
  'use server';
  await requireAdmin();
  const id = z.uuid().parse(form.get('id'));
  await deliverEnquiry(id);
  revalidatePath('/admin/enquiries');
}

async function retryLeadSystem(form:FormData) {
  'use server';
  await requireAdmin();
  const id=z.uuid().parse(form.get('id'));
  await deliverWebsiteLead(id);
  revalidatePath('/admin/enquiries');
}

async function markReviewed(form:FormData) {
  'use server';
  const {db}=await requireAdmin();
  const id=z.uuid().parse(form.get('id'));
  const {data,error}=await db.from('enquiries').update({reviewed_at:new Date().toISOString()})
    .eq('source','website-contact').eq('id',id).eq('status','new').is('reviewed_at',null).select('id');
  if(error || !data?.length) redirect('/admin/enquiries?review=error');
  revalidatePath('/admin/enquiries');
  revalidatePath('/admin');
  redirect('/admin/enquiries');
}

export default async function Enquiries({searchParams}:{searchParams:Promise<{review?:string}>}) {
  const {review}=await searchParams;
  const {db} = await requireAdmin();
  const {data,error} = await db.from('enquiries')
    .select('id,status,reviewed_at,type,lead_details,preferred_contact,marketing_consent,full_name,email,phone,message,created_at,properties(reference),notification_outbox(status,next_attempt_at),website_lead_delivery(status,next_attempt_at,reference,last_error)')
    .eq('source','website-contact').order('reviewed_at',{ascending:false,nullsFirst:true}).order('created_at',{ascending:false}).limit(50);
  const ready = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD && process.env.SMTP_FROM && process.env.SUPABASE_SECRET_KEY);
  return <section className="container content-narrow"><Link className="text-link" href="/admin">Administration</Link>
    <h1>Contact enquiries</h1>
    <p>Mark an enquiry as reviewed after checking it. Only unreviewed new enquiries count on the dashboard.</p>
    {review==='error' && <p role="alert">Could not mark the enquiry as reviewed. Please try again.</p>}
    {!ready && <p className="setup-notice">Email delivery requires a configured office mail account and server database key. New enquiries are kept in the CRM.</p>}
    {error && <p role="alert">Enquiries could not be loaded.</p>}
    {!error && !data?.length && <p>No website enquiries yet.</p>}
    <div className="admin-catalog">{data?.map(item => {
      const entry = [item.notification_outbox].flat()[0];
      const property = [item.properties].flat()[0];
      const delivery = [item.website_lead_delivery].flat()[0];
      const isNew = item.status==='new' && !item.reviewed_at;
      return <article key={item.id} className="admin-list-row"><h2>{item.full_name}</h2>
        <p><strong>{isNew?'New':item.reviewed_at?'Reviewed':item.status}</strong></p>
        <p>{item.lead_details?.purpose??item.type} · {new Date(item.created_at).toLocaleDateString('en-MT')}{property && ' · '+property.reference}</p>
        <p><a href={'mailto:'+item.email}>{item.email}</a> {item.phone}</p><p>{item.message}</p>
        <dl>{Object.entries(item.lead_details??{}).filter(([key,value])=>!['purpose','marketing'].includes(key)&&typeof value==='string'&&value).map(([key,value])=><div key={key}><dt>{({contactMethod:'Contact preference',moving:'Moving date',type:'Property type',location:'Locations',bedrooms:'Bedrooms',budget:'Budget (€)'} as Record<string,string>)[key]??key}</dt><dd>{String(value)}</dd></div>)}</dl>
        <p>Marketing consent: {item.marketing_consent?'Yes':'No'}</p><p>Office email: {entry?.status || 'No notification record'}</p>
        <p>Lead System: {delivery?.status==='sent'?'Received · '+delivery.reference:delivery?.status??'Not queued (previous or preview enquiry)'}</p>
        {delivery?.last_error && <p>{delivery.last_error}</p>}
        {isNew && <form action={markReviewed}><input type="hidden" name="id" value={item.id}/><button className="button primary">Mark as reviewed</button></form>}
        {delivery && delivery.status!=='sent' && websiteLeadDeliveryReady() && <form action={retryLeadSystem}><input type="hidden" name="id" value={item.id}/><button className="button secondary" disabled={new Date(delivery.next_attempt_at)>new Date()}>Retry Lead System delivery</button></form>}
        {ready && entry && entry.status !== 'sent' && <form action={retry}><input type="hidden" name="id" value={item.id}/>
          <button className="button secondary" disabled={new Date(entry.next_attempt_at)>new Date()}>Retry email delivery</button></form>}
      </article>;
    })}</div>
  </section>;
}
