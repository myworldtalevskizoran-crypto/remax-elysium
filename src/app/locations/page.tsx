import Link from 'next/link';
import {locations} from '@/lib/taxonomy';
import {areaNotes} from '@/lib/collection-seo';
import {searchUrl} from '@/lib/search';
import {Breadcrumbs,breadcrumbData,JsonLd} from '@/components/seo-navigation';
export const metadata={title:'Where to live in Malta | Gżira, Sliema and nearby areas',description:'Compare Malta’s harbour neighbourhoods, walking routes and property viewing priorities. Explore properties for rent and sale by locality.',alternates:{canonical:'/locations'}};
const crumbs=[{name:'Home',path:'/'},{name:'Locations',path:'/locations'}];
export default function Locations() {
  return <div className="container"><Breadcrumbs items={crumbs}/><div className="page-intro"><p className="eyebrow">FIND YOUR CORNER OF THE ISLANDS</p><h1>Where to live in Malta</h1><p>Start with the journey you make most often. Compare the harbour neighbourhoods near our Gżira office, or choose another locality below.</p></div>
    <div className="guide-grid">{['gzira','sliema','msida','ta-xbiex'].map(slug=><section key={slug}><h2>{areaNotes[slug].name}</h2><p>{areaNotes[slug].advice}</p><p><Link className="text-link" href={searchUrl({transaction:'to-rent',location:slug})}>Rent in {areaNotes[slug].name}</Link> · <Link className="text-link" href={searchUrl({transaction:'for-sale',location:slug})}>Buy in {areaNotes[slug].name}</Link></p></section>)}</div>
    <h2>Search all localities</h2><p>Each search shows the properties currently available. For your commute, check the exact street in the <a className="text-link" href="https://www.publictransport.com.mt/journey-planner/">Malta Public Transport journey planner</a>.</p><div className="locations-directory">{locations.map(x=><Link key={x.slug} href={searchUrl({location:x.slug})}>{x.name}<small>{x.island}</small></Link>)}</div><JsonLd data={{'@context':'https://schema.org',...breadcrumbData(crumbs)}}/></div>;
}
