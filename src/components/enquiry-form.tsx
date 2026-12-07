'use client';
import {enquiryNames} from '@/lib/lead';
import {useActionState,useEffect,useState} from 'react';
import {submitEnquiry} from '@/app/contact/actions';

export function EnquiryForm({id,intent,property,available,email,defaults={},residency=false}:{residency?:boolean;defaults?:{location?:string;type?:string};id:string;intent:string;property:string;available:boolean;email:string}) {
  const [state,action,pending] = useActionState(submitEnquiry,'');
  const [source,setSource]=useState('');
  useEffect(()=>{
    const classify=(raw:string)=>{
      const host=raw.toLowerCase().trim().replace(/^www\./,'');
      const sources:Record<string,string>={'chatgpt.com':'chatgpt','chatgpt':'chatgpt','chat.openai.com':'chatgpt','claude.ai':'claude','claude':'claude','perplexity.ai':'perplexity','perplexity':'perplexity','gemini.google.com':'gemini','gemini':'gemini','copilot.microsoft.com':'copilot','copilot':'copilot','grok.com':'grok','grok':'grok','manus.im':'manus','manus':'manus','kimi.com':'kimi','kimi':'kimi','google.com':'google','google':'google','bing.com':'bing','bing':'bing','facebook.com':'facebook','facebook':'facebook'};
      return sources[host]??'';
    };
    let ref='';
    try{ref=new URL(document.referrer).hostname;}catch{}
    const current=classify(new URLSearchParams(window.location.search).get('utm_source')??'')||classify(ref);
    try{if(current)sessionStorage.setItem('elysium-source',current);setSource(current||sessionStorage.getItem('elysium-source')||'');}catch{setSource(current);}
  },[]);
  if (state==='received') return <p className="setup-notice" role="status">Your enquiry has been saved. Our Gżira team will be in touch.</p>;
  if (!available) return <p className="setup-notice">To {intent==='viewing'?'request a viewing':'send an enquiry'}, email <a className="text-link" href={'mailto:'+email}>{email}</a>. The online form is currently unavailable.</p>;
  return <form action={action} className="auth-form enquiry-form">
    <h3>{intent==='viewing'?'Request a viewing':'Send an enquiry'}</h3>
    <input type="hidden" name="source" value={source}/><input type="hidden" name="id" value={id}/><input type="hidden" name="property" value={property}/>
    <label>Reason for contacting us<select name="intent" defaultValue={intent}>
      {Object.entries(enquiryNames).map(([key,label])=><option key={key} value={key}>{label}</option>)}
    </select></label>
    {residency && <>
      <input type="hidden" name="guide" value="malta-residency-property"/>
      <label>Residency or relocation purpose<select name="programme" defaultValue="">
        <option value="">Select if relevant</option><option>MPRP</option><option>Family relocation</option>
        <option>Property investment</option><option>Professional referral</option><option>Other</option>
      </select></label>
    </>}
    <label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={150}/></label>
    <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
    <label>Telephone with country code<input name="phone" type="tel" autoComplete="tel" required maxLength={40} pattern={'\\+[1-9][0-9 ]{6,28}[0-9]'} placeholder="+356 7760 1936" /></label>
    <details><summary>Property and contact preferences</summary><div className="form-grid">
    <label>Preferred locations<input name="location" maxLength={280} defaultValue={defaults.location}/></label><label>Property type<input name="type" maxLength={160} defaultValue={defaults.type}/></label><label>Budget (€)<input name="budget" type="number" min="0" step=".01"/></label><label>Bedrooms<input type="number" name="bedrooms" min="0" max="99"/></label><label>Moving date<input name="moving" type="date"/></label><label>Contact preference<select name="contactMethod"><option value="">Any</option><option value="email">Email</option><option value="phone">Telephone</option><option value="whatsapp">WhatsApp</option></select></label></div></details>
    <label>Message<textarea name="message" rows={4} required minLength={3} maxLength={4000}/></label>
    <label><input name="privacy" type="checkbox" required/>I agree that RE/MAX Elysium may store my contact details and message to respond to this enquiry.</label>
    <label><input type="checkbox" name="marketing"/>I would also like to receive property marketing from RE/MAX Elysium (optional).</label>
    {state && <p role="alert">{state}</p>}
    <button className="button primary" disabled={pending}>{pending?'Submitting…':'Submit enquiry'}</button>
  </form>;
}
