import Link from 'next/link';
import {notFound} from 'next/navigation';
import {requireAdmin} from '@/lib/auth';
import {editorOptions} from '@/lib/importer/options';
import {PropertyFields} from '@/components/property-fields';
import {PhotoOrder} from '@/components/photo-order';
import {saveProperty} from '../../../actions';
import {PublicationControls,PublicationNotice} from '@/components/publication-controls';
import {queue} from '../../actions';
type Asset={path:string;alt?:string};
export default async function ReviewPage({params,searchParams}:{params:Promise<{ref:string}>;searchParams:Promise<{error?:string;saved?:string;field?:string}>}){
 const {db}=await requireAdmin();const [{ref},query]=await Promise.all([params,searchParams]);
 const [r,options]=await Promise.all([db.from('property_imports').select('*').eq('reference',ref).maybeSingle(),editorOptions(db)]);
 if(r.error)throw Error('Unable to load source record.');if(!r.data)notFound();const s=r.data;
 const [live,photos,features]=s.property_id?await Promise.all([db.from('properties').select('*').eq('id',s.property_id).single(),db.from('property_photos').select('storage_path,alt_text').eq('property_id',s.property_id).order('is_main',{ascending:false}).order('sort_order'),db.from('property_features').select('feature_id').eq('property_id',s.property_id)]):[{data:null,error:null},{data:[],error:null},{data:[],error:null}];
 if(live.error||photos.error||features.error)throw Error('Unable to load current property.');
 const current=(photos.data??[]).map(p=>({path:p.storage_path,alt:p.alt_text}));const source=s.media as Asset[];
 const assets=[...current,...source.filter(p=>!current.some(v=>v.path===p.path))];
 const signed=assets.length?await db.storage.from('property-photos').createSignedUrls(assets.map(p=>p.path),3600):{data:[],error:null};
 if(signed.error)throw Error('Unable to preview stored photos.');
 const fields={...s.mapped,...live.data,reference:ref,feature_ids:s.property_id?features.data?.map(x=>x.feature_id):s.mapped.feature_ids};
 const missing=Object.entries(s.snapshot).filter(([,v])=>v==null||v==='').map(([k])=>k.replaceAll('_',' '));
 return <section className="container import-page"><Link href="/admin/importer/properties">← Imported properties</Link><h1>Review property</h1>
 <p>{ref} · {s.review} · {live.data?.published?'Published':'Unpublished'} · Imported {new Date(s.imported_at).toLocaleDateString('en-GB')} · Last sync {new Date(s.synced_at).toLocaleString('en-GB')}</p>
 <a href={s.snapshot.source_url} target="_blank" rel="noreferrer" className="text-link">Original RE/MAX Malta listing</a>
 <p>{s.snapshot.availability_note||'No source availability estimate.'} Verify availability with the office.</p>
 {missing.length>0&&<p>Not supplied by source: {missing.join(', ')}.</p>}
 <details><summary>Compare with the latest source information</summary><dl className="source-facts">{Object.entries(s.snapshot).filter(([k])=>k!=='photos').map(([k,v])=><div key={k}><dt>{k.replaceAll('_',' ')}</dt><dd>{Array.isArray(v)?v.join(', '):String(v??'Not supplied')}</dd></div>)}</dl><Link href={'/admin/importer/history?ref='+ref}>View change history</Link></details>
 <form action={queue}><input type="hidden" name="items" value={ref}/><button className="text-link" name="operation" value="sync">Sync this property</button></form>
 <PublicationNotice {...query} path={live.data?.published?'/properties/'+fields.transaction+'/'+options.locations.find(x=>x.id===fields.location_id)?.slug+'/'+fields.slug:undefined}/>
 <form action={saveProperty} className="admin-editor"><input type="hidden" name="revision" value={s.revision}/><input type="hidden" name="import_ref" value={ref}/>{s.property_id&&<input type="hidden" name="id" value={s.property_id}/>}
 <PropertyFields p={fields} {...options} locked/>
 <PhotoOrder key={s.revision} photos={assets.map((p,i)=>({path:p.path,url:signed.data?.[i]?.signedUrl??null,alt:p.alt||fields.title,selected:!s.property_id||current.some(x=>x.path===p.path)}))}/>
 <PublicationControls published={Boolean(live.data?.published)}/></form>
 {s.property_id&&<Link href={'/admin/properties/'+s.property_id}>Manage this property</Link>}</section>;
}
