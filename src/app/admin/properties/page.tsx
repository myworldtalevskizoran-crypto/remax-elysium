import Link from 'next/link';
import {requireAdmin} from '@/lib/auth';
export const dynamic='force-dynamic';
export default async function Properties(){
 const {db}=await requireAdmin();
 const {data,error}=await db.from('properties').select('id,reference,title,price,status,published').order('updated_at',{ascending:false}).limit(100);
 return <main className="container section"><Link href="/admin">← Dashboard</Link><h1>Properties</h1><Link className="button" href="/admin/properties/new">Add property</Link>{error?<p role="alert">Unable to load properties.</p>:<div className="admin-catalog">{data?.length===0&&<p>No properties yet.</p>}{data?.map(p=><Link key={p.id} className="admin-list-row" href={'/admin/properties/'+p.id}><strong>{p.title}</strong><span>{p.reference} · €{Number(p.price).toLocaleString('en-MT')}</span><span>{p.status} · {p.published?'Published':'Private'}</span></Link>)}</div>}</main>;
}
