import Link from 'next/link';
import {Building2,MessageCircle} from 'lucide-react';
import {whatsappUrl,generalMessage} from '@/lib/whatsapp';
export function CollectionState({state,whatsapp}:{state:'ready'|'unconfigured'|'error';whatsapp:string}) {
  return <div className="collection-state"><Building2 size={30} strokeWidth={1} aria-hidden="true"/>
    <h3>{state==='ready'?'Your next place could be a conversation away.':state==='error'?'The property collection is temporarily unavailable.':'Our property collection is being prepared.'}</h3>
    <p>{state==='ready'?'No published properties match this selection. Tell us what you have in mind and we’ll help with your search.':'Contact our Gżira team directly to discuss properties and confirm current availability.'}</p>
    <div className="button-row"><a className="button primary" href={whatsappUrl(whatsapp,generalMessage)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/>Talk to us on WhatsApp</a><Link className="text-link" href="/contact">Contact details</Link></div>
  </div>;
}
