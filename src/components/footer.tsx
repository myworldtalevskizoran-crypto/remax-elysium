import Link from 'next/link';
import {whatsappUrl} from '@/lib/whatsapp';
import {BrandLogo} from './brand-logo';
import {getCompany} from '@/lib/settings';
export async function Footer() {
  const c=await getCompany();
  return <footer className="site-footer"><div className="container">
    <div className="footer-main"><div><Link className="footer-brand" href="/" aria-label="RE/MAX Elysium home"><BrandLogo footer/></Link><p className="footer-slogan">{c.slogan}</p><p>{c.officeLocality}, {c.country}</p></div>
    <div><h2>Find your place</h2><Link href="/properties?transaction=for-sale">Properties for sale</Link><Link href="/properties?transaction=to-rent">Properties to rent</Link><Link href="/properties?collection=luxury">Luxury properties</Link><Link href="/properties?collection=commercial">Commercial properties</Link></div>
    <div><h2>For you</h2><Link href="/properties?collection=investment">Investment opportunities</Link><Link href="/contact?intent=sell">Sell your property</Link><Link href="/contact?intent=let">Let your property</Link><Link href="/contact">Find me a property</Link></div>
    <div><h2>Let’s talk</h2><a href={`tel:${c.phone.replaceAll(' ','')}`}>Mobile {c.phone}</a><a href={whatsappUrl(c.whatsapp)}>WhatsApp {c.whatsapp}</a>{c.email&&<a href={`mailto:${c.email}`}>{c.email}</a>}<a href={c.mapsUrl}>{c.address}, {c.officeLocality}, {c.country}</a><a href={`https://${c.domain}`}>{c.domain}</a><Link href="/contact">Contact our Gżira office</Link><Link href="/about">About RE/MAX Elysium</Link></div></div>
    <div className="footer-bottom"><p>© {new Date().getFullYear()} {c.name}. {c.slogan}.</p><p><Link href="/privacy">Privacy Policy</Link> · <Link href="/data-deletion">Data Deletion</Link> · <Link href="/image-credits">Photography credits</Link></p></div>
  </div></footer>;
}
