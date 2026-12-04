import Link from 'next/link';
import {guides} from '@/lib/guides';
export const metadata={title:'Malta property knowledge centre',description:'Guides for buyers, tenants and property investors in Malta, with links to official sources.',alternates:{canonical:'/guides'}};
export default function Guides(){return <section className="container import-page"><h1>Malta property knowledge centre</h1><div className="guide-grid">{guides.map(g=><Link key={g.slug} href={'/guides/'+g.slug}><p className="eyebrow">{g.category}</p><h2>{g.title}</h2><p>{g.intro}</p></Link>)}</div></section>;}
