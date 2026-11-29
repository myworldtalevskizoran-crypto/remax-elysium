import Link from 'next/link';
import {locations} from '@/lib/taxonomy';
export const metadata={title:'Explore locations in Malta & Gozo',alternates:{canonical:'/locations'}};
export default function Locations() {
  return <div className="container"><div className="page-intro"><p className="eyebrow">FIND YOUR CORNER OF THE ISLANDS</p><h1>Many places.<br/><em>Your place.</em></h1><p>Explore Malta and Gozo. Select a location to search published, available properties.</p></div><div className="locations-directory">{locations.map(x=><Link key={x.slug} href={`/properties?location=${x.slug}`}>{x.name}<small>{x.island}</small></Link>)}</div></div>;
}
