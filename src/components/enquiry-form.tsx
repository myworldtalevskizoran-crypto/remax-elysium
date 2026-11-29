'use client';
import {useActionState} from 'react';
import {submitEnquiry} from '@/app/contact/actions';

export function EnquiryForm({id,intent,property,available,email}:{id:string;intent:string;property:string;available:boolean;email:string}) {
  const [state,action,pending] = useActionState(submitEnquiry,'');
  if (state==='received') return <p className="setup-notice" role="status">Your enquiry has been saved. Our Gżira team will be in touch.</p>;
  if (!available) return <p className="setup-notice">To {intent==='viewing'?'request a viewing':'send an enquiry'}, email <a className="text-link" href={'mailto:'+email}>{email}</a>. The online form is currently unavailable.</p>;
  return <form action={action} className="auth-form enquiry-form">
    <h3>{intent==='viewing'?'Request a viewing':'Send an enquiry'}</h3>
    <input type="hidden" name="id" value={id}/><input type="hidden" name="property" value={property}/>
    <label>Reason for contacting us<select name="intent" defaultValue={intent}>
      <option value="property">Property enquiry</option><option value="viewing">Request a viewing</option>
      <option value="buy">Buy</option><option value="rent">Rent</option><option value="sell">Sell</option><option value="let">Let</option>
    </select></label>
    <label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={150}/></label>
    <label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
    <label>Mobile phone (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={40}/></label>
    <label>Message<textarea name="message" rows={4} required minLength={3} maxLength={4000}/></label>
    <label><input name="privacy" type="checkbox" required/>I agree that RE/MAX Elysium may store my contact details and message to respond to this enquiry.</label>
    {state && <p role="alert">{state}</p>}
    <button className="button primary" disabled={pending}>{pending?'Submitting…':'Submit enquiry'}</button>
  </form>;
}
