import Link from 'next/link';
import type {Metadata} from 'next';
import {indexingEnabled,siteUrl} from '@/lib/env';
import {cache} from 'react';
import {publicDatabase} from '@/lib/supabase/public';
import {resolveLanding,eligibleLanding,broaderLocalPath} from '@/lib/collection-seo';
import {Breadcrumbs,breadcrumbData,JsonLd} from '@/components/seo-navigation';
import {whatsappUrl} from '@/lib/whatsapp';
import {notFound,redirect} from 'next/navigation';
import {LayoutGrid,List,X} from 'lucide-react';
import {SearchForm} from '@/components/search-form';
import {PropertyCard} from '@/components/property-card';
import {CollectionState} from '@/components/collection-state';
import {parseSearch,searchUrl,removeFilter,type SearchParams} from '@/lib/search';
import {searchProperties,propertyPath,PAGE_SIZE} from '@/lib/properties';
import {getCompany} from '@/lib/settings';
import {features,locations,propertyTypes} from '@/lib/taxonomy';
export const dynamic='force-dynamic';
const getResults=cache(async (key:string)=> {
  const parsed=parseSearch(JSON.parse(key));
  if(!parsed.success)throw new Error('Invalid search');
  return searchProperties(parsed.data);
});
export async function generateMetadata({searchParams}:{searchParams:Promise<SearchParams>}):Promise<Metadata>{
  const params=await searchParams;
  const {page,clean,pagination,canonical}=resolveLanding(params);
  const valid=parseSearch(params).success;
  const result=page&&clean&&valid?await getResults(JSON.stringify(params)):null;
  const parent=page&&broaderLocalPath(page);
  const parentCount=parent&&result?.state==='ready'&&page?.filters.location?await publicDatabase().from('property_search').select('id',{head:true,count:'exact'}).eq('published',true).eq('status','available').eq('transaction',page.filters.transaction).eq('location_slug',page.filters.location):null;
  const duplicate=parent&&result?.count!=null&&parentCount?.count===result.count&&result.count>0;
  const title=(page?.title??'Property search results in Malta')+(pagination>1?' – Page '+pagination:'');
  const description=page?.intro??'Search Malta property listings by location, property type and budget. Contact RE/MAX Elysium to check availability or arrange a viewing.';
  return {title,description,alternates:{canonical:duplicate?parent:canonical},robots:{index:Boolean(indexingEnabled()&&page&&result?.state==='ready'&&result.properties.length&&eligibleLanding(page,result.count??0,parentCount?.count??undefined)),follow:true},
    openGraph:{title,description,url:canonical,type:'website',siteName:'RE/MAX Elysium'}};
}
export default async function Properties({searchParams}:{searchParams:Promise<SearchParams>}) {
  const params=await searchParams;
  if(Object.values(params).some(v=>v===''))redirect(searchUrl(params));
  const result=parseSearch(params);
  const company=await getCompany();
  const locality=typeof params.location==='string'?locations.find(x=>x.slug===params.location):undefined;
  const {page,clean,canonical,pagination}=resolveLanding(params);
  const heading=page?.title??((params.transaction==='to-rent'?'Property for Rent':params.transaction==='for-sale'?'Property for Sale':'Property for Sale & Rent')+' in '+(locality?locality.name+', Malta':'Malta'));
  if(!result.success)return <div className="container"><div className="page-intro"><p className="eyebrow">PROPERTY SEARCH</p><h1>Let’s refine your search.</h1></div><div className="validation-error" role="alert">{result.error.issues.map((x,i)=><p key={i}>{x.message}</p>)}</div><Link href="/properties" className="button primary">Start a new search</Link><div className="section"/></div>;
  const filters=result.data;
  const collection=await getResults(JSON.stringify(params));
  if(collection.state==='ready'&&filters.page>1&&!collection.properties.length)notFound();
  const editorial=page&&clean&&pagination===1?page:undefined;
  const crumbs=[{name:'Home',path:'/'},...(canonical!=='/properties'?[{name:'Properties',path:'/properties'}]:[]),{name:heading+(pagination>1?' – Page '+pagination:''),path:canonical}];
  const intent=filters.collection==='commercial'?'commercial':filters.collection==='investment'?'investment':filters.transaction==='to-rent'?'rent':filters.transaction==='for-sale'?'buy':'property';
  const enquiry=new URLSearchParams({intent});
  if(locality)enquiry.set('location',locality.name);
  const selectedType=propertyTypes.find(t=>t.slug===params.type);
  if(selectedType)enquiry.set('type',selectedType.name);
  const graph=[breadcrumbData(crumbs),{'@type':'CollectionPage','@id':siteUrl()+canonical,url:siteUrl()+canonical,name:heading,description:page?.intro,
    mainEntity:{'@type':'ItemList',numberOfItems:collection.properties.length,itemListElement:collection.properties.map((p,i)=>({'@type':'ListItem',position:(filters.page-1)*PAGE_SIZE+i+1,name:p.title,url:siteUrl()+propertyPath(p)}))}}];
  const labels:Record<string,string>={minPrice:'Min €',maxPrice:'Max €',bedrooms:'Bedrooms ≥ ',bathrooms:'Bathrooms ≥ ',minArea:'Min m² ',maxArea:'Max m² ',condition:'Condition: ',furnishing:'Furnishing: ',availableBy:'Available by ',reference:'Reference: ',collection:'Collection: '};
  const chips=Object.entries(params).flatMap(([key,value])=>{
    if(['transaction','sort','page','view'].includes(key)||!value)return [];
    return (Array.isArray(value)?value:[value]).filter(Boolean).map(v=>{
      const lookup=key==='location'?locations:key==='type'?propertyTypes:key==='feature'?features:[];
      return {key,value:v,label:lookup.find(x=>x.slug===v)?.name??((labels[key]??'')+v.replaceAll('-',' '))};
    });
  });
  return <><div className="container"><Breadcrumbs items={crumbs}/><div className="page-intro"><p className="eyebrow">MALTA, THROUGH YOUR EYES</p><h1>{heading}{pagination>1?' – Page '+pagination:''}</h1><p>{editorial?.intro??'Search by location, lifestyle and the details that matter to you.'}</p></div><SearchForm key={JSON.stringify(params)} filters={filters}/>
    {chips.length>0&&<div className="filter-chips" aria-label="Active search filters">{chips.map(c=><Link className="filter-chip" key={c.key+c.value} href={removeFilter(params,c.key,c.value)} aria-label={`Remove ${c.label} filter`}>{c.label}<X size={14} aria-hidden="true"/></Link>)}<Link href={searchUrl({transaction:filters.transaction})} className="clear-filters">Clear all filters</Link></div>}
    <section className="results-section" aria-label="Search results"><div className="result-toolbar"><h2 aria-live="polite">{collection.count===null?'Property collection':`${collection.count} ${collection.count===1?'property':'properties'} found`}</h2>
      <form className="sort-form" method="get" action="/properties">{Object.entries(params).filter(([k])=>!['sort','page'].includes(k)).flatMap(([k,v])=>(Array.isArray(v)?v:[v]).filter(Boolean).map((v,i)=><input type="hidden" key={k+i} name={k} value={v}/>))}<label className="sr-only" htmlFor="sort">Sort properties</label><select name="sort" id="sort" defaultValue={filters.sort}><option value="newest">Newest first</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="featured">Featured first</option></select><button type="submit">Apply</button></form>
      <div className="view-switch"><Link href={searchUrl(params,{view:'grid'})} aria-label="Grid view" aria-current={filters.view==='grid'}><LayoutGrid size={18}/></Link><Link href={searchUrl(params,{view:'list'})} aria-label="List view" aria-current={filters.view==='list'}><List size={18}/></Link></div>
    </div>{collection.properties.length?<div className={`property-grid ${filters.view}`}>{collection.properties.map(p=><PropertyCard key={p.id} property={p} whatsapp={company.whatsapp}/>)}</div>:<CollectionState state={collection.state} whatsapp={company.whatsapp}/>}
    {collection.count!==null&&collection.count>PAGE_SIZE&&<nav className="pagination" aria-label="Property result pages">{filters.page>1&&<Link className="button secondary" href={searchUrl(params,{page:String(filters.page-1)})}>Previous</Link>}<span className="small">Page {filters.page} of {Math.ceil(collection.count/PAGE_SIZE)}</span>{filters.page*PAGE_SIZE<collection.count&&<Link className="button secondary" href={searchUrl(params,{page:String(filters.page+1)})}>Next</Link>}</nav>}
    </section>{editorial&&<section className="content-narrow"><h2>{locality?'Before viewing in '+locality.name:'Planning your shortlist'}</h2><p>{editorial.advice}</p>
      <p><Link className="text-link" href={'/guides/'+editorial.guide}>{editorial.guideLabel}</Link> · <Link className="text-link" href="/locations">Compare areas in Malta</Link>{locality&&params.transaction==='to-rent'&&!params.type&&['sliema','gzira','msida','ta-xbiex'].includes(locality.slug)&&<> · <Link className="text-link" href={searchUrl({transaction:'to-rent',location:locality.slug,type:'apartment'})}>Apartments for rent in {locality.name}</Link></>}</p>
      <div className="contact-actions"><Link className="button primary" href={'/contact?'+enquiry}>Ask for a property shortlist</Link><a className="button secondary" href={whatsappUrl(company.whatsapp,'Hello, I am interested in '+heading+'. Could you help me arrange viewings?')}>Enquire on WhatsApp</a></div>
    </section>}{page&&clean&&collection.properties.length>0&&<JsonLd data={{'@context':'https://schema.org','@graph':graph}}/>}</div></>;
}
