import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {getHomepage} from '@/lib/settings';
import {requireAdmin} from '@/lib/auth';
import {homepageSchema,collectionKeys} from '@/lib/homepage';

async function save(form:FormData){
  'use server';
  const {db}=await requireAdmin();
  const sections=collectionKeys.map(key=>({
    key,title:form.get(key+'-title'),enabled:form.has(key+'-enabled'),limit:Number(form.get(key+'-limit')),
    references:String(form.get(key+'-refs')||'').split(/[\s,]+/).filter(Boolean),
    order:Number(form.get(key+'-order')),
  })).sort((a,b)=>a.order-b.order);
  const parsed=homepageSchema.safeParse({sections,image:form.get('image'),video:form.get('video')});
  if(!parsed.success)redirect('/admin/homepage?state=invalid');
  const {error}=await db.from('website_settings').upsert({key:'homepage',value:parsed.data});
  if(error)redirect('/admin/homepage?state=error');
  revalidatePath('/');
  redirect('/admin/homepage?state=saved');
}
export default async function HomepageManagement({searchParams}:{searchParams:Promise<{state?:string}>}){
  await requireAdmin();
  const [home,params]=await Promise.all([getHomepage(),searchParams]);
  return <div className="container import-page"><h1>Homepage management</h1>
    {params.state&&<p role="status">{params.state==='saved'?'Homepage saved.':params.state==='invalid'?'Check section titles, limits and media URLs. Media must use your Supabase public storage.':'Unable to save homepage settings.'}</p>}
    <form action={save} className="admin-editor"><label>Hero photograph URL<input type="url" name="image" defaultValue={home.image} placeholder="Leave empty for Valletta"/></label>
    <label>Hero video URL<input type="url" name="video" defaultValue={home.video}/></label>
    {home.sections.map((s,i)=><fieldset key={s.key}><legend>{s.title}</legend><div className="form-grid">
      <label><input type="checkbox" name={s.key+'-enabled'} defaultChecked={s.enabled}/>Show section</label>
      <label>Title<input name={s.key+'-title'} defaultValue={s.title} maxLength={80} required/></label>
      <label>Display order<input type="number" name={s.key+'-order'} defaultValue={i+1} min={1} max={99} required/></label>
      <label>Number of properties<input type="number" name={s.key+'-limit'} defaultValue={s.limit} min={1} max={12} required/></label>
      <label>Property references in display order (optional)<input name={s.key+'-refs'} defaultValue={s.references.join(', ')}/></label></div></fieldset>)}
    <button className="button primary">Save homepage</button></form></div>;
}
