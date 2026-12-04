import Link from 'next/link';
import {requireAdmin} from '@/lib/auth';
export const dynamic='force-dynamic';
export default async function Properties({searchParams}:{searchParams:Promise<{deleted?:string;q?:string;status?:string;page?:string}>}){
 const {db}=await requireAdmin();const q=await searchParams;
 const page=Math.max(1,Math.floor(Number(q.page)||1)),term=(q.q??'').replace(/[^\p{L}\p{N} -]/gu,'').slice(0,100);
 let query=db.from('properties').select('id,reference,title,price,status,published',{count:'exact'});
 if(term)query=query.or('title.ilike.%'+term+'%,reference.ilike.%'+term+'%');
 if(q.status)query=query.eq('status',q.status);
 const {data,count,error}=await query.order('updated_at',{ascending:false}).order('id').range((page-1)*25,page*25-1);
 return <section className="container import-page"><h1>Property management</h1>{q.deleted&&<p role="status">Property deleted. CRM enquiries were retained.</p>}<div className="toolbar"><Link className="button primary" href="/admin/properties/new">Add property</Link><Link href="/admin/importer/single">Import from RE/MAX Malta</Link></div>
 <form className="toolbar"><input name="q" aria-label="Reference or title" defaultValue={term} placeholder="Search reference or title"/><select name="status" aria-label="Availability" defaultValue={q.status??''}><option value="">All statuses</option>{['draft','available','reserved','under-offer','sold','rented','temporarily-unavailable','archived'].map(s=><option key={s}>{s}</option>)}</select><button>Filter</button></form>
 {error?<p role="alert">Unable to load properties.</p>:<div className="admin-catalog">{!data?.length&&<p>No matching properties.</p>}{data?.map(p=><Link key={p.id} className="admin-list-row" href={'/admin/properties/'+p.id}><strong>{p.title}</strong><span>{p.reference} · €{Number(p.price).toLocaleString('en-MT')}</span><span>{p.status} · {p.published?'Published':'Private'}</span></Link>)}</div>}
 <nav className="toolbar">{page>1&&<Link href={{pathname:'/admin/properties',query:{...q,page:page-1}}}>Previous</Link>}{page*25<(count??0)&&<Link href={{pathname:'/admin/properties',query:{...q,page:page+1}}}>Next</Link>}</nav></section>;
}
