import Link from 'next/link';
import {redirect} from 'next/navigation';
import {LayoutGrid,List,X} from 'lucide-react';
import {SearchForm} from '@/components/search-form';
import {PropertyCard} from '@/components/property-card';
import {CollectionState} from '@/components/collection-state';
import {parseSearch,searchUrl,removeFilter,type SearchParams} from '@/lib/search';
import {searchProperties,PAGE_SIZE} from '@/lib/properties';
import {getCompany} from '@/lib/settings';
import {features,locations,propertyTypes} from '@/lib/taxonomy';
export const dynamic='force-dynamic';
export const metadata={title:'Properties in Malta',description:'Explore property sales and lettings with RE/MAX Elysium in Gżira, Malta.',alternates:{canonical:'/properties'},robots:{index:false,follow:true}};
export default async function Properties({searchParams}:{searchParams:Promise<SearchParams>}) {
  const params=await searchParams;
  if(Object.values(params).some(v=>v===''))redirect(searchUrl(params));
  const result=parseSearch(params);
  const company=await getCompany();
  const heading=params.transaction==='to-rent'?'A place to make your own.':params.transaction==='for-sale'?'Your next chapter, here.':'Find a place that feels like you.';
  if(!result.success)return <div className="container"><div className="page-intro"><p className="eyebrow">PROPERTY SEARCH</p><h1>Let’s refine your search.</h1></div><div className="validation-error" role="alert">{result.error.issues.map((x,i)=><p key={i}>{x.message}</p>)}</div><Link href="/properties" className="button primary">Start a new search</Link><div className="section"/></div>;
  const filters=result.data;
  const collection=await searchProperties(filters);
  const labels:Record<string,string>={minPrice:'Min €',maxPrice:'Max €',bedrooms:'Bedrooms ≥ ',bathrooms:'Bathrooms ≥ ',minArea:'Min m² ',maxArea:'Max m² ',condition:'Condition: ',furnishing:'Furnishing: ',availableBy:'Available by ',reference:'Reference: ',collection:'Collection: '};
  const chips=Object.entries(params).flatMap(([key,value])=>{
    if(['transaction','sort','page','view'].includes(key)||!value)return [];
    return (Array.isArray(value)?value:[value]).filter(Boolean).map(v=>{
      const lookup=key==='location'?locations:key==='type'?propertyTypes:key==='feature'?features:[];
      return {key,value:v,label:lookup.find(x=>x.slug===v)?.name??((labels[key]??'')+v.replaceAll('-',' '))};
    });
  });
  return <><div className="container"><div className="page-intro"><p className="eyebrow">MALTA, THROUGH YOUR EYES</p><h1>{heading}</h1><p>Search by location, lifestyle and the details that matter to you.</p></div><SearchForm key={JSON.stringify(params)} filters={filters}/>
    {chips.length>0&&<div className="filter-chips" aria-label="Active search filters">{chips.map(c=><Link className="filter-chip" key={c.key+c.value} href={removeFilter(params,c.key,c.value)} aria-label={`Remove ${c.label} filter`}>{c.label}<X size={14} aria-hidden="true"/></Link>)}<Link href={searchUrl({transaction:filters.transaction})} className="clear-filters">Clear all filters</Link></div>}
    <section className="results-section" aria-label="Search results"><div className="result-toolbar"><h2 aria-live="polite">{collection.count===null?'Property collection':`${collection.count} ${collection.count===1?'property':'properties'} found`}</h2>
      <form className="sort-form" method="get" action="/properties">{Object.entries(params).filter(([k])=>!['sort','page'].includes(k)).flatMap(([k,v])=>(Array.isArray(v)?v:[v]).filter(Boolean).map((v,i)=><input type="hidden" key={k+i} name={k} value={v}/>))}<label className="sr-only" htmlFor="sort">Sort properties</label><select name="sort" id="sort" defaultValue={filters.sort}><option value="newest">Newest first</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="featured">Featured first</option></select><button type="submit">Apply</button></form>
      <div className="view-switch"><Link href={searchUrl(params,{view:'grid'})} aria-label="Grid view" aria-current={filters.view==='grid'}><LayoutGrid size={18}/></Link><Link href={searchUrl(params,{view:'list'})} aria-label="List view" aria-current={filters.view==='list'}><List size={18}/></Link></div>
    </div>{collection.properties.length?<div className={`property-grid ${filters.view}`}>{collection.properties.map(p=><PropertyCard key={p.id} property={p} whatsapp={company.whatsapp}/>)}</div>:<CollectionState state={collection.state} whatsapp={company.whatsapp}/>}
    {collection.count!==null&&collection.count>PAGE_SIZE&&<nav className="pagination" aria-label="Property result pages">{filters.page>1&&<Link className="button secondary" href={searchUrl(params,{page:String(filters.page-1)})}>Previous</Link>}<span className="small">Page {filters.page} of {Math.ceil(collection.count/PAGE_SIZE)}</span>{filters.page*PAGE_SIZE<collection.count&&<Link className="button secondary" href={searchUrl(params,{page:String(filters.page+1)})}>Next</Link>}</nav>}
    </section></div></>;
}
