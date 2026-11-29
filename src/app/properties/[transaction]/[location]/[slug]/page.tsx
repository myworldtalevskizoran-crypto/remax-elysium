import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound,permanentRedirect} from 'next/navigation';
import {MessageCircle} from 'lucide-react';
import {hasDatabase,siteUrl,indexingEnabled} from '@/lib/env';
import {publicDatabase} from '@/lib/supabase/public';
import {propertyPath,type Property} from '@/lib/properties';
import {formatPrice,propertyMessage,whatsappUrl} from '@/lib/whatsapp';
import {getCompany} from '@/lib/settings';
import {cache} from 'react';
type Params={transaction:string;location:string;slug:string};
const getProperty=cache(async(slug:string)=>{
  if(!hasDatabase())return null;
  const db=publicDatabase();
  const {data,error}=await db.from('property_search').select('*').eq('slug',slug).single();
  if(error)return null;
  return data as Property;
});
export async function generateMetadata({params}:{params:Promise<Params>}):Promise<Metadata> {
  const p=await getProperty((await params).slug);
  if(!p)return {title:'Property unavailable',robots:{index:false,follow:true}};
  return {title:p.seo_title??p.title,description:p.seo_description??`${p.type_name} in ${p.location_name}, Malta. ${formatPrice(p.price,p.transaction)}. Reference ${p.reference}. Contact RE/MAX Elysium to confirm availability.`,alternates:{canonical:propertyPath(p)},robots:{index:indexingEnabled(),follow:true}};
}
export default async function PropertyPage({params}:{params:Promise<Params>}) {
  const route=await params;
  let p=await getProperty(route.slug);
  const db=hasDatabase()?publicDatabase():null;
  if(!p&&db){
    const oldPath=`/properties/${route.transaction}/${route.location}/${route.slug}`;
    const {data:history}=await db.from('property_redirects').select('property_id').eq('old_path',oldPath).single();
    if(history){const {data}=await db.from('property_search').select('*').eq('id',history.property_id).single();if(data)p=data as Property;}
  }
  if(!p||!db)notFound();
  const canonical=propertyPath(p);
  if(canonical!==`/properties/${route.transaction}/${route.location}/${route.slug}`)permanentRedirect(canonical);
  const c=await getCompany();
  const {data:photos}=await db.from('property_photos').select('storage_path,alt_text').eq('property_id',p.id).order('is_main',{ascending:false}).order('sort_order');
  const gallery=await Promise.all((photos??[]).map(async photo=>{
    const {data}=await db.storage.from('property-photos').createSignedUrl(photo.storage_path,3600);
    return {...photo,url:data?.signedUrl};
  }));
  const active=p.status==='available';
  const enquiryLink = '/contact?intent=' + (active?'viewing':'property') + '&property=' + encodeURIComponent(p.id);
  const url=siteUrl()+canonical;
  const wa=whatsappUrl(c.whatsapp,active?propertyMessage({...p,url}):`Hello, I saw ${p.title} (reference ${p.reference}) marked ${p.status.replaceAll('-',' ')}. Could you suggest similar available properties? ${url}`);
  const residenceType:Record<string,string>={apartment:'Apartment','studio-apartment':'Apartment',penthouse:'Apartment',maisonette:'Apartment',duplex:'Apartment',villa:'SingleFamilyResidence','detached-villa':'SingleFamilyResidence','semi-detached-villa':'SingleFamilyResidence',townhouse:'House',farmhouse:'House','terraced-house':'House','house-of-character':'House',palazzo:'House'};
  const accommodationAttributes=residenceType[p.type_slug]?{...(p.bedrooms!==null?{numberOfBedrooms:p.bedrooms}:{}),...(p.bathrooms!==null?{numberOfBathroomsTotal:p.bathrooms}:{}),...(p.total_area!==null?{floorSize:{'@type':'QuantitativeValue',value:p.total_area,unitCode:'MTK'}}:{})}:{};
  const structured={'@context':'https://schema.org','@graph':[
    {'@type':'RealEstateListing','@id':url+'#listing',url,name:p.title,description:p.description,dateModified:p.updated_at,datePosted:p.created_at,
      mainEntity:{'@type':residenceType[p.type_slug]??'Place',name:p.title,address:{'@type':'PostalAddress',addressLocality:p.location_name,addressCountry:'MT'},...accommodationAttributes},
      ...(active?{offers:{'@type':'Offer',price:p.price,priceCurrency:'EUR',availability:'https://schema.org/InStock',businessFunction:p.transaction==='to-rent'?'http://purl.org/goodrelations/v1#LeaseOut':'http://purl.org/goodrelations/v1#Sell',seller:{'@id':siteUrl()+'/#agency'}}}:{})},
    {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:siteUrl()},{'@type':'ListItem',position:2,name:'Properties',item:siteUrl()+'/properties'},{'@type':'ListItem',position:3,name:p.title,item:url}]}
  ]};
  return <><div className="container"><nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link> / <Link href="/properties">Properties</Link> / {p.location_name}</nav><div className="property-detail-head"><div><p className="eyebrow">{p.location_name} · {p.type_name} · {p.status.replaceAll('-',' ')}</p><h1>{p.title}</h1></div><p className="property-price">{formatPrice(p.price,p.transaction)}</p></div><p className="small" style={{marginBottom:25}}>Reference {p.reference}</p>
    {gallery.length?<div className="detail-gallery">{gallery.filter(x=>x.url).map((x,i)=><a key={x.storage_path} href={x.url} target="_blank" rel="noopener noreferrer" aria-label={`Open original photograph ${i+1}`}><img src={x.url} alt={x.alt_text} loading={i?'lazy':'eager'}/></a>)}</div>:<div className="collection-state"><p>Contact our team for original property photographs.</p></div>}
    <div className="detail-grid"><section><h2>About this property</h2><p className="description">{p.description}</p><h2 style={{marginTop:40}}>The details</h2><dl className="detail-info">{Object.entries({'Bedrooms':p.bedrooms,'Bathrooms':p.bathrooms,'Internal area':p.internal_area!==null?`${p.internal_area} m²`:null,'External area':p.external_area!==null?`${p.external_area} m²`:null,'Total area':p.total_area!==null?`${p.total_area} m²`:null,'Condition':p.condition?.replaceAll('-',' '),'Furnishing':p.furnishing?.replaceAll('-',' ')}).filter(([,v])=>v!==null&&v!==undefined).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>{p.feature_names.length>0&&<><h2>Features</h2><ul className="detail-feature-list">{p.feature_names.map(x=><li key={x}>{x}</li>)}</ul></>}</section><aside className="contact-panel" style={{alignSelf:'start'}}><h2>{active?'Let’s arrange your next step.':'Looking for something similar?'}</h2><p>{active?'Ask our team about current availability or request a viewing.':`This property is marked ${p.status.replaceAll('-',' ')}. Contact us about available alternatives.`}</p><a className="button primary" href={wa} target="_blank" rel="noopener noreferrer" style={{marginTop:25}}><MessageCircle size={18}/>{active?'Enquire on WhatsApp':'Find similar properties'}</a><div className="contact-actions"><Link className="button secondary" href={enquiryLink}>{active?'Request a viewing':'Send an enquiry'}</Link><a href={'tel:'+c.phone.replaceAll(' ','')}>Call {c.phone}</a><a href={'mailto:'+c.email}>{c.email}</a></div><p className="small" style={{marginTop:20}}>Availability last verified: {p.availability_verified_at?new Date(p.availability_verified_at).toLocaleDateString('en-MT',{timeZone:'Europe/Malta'}):'Please confirm with our team'}</p><p className="small" style={{marginTop:10}}>Updated {new Date(p.updated_at).toLocaleDateString('en-MT',{timeZone:'Europe/Malta'})}</p></aside></div></div>
    <div className="sticky-contact"><a className="button primary" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/>WhatsApp</a><Link className="button secondary" href={enquiryLink}>{active?'Request viewing':'Contact our team'}</Link></div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/>
  </>;
}
