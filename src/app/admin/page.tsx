import Link from "next/link";
import {redirect} from 'next/navigation';
import {requireAdmin} from '@/lib/auth';
import {hasDatabase} from '@/lib/env';
import {signOut} from './login/actions';
export const dynamic='force-dynamic';
export const metadata={title:'Administration',robots:{index:false,follow:false}};
export default async function Admin() {
  if(!hasDatabase())redirect('/admin/login');
  const {db,profile}=await requireAdmin();
  const [properties,leads]=await Promise.all([
    db.from('properties').select('id',{count:'exact',head:true}),
    db.from('enquiries').select('id',{count:'exact',head:true}).eq('source','website-contact').eq('status','new').is('reviewed_at',null),
  ]);
  return <div className="container section"><p className="eyebrow">RE/MAX ELYSIUM · ADMINISTRATION</p><h1 style={{fontSize:'3.5rem'}}>Hello, {profile.full_name}.</h1><div className="admin-summary"><div className="metric">Your access<strong>{profile.role}</strong></div><div className="metric">Total properties<strong>{properties.error?'Unavailable':properties.count}</strong></div><Link className="metric" href="/admin/enquiries">New enquiries<strong>{leads.error?'Unavailable':leads.count}</strong></Link></div><Link className="button" href="/admin/properties">Manage properties</Link> <Link className="button secondary" href="/admin/settings">Website settings</Link> <Link className="button secondary" href="/admin/enquiries">Contact enquiries</Link> <Link className="button secondary" href="/admin/analytics">Analytics</Link> <Link className="button primary" href="/admin/importer/single">Import a property</Link><form action={signOut} style={{marginTop:30}}><button className="button secondary" type="submit">Sign out</button></form></div>;
}
