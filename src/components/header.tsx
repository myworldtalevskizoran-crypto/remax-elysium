'use client';
import Link from 'next/link';
import {useRef} from 'react';
import {Heart,Menu,Search,UserRound} from 'lucide-react';
import {BrandLogo} from './brand-logo';
const links=[
  ['Buy','/properties?transaction=for-sale'],['Sell','/contact?intent=sell'],['Rent','/properties?transaction=to-rent'],['Let your property','/contact?intent=let'],
  ['Commercial','/properties?collection=commercial'],['Exclusive properties','/properties?collection=exclusive'],['Locations','/locations'],
  ['Property guides','/guides'],['Investment','/properties?collection=investment'],['About us','/about'],['Careers','/careers'],['Contact','/contact'],
];
export function Header(){
  const menu=useRef<HTMLDetailsElement>(null);
  const close=()=>{if(menu.current)menu.current.open=false;};
  return <header className="site-header" onKeyDown={e=>{if(e.key==='Escape'&&menu.current?.open){close();menu.current.querySelector('summary')?.focus();}}}><div className="container header-inner">
    <Link href="/" className="brand" onClick={close} aria-label="RE/MAX Elysium home"><BrandLogo/></Link>
    <nav className="desktop-nav" aria-label="Property navigation">{links.filter((_,i)=>[0,1,2,4,6].includes(i)).map(([label,href])=><Link key={label} href={href} onClick={close}>{label}</Link>)}</nav>
    <div className="header-tools"><Link href="/account" aria-label="Your account"><UserRound/></Link><Link href="/saved" aria-label="Saved properties"><Heart/></Link><Link href="/properties" aria-label="Search properties"><Search/></Link>
    <details className="site-menu" ref={menu}><summary aria-label="Open main menu"><Menu/></summary><nav aria-label="Main menu">{links.map(([label,href])=><Link key={label} href={href} onClick={close}>{label}</Link>)}</nav></details></div>
  </div></header>;
}
