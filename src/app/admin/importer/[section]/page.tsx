import Link from 'next/link';
import {notFound,redirect} from 'next/navigation';
import {requireAdmin} from '@/lib/auth';
import {importerSections} from '@/lib/importer/navigation';
import {ImportProgress} from '@/components/import-progress';
import {bulkApprove,linkExisting,manageJob,queue,settings,syncAll} from '../actions';

const root='/admin/importer/';
type Query={follow?:string;ref?:string;page?:string;error?:string;saved?:string;approved?:string;state?:string};
const date=(s:string|null)=>s?new Date(s).toLocaleString('en-GB',{timeZone:'Europe/Malta'}):'—';

export default async function ImportScreen({params,searchParams}:{params:Promise<{section:string}>;searchParams:Promise<Query>}){
 const {db}=await requireAdmin();
 const [{section},q]=await Promise.all([params,searchParams]);
 if(!Object.hasOwn(importerSections,section))notFound();
 const heading=importerSections[section as keyof typeof importerSections];
 const page=Math.max(1,Math.floor(Number(q.page)||1)), start=(page-1)*25;
 function pages(count:number|null){
   const href=(n:number)=>({pathname:root+section,query:{...(q.ref?{ref:q.ref}:{}),...(q.state?{state:q.state}:{}),page:n}});
   return <nav className="button-row" aria-label="Pages">{page>1&&<Link href={href(page-1)}>Previous</Link>}{count!==null&&start+25<count&&<Link href={href(page+1)}>Next</Link>}</nav>;
 }
 let body;
 if(section==='single'||section==='bulk'){
   body=<form action={queue} className="admin-editor"><input type="hidden" name="entry" value={section}/><label>{section==='single'?'RE/MAX Malta reference or listing URL':'References or listing URLs'}
    {section==='single'?<input name="items" required maxLength={1024} placeholder="240011172-1560" autoComplete="off"/>:<textarea name="items" rows={8} required maxLength={300000} placeholder="One per line, or separated by commas or spaces"/>}</label>
    <p>Original photographs and listing details are saved privately for review. Source availability estimates must be confirmed before publishing.</p>
    <button className="button primary">{section==='single'?'Import property':'Queue properties'}</button></form>;
 }else if(section==='settings'){
   const [r,a]=await Promise.all([db.from('import_settings').select('*').single(),db.rpc('import_agents')]);if(r.error||a.error)throw Error('Settings unavailable.');
   const c=r.data;
   body=<form className="admin-editor" action={settings}>
    <label>Default agent<select name="agent" defaultValue={c.default_agent??''}><option value="">Office administrator</option>{(a.data as {id:string;full_name:string}[]).map(x=><option key={x.id} value={x.id}>{x.full_name}</option>)}</select></label>
    <label>Initial private status<select name="review" defaultValue={c.default_review}><option value="pending">Pending review</option><option value="draft">Draft</option></select></label>
    <label>Sync interval (hours)<input type="number" name="interval" min="6" max="720" defaultValue={c.interval_hours} required/></label>
    <label>Photos per processing step<input type="number" name="batch" min="1" max="6" defaultValue={c.batch_size} required/></label>
    {Object.entries({auto_sync:'Enable automatic synchronisation',auto_price:'Apply new source prices',auto_status:'Apply confirmed source availability changes',auto_photos:'Apply updated galleries',protect_edits:'Protect administrator edits',unpublish_unavailable:'Unpublish on confirmed unavailability'}).map(([key,label])=><label key={key}><input type="checkbox" name={key} defaultChecked={c[key]}/>{label}</label>)}
    <button className="button primary">Save import settings</button></form>;
 }else if(section==='history'){
   let query=db.from('import_jobs').select('id,reference,kind,state,detail,updated_at,changes,error_kind,media,payload', {count:'exact'});
   if(q.ref)query=query.eq('reference',q.ref);if(q.state)query=query.eq('state',q.state);
   const r=await query.order('created_at',{ascending:false}).order('id').range(start,start+24);if(r.error)throw Error('Import history unavailable.');
   const jobs=r.data??[];
   const refs=[...new Set(jobs.map(j=>j.reference))];
   const [sources,properties]=refs.length?await Promise.all([
     db.from('property_imports').select('reference').in('reference',refs),
     db.from('properties').select('reference,id').in('reference',refs),
   ]):[{data:[],error:null},{data:[],error:null}];
   if(sources.error||properties.error)throw Error('Cannot check current catalog entries.');
   const linked=new Set(sources.data.map(s=>s.reference));
   const ids=new Map(properties.data.map(p=>[p.reference,p.id]));
   if(q.follow==='1'&&q.ref&&jobs[0]?.reference===q.ref&&jobs[0].state==='done'&&linked.has(q.ref))redirect(root+'review/'+jobs[0].reference);
   if(q.follow==='1'&&jobs[0]?.reference===q.ref&&['pending','running'].includes(jobs[0].state))redirect(root+'progress/'+jobs[0].id);
   body=<><form className="toolbar"><input name="ref" placeholder="Filter by reference" defaultValue={q.ref}/><select name="state" defaultValue={q.state??''}><option value="">All results</option>{['pending','running','done','duplicate','failed','cancelled'].map(s=><option key={s}>{s}</option>)}</select><button>Filter history</button></form>
   {jobs.some(j=>['running','pending'].includes(j.state))&&<ImportProgress/>}
   {jobs.length===0&&<p>No matching import jobs.</p>}
   <div className="admin-catalog">{jobs.map(j=><article className="admin-list-row" key={j.id}>
    <strong>{j.reference} · {j.kind} · {j.state}</strong><p>{date(j.updated_at)} · {j.detail||'Waiting for the background worker.'}</p>
    {['pending','running'].includes(j.state)&&<Link className="text-link" href={root+'progress/'+j.id}>View live import</Link>}
    {j.payload?.photos&&<p>{j.media.length} stored images · {j.payload.photos.length} source gallery entries</p>}
    {Object.keys(j.changes).length>0&&<details><summary>Compare changes ({Object.keys(j.changes).length})</summary><pre>{JSON.stringify(j.changes,null,2)}</pre></details>}
    {j.state==='done'&&linked.has(j.reference)&&<Link className="text-link" href={root+'review/'+j.reference}>Review property</Link>}
    {j.state==='duplicate'&&(linked.has(j.reference)||ids.has(j.reference))&&<Duplicate reference={j.reference} linked={linked.has(j.reference)} id={ids.get(j.reference)}/>}
    {['done','duplicate'].includes(j.state)&&!linked.has(j.reference)&&!ids.has(j.reference)&&<p>This property has been removed from the catalogue.</p>}
    {['pending','cancelled','failed'].includes(j.state)&&(j.kind!=='sync'||linked.has(j.reference))&&<form action={manageJob}><input type="hidden" name="id" value={j.id}/><button name="action" value={j.state==='pending'?'cancel':'retry'}>{j.state==='pending'?'Cancel pending import':'Retry import'}</button></form>}
   </article>)}</div>{pages(r.count)}</>;
 }else{
   let list=db.from('property_imports').select('reference,revision,review,source_state,synced_at,property_id,snapshot,properties(title,published,updated_at)',{count:'exact'});
   if(q.ref)list=list.eq('reference',q.ref);
   const [r,c,summary]=await Promise.all([list.order('synced_at',{ascending:false}).order('reference').range(start,start+24),db.from('import_settings').select('auto_sync,next_run').single(),db.rpc('import_dashboard_counts')]);
   if(r.error||c.error||summary.error)throw Error('Imported properties unavailable.');
   const stats=summary.data as Record<string,number>;
   body=<>{section==='sync'&&<><dl className="import-stats">{Object.entries(stats).map(([key,val])=><div key={key}><dt>{key.replaceAll('_',' ')}</dt><dd>{val}</dd></div>)}</dl>
    <p>Next scheduled sync: {c.data.auto_sync?date(c.data.next_run):'Automatic synchronisation is off'}</p><form action={syncAll}><button className="button secondary">Sync all properties</button></form></>}
   <form className="toolbar"><input name="ref" defaultValue={q.ref} placeholder="Filter by reference"/><button>Find property</button></form>
   <form className="admin-editor" action={section==='sync'?queue:bulkApprove}><input name="operation" type="hidden" value="sync"/>
    {r.data.map(row=>{const p=[row.properties].flat()[0];return <article className="admin-list-row" key={row.reference}>
      <label><input type="checkbox" name={section==='sync'?'refs':'selection'} value={section==='sync'?row.reference:[row.reference,row.revision,p?.updated_at??''].join('|')}/>{row.reference} · {p?.published?'Published':'Unpublished'}</label>
      <Link href={root+'review/'+row.reference}><strong>{p?.title??row.snapshot.title??row.reference}</strong></Link>
      <p>{row.review} · Source: {row.source_state} · Last successful sync: {date(row.synced_at)}</p></article>;})}
    {r.data.length>0?(section==='sync'?<button className="button primary">Sync selected properties</button>:<><label><input name="verified" type="checkbox" required/>I have reviewed the selected listings and verified that they are available. Publish them to the shared catalogue.</label><button className="button primary">Approve and publish selected</button></>):<p>No matching properties.</p>}
   </form>{pages(r.count)}</>;
 }
 return <section className="container import-page"><p className="eyebrow">Administration · Property Importer</p><h1>{heading}</h1>
 {q.error&&<p role="alert">The request could not be completed. {q.error==='references'?'Enter valid RE/MAX Malta references or listing URLs.':q.error==='approval'?'Review incomplete or changed listings individually, then retry.':'Refresh the page and check the submitted values.'}</p>}
 {q.saved&&<p role="status">Settings saved.</p>}{q.approved&&<p role="status">{q.approved} listing(s) published.</p>}{body}</section>;
}
function Duplicate({reference,linked,id}:{reference:string;linked:boolean;id?:string}){
 return <div className="toolbar">{id&&<Link href={'/admin/properties/'+id}>View existing property</Link>}
 {linked?<><Link href={root+'review/'+reference}>Compare changes</Link><form action={queue}><input type="hidden" name="items" value={reference}/><button name="operation" value="sync">Update existing property</button></form></>:<form action={linkExisting}><input type="hidden" name="ref" value={reference}/><button>Link existing property for comparison</button></form>}
 <Link href={root+'single'}>Skip import</Link></div>;
}
