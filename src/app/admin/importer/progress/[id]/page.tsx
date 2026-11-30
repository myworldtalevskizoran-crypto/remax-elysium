import Link from 'next/link';
import {notFound,redirect} from 'next/navigation';
import {z} from 'zod';
import {requireAdmin} from '@/lib/auth';
import {ImportProgress} from '@/components/import-progress';
export default async function ImportPreview({params}:{params:Promise<{id:string}>}){
  const {db}=await requireAdmin();const {id}=await params;if(!z.uuid().safeParse(id).success)notFound();
  const {data:j,error}=await db.from('import_jobs').select('reference,state,detail,media,payload,benchmark').eq('id',id).maybeSingle();
  if(error)throw Error('Progress is unavailable.');if(!j||j.benchmark)notFound();
  if(j.state==='done')redirect('/admin/importer/review/'+j.reference);
  const paths=(j.media as {path:string;alt:string}[]).slice(0,60);
  const signed=paths.length?await db.storage.from('property-photos').createSignedUrls(paths.map(x=>x.path),3600):null;
  const urls=new Map(signed?.data?.map(p=>[p.path,p.signedUrl]));
  const s=j.payload;
  return <section className="container import-page"><Link href="/admin/importer/single">Import another property</Link>
    <p className="eyebrow">{j.reference} · Private import</p><h1>{s?.title||'Fetching property information'}</h1>
    {s&&<><p>{s.description}</p><dl className="source-facts">{Object.entries({Location:s.location,Type:s.property_type,Price:s.price==null?null:[s.currency,s.price].join(' '),Bedrooms:s.bedrooms,Bathrooms:s.bathrooms,'Internal area (m²)':s.internal_area,'External area (m²)':s.external_area}).filter(([,v])=>v!=null).map(([name,value])=><div key={name}><dt>{name}</dt><dd>{String(value)}</dd></div>)}</dl>
    <p>{j.media.length} of {s.photos.length} photographs stored.</p><progress value={j.media.length} max={s.photos.length||1} aria-label="Gallery progress"/>
    <div className="photo-order">{paths.map(p=>urls.get(p.path)&&<img key={p.path} src={urls.get(p.path)??undefined} alt={p.alt} loading="lazy"/>)}</div></>}
    {['running','pending'].includes(j.state)?<ImportProgress/>:<p role="status">{j.state} · {j.detail}</p>}
    <p><Link className="text-link" href={'/admin/importer/history?ref='+j.reference}>Import history and retry options</Link></p>
  </section>;
}
