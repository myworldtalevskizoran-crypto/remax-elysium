import {MessageCircle,Phone} from 'lucide-react';
import {getCompany} from '@/lib/settings';
import {whatsappUrl} from '@/lib/whatsapp';
export const metadata={title:'Contact our Gżira office',alternates:{canonical:'/contact'}};
const messages:Record<string,string>={
  buy:"Hello, I'm looking to buy a property in Malta. Could we discuss my requirements?",
  rent:"Hello, I'm looking to rent a property in Malta. Could we discuss my requirements?",
  sell:"Hello, I'd like to discuss selling my property with RE/MAX Elysium.",
  let:"Hello, I'd like to discuss letting my property with RE/MAX Elysium.",
};
export default async function Contact({searchParams}:{searchParams:Promise<{intent?:string}>}) {
  const [c,params]=await Promise.all([getCompany(),searchParams]);
  const message=messages[params.intent??'']??"Hello, I'd like to speak with RE/MAX Elysium about property in Malta.";
  return <div className="container"><div className="page-intro"><p className="eyebrow">WE’RE HERE FOR YOUR NEXT CHAPTER</p><h1>Let’s find your place.</h1></div><div className="contact-layout"><div><h2>A conversation<br/><em>is a good place to start.</em></h2><p className="body-copy">Buying, renting, selling or letting? Talk to our Gżira team about what you have in mind.</p><div className="contact-actions"><a className="button primary" href={whatsappUrl(c.whatsapp,message)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true"/>Message us on WhatsApp</a><a className="button secondary" href={`tel:${c.phone.replaceAll(' ','')}`}><Phone size={18} aria-hidden="true"/>Call {c.phone}</a></div></div><aside className="contact-panel"><h2>RE/MAX Elysium</h2><div className="contact-item"><h3>Our office</h3><p>{c.address??c.officeLocality}, {c.country}</p></div><div className="contact-item"><h3>Phone & WhatsApp</h3><a href={`tel:${c.phone.replaceAll(' ','')}`}>{c.phone}</a></div>{c.email&&<div className="contact-item"><h3>Email</h3><a href={`mailto:${c.email}`}>{c.email}</a></div>}<p className="small" style={{marginTop:25}}>Contact us to arrange an office visit or confirm property availability.</p></aside></div></div>;
}
