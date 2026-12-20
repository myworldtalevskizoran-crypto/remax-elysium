import Link from 'next/link';
import type {Metadata} from 'next';
import {indexingEnabled} from '@/lib/env';
import {redirect} from 'next/navigation';
import {LayoutGrid,List,X} from 'lucide-react';
import {SearchFilterDialog} from '@/components/search-filter-dialog';
import {SearchForm} from '@/components/search-form';
import {PropertyCard} from '@/components/property-card';
import {CollectionState} from '@/components/collection-state';
import {parseSearch,searchUrl,removeFilter,type SearchParams} from '@/lib/search';
import {searchProperties,PAGE_SIZE} from '@/lib/properties';
import {getCompany} from '@/lib/settings';
import {features,locations,propertyTypes} from '@/lib/taxonomy';
export const dynamic='force-dynamic';
export async function generateMetadata({searchParams}:{searchParams:Promise<SearchParams>}):Promise<Metadata>{
  const params=await searchParams;
  const parsed=parseSearch(params);
  const transaction=params.transaction;
  const location=typeof params.location==='string'?locations.find(x=>x.slug===params.location):undefined;
  const validTransaction=transaction===undefined||transaction==='for-sale'||transaction==='to-rent';
  const type=typeof params.type==='string'?propertyTypes.find(x=>x.slug===params.type):undefined;
  const category=typeof params.collection==='string'&&['commercial','luxury','investment'].includes(params.collection)?params.collection:undefined;
  const bedrooms=typeof params.bedrooms==='string'&&['1','2','3','4'].includes(params.bedrooms)&&type?.slug==='apartment'?params.bedrooms:undefined;
  const maxPrice=typeof params.maxPrice==='string'&&transaction==='for-sale'&&['200000','300000','400000','500000'].includes(params.maxPrice)?params.maxPrice:undefined;
  const feature=typeof params.feature==='string'&&['sea-view','seafront','pet-friendly','swimming-pool','freehold','brand-new'].includes(params.feature)?features.find(x=>x.slug===params.feature):undefined;
  const clean=parsed.success&&(!params.feature||Boolean(feature))&&!(feature&&(bedrooms||maxPrice||category))&&(!params.bedrooms||Boolean(bedrooms))&&(!params.maxPrice||Boolean(maxPrice))&&!(bedrooms&&maxPrice)&&validTransaction&&(!params.location||Boolean(location))&&(!params.type||Boolean(type))&&(!params.collection||Boolean(category))&&!(type&&category)&&Object.keys(params).every(k=>['transaction','location','type','collection','page','bedrooms','maxPrice','feature'].includes(k))&&(params.page===undefined||typeof params.page==='string');
  const canonical=searchUrl({transaction:validTransaction?transaction:undefined,location:location?.slug,type:type?.slug,collection:category,bedrooms,maxPrice,feature:feature?.slug,page:clean&&params.page!=='1'?params.page:undefined});
  const names:Record<string,string>={'apartment':'Apartments','penthouse':'Penthouses','maisonette':'Maisonettes','villa':'Villas','studio-apartment':'Studio Apartments','office':'Offices','shop':'Shops','terraced-house':'Terraced Houses','house-of-character':'Houses of Character'};
  const subject=type?(names[type.slug]??type.name+' Properties'):category==='commercial'?'Commercial Property':category==='luxury'?'Luxury Property':category==='investment'?'Investment Property':'Property';
  const title=(feature?feature.name+' ':'')+(bedrooms?bedrooms+'+ Bedroom ':'')+subject+(transaction==='to-rent'?' for Rent':transaction==='for-sale'?' for Sale':' for Sale & Rent')+' in '+(location?location.name+', Malta':'Malta')+(maxPrice?' up to €'+Number(maxPrice).toLocaleString('en-GB'):'')+(clean&&parsed.success&&parsed.data.page>1?' – Page '+parsed.data.page:'');
  const collection=clean&&parsed.success?await searchProperties(parsed.data):null;
  return {title,description:'Browse available '+title.toLowerCase()+' with RE/MAX Elysium. View prices, photographs, property details and arrange a viewing.',alternates:{canonical},robots:{index:indexingEnabled()&&clean&&collection?.state==='ready'&&collection.properties.length>0,follow:true}};
}
export default async function Properties({searchParams}:{searchParams:Promise<SearchParams>}) {
  const params=await searchParams;
  if(Object.values(params).some(v=>v===''))redirect(searchUrl(params));
  const result=parseSearch(params);
  const company=await getCompany();
  const locality=typeof params.location==='string'?locations.find(x=>x.slug===params.location):undefined;
  const heading=(params.transaction==='to-rent'?'Property for Rent':params.transaction==='for-sale'?'Property for Sale':'Property for Sale & Rent')+' in '+(locality?locality.name+', Malta':'Malta');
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
  return <><div className="container catalog-results"><div className="catalog-heading"><h1>{heading}</h1></div>

    <section className="results-section" aria-label="Search results"><div className="result-toolbar"><h2 aria-live="polite">{collection.count===null?'Property collection':`${collection.count} ${collection.count===1?'property':'properties'} found`}</h2>
      <SearchFilterDialog key={JSON.stringify(params)} count={chips.length}><SearchForm filters={filters} modal/></SearchFilterDialog>
      <form className="sort-form" method="get" action="/properties">{Object.entries(params).filter(([k])=>!['sort','page'].includes(k)).flatMap(([k,v])=>(Array.isArray(v)?v:[v]).filter(Boolean).map((v,i)=><input type="hidden" key={k+i} name={k} value={v}/>))}<label className="sr-only" htmlFor="sort">Sort properties</label><select name="sort" id="sort" defaultValue={filters.sort}><option value="newest">Newest first</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="featured">Featured first</option></select><button type="submit">Apply</button></form>
      <div className="view-switch"><Link href={searchUrl(params,{view:'grid'})} aria-label="Grid view" aria-current={filters.view==='grid'}><LayoutGrid size={18}/></Link><Link href={searchUrl(params,{view:'list'})} aria-label="List view" aria-current={filters.view==='list'}><List size={18}/></Link></div>
    </div>
    {chips.length>0&&<div className="filter-chips" aria-label="Active search filters">{chips.map(c=><Link className="filter-chip" key={c.key+c.value} href={removeFilter(params,c.key,c.value)} aria-label={`Remove ${c.label} filter`}>{c.label}<X size={14} aria-hidden="true"/></Link>)}<Link href={searchUrl({transaction:filters.transaction})} className="clear-filters">Clear all filters</Link></div>}
    {collection.properties.length?<div className={`property-grid ${filters.view}`}>{collection.properties.map(p=><PropertyCard key={p.id} property={p} whatsapp={company.whatsapp}/>)}</div>:<CollectionState state={collection.state} whatsapp={company.whatsapp}/>}
    {collection.count!==null&&collection.count>PAGE_SIZE&&<nav className="pagination" aria-label="Property result pages">{filters.page>1&&<Link className="button secondary" href={searchUrl(params,{page:String(filters.page-1)})}>Previous</Link>}<span className="small">Page {filters.page} of {Math.ceil(collection.count/PAGE_SIZE)}</span>{filters.page*PAGE_SIZE<collection.count&&<Link className="button secondary" href={searchUrl(params,{page:String(filters.page+1)})}>Next</Link>}</nav>}
    </section></div></>;
}
