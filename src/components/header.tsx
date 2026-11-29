import Image from 'next/image';
import Link from 'next/link';
import {Menu,Phone} from 'lucide-react';
import {getCompany} from '@/lib/settings';
export async function Header() {
  const company=await getCompany();
  const links=[['Buy','/properties?transaction=for-sale'],['Rent','/properties?transaction=to-rent'],['Locations','/locations'],['About us','/about']];
  return <header className="site-header"><div className="container header-inner">
    <Link href="/" className="brand" aria-label="RE/MAX Elysium home"><Image src="/brand/35850.png" alt="RE/MAX Elysium" width={168} height={77} priority unoptimized/></Link>
    <nav className="desktop-nav" aria-label="Main navigation">{links.map(([name,url])=><Link href={url} key={name}>{name}</Link>)}</nav>
    <a className="header-contact" aria-label={`Call ${company.phone}`} href={`tel:${company.phone.replaceAll(' ','')}`}><Phone size={17} aria-hidden="true"/><span>{company.phone}</span></a><Link className="desktop-contact" href="/contact">Contact</Link>
    <details className="mobile-menu"><summary aria-label="Open navigation"><Menu size={25}/></summary><nav aria-label="Mobile navigation">{[...links,['Contact','/contact']].map(([name,url])=><Link key={name} href={url}>{name}</Link>)}<a href={`tel:${company.phone.replaceAll(' ','')}`}>{company.phone}</a></nav></details>
  </div></header>;
}
