import {randomUUID} from 'node:crypto';
import {MessageCircle, Phone, MapPin} from 'lucide-react';
import {enquiryTypes} from '@/lib/lead';
import {z} from 'zod';
import {residencyGuide} from '@/lib/residency-guide';
import {EnquiryForm} from '@/components/enquiry-form';
import {getCompany} from '@/lib/settings';
import {hasDatabase} from '@/lib/env';
import {whatsappUrl} from '@/lib/whatsapp';
export const metadata={title:'Contact our Gżira real estate office',description:'Request a property viewing, sale valuation or rental shortlist from RE/MAX Elysium. Find our Gżira office, call the team or enquire on WhatsApp.',alternates:{canonical:'/contact'}};

export default async function Contact({searchParams}:{searchParams:Promise<{guide?:string;intent?:string;property?:string;type?:string|string[];location?:string|string[]}>}) {
  const [c,params] = await Promise.all([getCompany(),searchParams]);
  const intent = z.enum(enquiryTypes).catch('general').parse(params.intent);
  const property = z.uuid().safeParse(params.property);
  const address = [c.address,c.officeLocality,c.country].join(', ');
  const contactAvailable = hasDatabase() && Boolean(process.env.WEBSITE_ENQUIRY_TOKEN || process.env.SUPABASE_SECRET_KEY);
  return <div className="container">
    <div className="page-intro"><p className="eyebrow">WE’RE HERE FOR YOUR NEXT CHAPTER</p><h1>Let’s find your place.</h1></div>
    <div className="contact-layout"><section>
      <h2>A conversation<br/><em>is a good place to start.</em></h2>
      <p className="body-copy">Buying, renting, selling or letting? Talk to our Gżira team about what you have in mind.</p>
      <div className="contact-actions">
        <a className="button primary" href={whatsappUrl(c.whatsapp)}><MessageCircle size={18}/>WhatsApp {c.whatsapp}</a>
        <a className="button secondary" href={'tel:'+c.phone.replaceAll(' ','')}><Phone size={18}/>Call {c.phone}</a>
      </div>
      <EnquiryForm residency={params.guide===residencyGuide.slug} key={intent+params.property+(params.guide===residencyGuide.slug?residencyGuide.slug:'')} id={randomUUID()} intent={intent} property={property.success?property.data:''} defaults={{location:[params.location].flat().filter(Boolean).join(', ').slice(0,280),type:[params.type].flat().filter(Boolean).join(', ').slice(0,160)}} available={contactAvailable} email={c.email}/>
    </section><aside className="contact-panel">
      <h2>{c.name}</h2><p className="footer-slogan">{c.slogan}</p>
      <div className="contact-item"><h3>Our office</h3><p>{address}</p></div>
      <div className="contact-item"><h3>Email</h3><a href={'mailto:'+c.email}>{c.email}</a></div>
      <div className="contact-item"><h3>Website</h3><a href={'https://'+c.domain}>{c.domain}</a></div>
      <iframe className="office-map" title="RE/MAX Elysium office location" loading="lazy" allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin" src={'https://www.google.com/maps?q='+encodeURIComponent(address)+'&output=embed'}/>
      <a className="button secondary" href={c.mapsUrl} target="_blank" rel="noopener noreferrer"><MapPin size={18}/>Get Directions</a>
    </aside></div>
  </div>;
}
