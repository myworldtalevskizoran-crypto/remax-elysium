import Link from 'next/link';
import {publicDatabase} from '@/lib/supabase/public';
import {hasDatabase} from '@/lib/env';
import {propertyPath} from '@/lib/properties';
export const metadata={title:'Property map of Malta',alternates:{canonical:'/properties/map'}};
export const dynamic='force-dynamic';
export default async function PropertyMap({searchParams}:{searchParams:Promise<{reference?:string}>}){
  const {reference}=await searchParams;
  const {data,error}=hasDatabase()?await publicDatabase().from('property_search').select('title,reference,slug,transaction,location_slug,location_name,public_latitude,public_longitude,map_mode').eq('published',true).eq('status','available').in('map_mode',['exact','approximate']).not('public_latitude','is',null).not('public_longitude','is',null).order('reference').limit(150):{data:[],error:null};
  const selected=data?.find(p=>p.reference===reference)??data?.[0];
  const lat=Number(selected?.public_latitude),lon=Number(selected?.public_longitude);
  const bbox=selected?[lon-.022,lat-.012,lon+.022,lat+.012]:[14.16,35.79,14.58,36.09];
  const query=new URLSearchParams({bbox:bbox.join(','),layer:'mapnik'});
  if(selected)query.set('marker',lat+','+lon);
  return <section className="container import-page"><h1>Search on map</h1><p>Explore properties with a location approved for public display.</p>
    <iframe className="listing-map" title="Property locations in Malta and Gozo" loading="lazy" referrerPolicy="no-referrer" src={'https://www.openstreetmap.org/export/embed.html?'+query}/>
    {error?<p role="alert">Property locations could not be loaded.</p>:!selected?<p>No properties currently have a public map location.</p>:<><h2>{selected.title}</h2><p>{selected.location_name} · {selected.map_mode==='approximate'?'Approximate location':'Listed location'}</p><Link className="text-link" href={propertyPath(selected)}>View property</Link><ul>{data?.map(p=><li key={p.reference}><Link href={'/properties/map?reference='+encodeURIComponent(p.reference)}>{p.title} · {p.reference}</Link></li>)}</ul></>}
    <Link href="/properties" className="text-link">Browse all properties</Link></section>;
}
