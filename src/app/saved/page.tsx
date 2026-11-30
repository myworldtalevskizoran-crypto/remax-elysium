import Link from 'next/link';
import {SavedList} from '@/components/saved-properties';
export const metadata={title:'Saved properties',robots:{index:false,follow:false}};
export default function Saved(){return <section className="container import-page"><h1>Saved properties</h1><p>Saved on this device.</p><SavedList group="saved"/><h2>Recently viewed</h2><SavedList group="recent"/><Link className="text-link" href="/properties">Explore properties</Link></section>;}
