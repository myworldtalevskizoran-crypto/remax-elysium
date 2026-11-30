import Link from 'next/link';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {requireAdmin} from '@/lib/auth';
import {getCompany} from '@/lib/settings';
import {officeContactSchema} from '@/lib/office-contact';

async function save(form: FormData) {
  'use server';
  const {db} = await requireAdmin();
  const result = officeContactSchema.safeParse(Object.fromEntries(form));
  if (!result.success) redirect('/admin/settings?status=invalid');
  const {error} = await db.from('website_settings').upsert({key:'office_contact', value:result.data});
  if (error) redirect('/admin/settings?status=error');
  revalidatePath('/', 'layout');
  redirect('/admin/settings?status=saved');
}

export default async function Settings({searchParams}: {searchParams:Promise<{status?:string}>}) {
  await requireAdmin();
  const [office, params] = await Promise.all([getCompany(), searchParams]);
  return <section className="container content-narrow">
    <Link className="text-link" href="/admin">Administration</Link>
    <h1>Website settings</h1>
    <h2>Office contact details</h2>
    {params.status === 'saved' && <p role="status">Contact details saved.</p>}
    {params.status === 'invalid' && <p role="alert">Use different international numbers, a valid email, a street address and a Google Maps link.</p>}
    {params.status === 'error' && <p role="alert">The contact details could not be saved.</p>}
    <form action={save} className="admin-editor">
      <label>Company name<input name="name" defaultValue={office.name} required/></label>
      <label>Slogan<input name="slogan" defaultValue={office.slogan} required/></label>
      <label>Website domain<input name="domain" defaultValue={office.domain} required/></label>
      <label>Office locality<input name="officeLocality" defaultValue={office.officeLocality} required/></label>
      <label>Country<input name="country" defaultValue={office.country} required/></label>
      <label>Mobile phone<input name="phone" type="tel" defaultValue={office.phone} required/></label>
      <label>WhatsApp number<input name="whatsapp" type="tel" defaultValue={office.whatsapp} required/></label>
      <label>Office email and enquiry recipient<input name="email" type="email" defaultValue={office.email} required/></label>
      <label>Office street address<input name="address" defaultValue={office.address} required/></label>
      <label>Google Maps link<input name="mapsUrl" type="url" defaultValue={office.mapsUrl} required/></label>
      <button className="button primary">Save contact details</button>
    </form>
  </section>;
}
