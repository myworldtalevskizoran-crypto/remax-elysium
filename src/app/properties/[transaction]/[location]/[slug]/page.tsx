import {Breadcrumbs,breadcrumbData} from '@/components/seo-navigation';
import {PropertyShare} from '@/components/property-share';
import {searchUrl} from '@/lib/search';
import {ListingEvents} from '@/components/listing-events';
import type {Metadata} from 'next';
import Link from 'next/link';
import {randomUUID} from 'node:crypto';
import {EnquiryForm} from '@/components/enquiry-form';
import {notFound,permanentRedirect} from 'next/navigation';
import {MessageCircle} from 'lucide-react';
import {hasDatabase,siteUrl,indexingEnabled} from '@/lib/env';
import {publicDatabase} from '@/lib/supabase/public';
import {propertyPath,type Property} from '@/lib/properties';
import {formatPrice,propertyMessage,whatsappUrl,rentalPeriod} from '@/lib/whatsapp';
import {getCompany} from '@/lib/settings';
import {cache} from 'react';
type Params={transaction:string;location:string;slug:string};
const getProperty=cache(async(slug:string)=>{
  if(!hasDatabase())return null;
  const db=publicDatabase();
  const {data,error}=await db.from('property_search').select('*').eq('slug',slug).eq('published',true).maybeSingle();
  if(error)throw new Error('Public listing lookup failed.');
  return data as Property;
});
export async function generateMetadata({params}:{params:Promise<Params>}):Promise<Metadata> {
  const p=await getProperty((await params).slug);
  if(!p)return {title:'Property unavailable',robots:{index:false,follow:true}};
  const intent=p.transaction==='to-rent'?'for Rent':'for Sale';
  const price=formatPrice(p.price,p.transaction,p.reference);
  const title=p.seo_title?.trim()||[p.bedrooms?p.bedrooms+'-Bedroom':'',p.type_name,intent,'in',p.location_name,'·',p.reference].filter(Boolean).join(' ');
  const description=p.seo_description?.trim()||[price,p.description.replace(/\s+/g,' ').slice(0,120).trim(), 'Ref. '+p.reference].join(' · ');
  const images=p.main_photo_path&&p.status==='available'?[{url:siteUrl()+'/property-image/'+p.id,alt:p.main_photo_alt||p.title}]:undefined;
  const shareTitle=p.type_name+' '+intent+' in '+p.location_name+' | '+price;
  return {title,description,alternates:{canonical:propertyPath(p)},openGraph:{title:shareTitle,description,url:propertyPath(p),siteName:'RE/MAX Elysium',type:'website',images},twitter:{card:'summary_large_image',title:shareTitle,description,images},robots:{index:indexingEnabled()&&p.status==='available',follow:true}};
}
export default async function PropertyPage({params}:{params:Promise<Params>}) {
  const route=await params;
  let p=await getProperty(route.slug);
  const db=hasDatabase()?publicDatabase():null;
  if(!p&&db){
    const oldPath=`/properties/${route.transaction}/${route.location}/${route.slug}`;
    const {data:history}=await db.from('property_redirects').select('property_id').eq('old_path',oldPath).single();
    if(history){const {data}=await db.from('property_search').select('*').eq('id',history.property_id).eq('published',true).single();if(data)p=data as Property;}
  }
  if(!p||!db)notFound();
  const canonical=propertyPath(p);
  if(canonical!==`/properties/${route.transaction}/${route.location}/${route.slug}`)permanentRedirect(canonical);
  const c=await getCompany();
  const {data:photos}=await db.from('property_photos').select('storage_path,alt_text').eq('property_id',p.id).order('is_main',{ascending:false}).order('sort_order');
  const originalPhotos=photos??[];
  const signed=originalPhotos.length?await db.storage.from('property-photos').createSignedUrls(originalPhotos.map(photo=>photo.storage_path),3600):null;
  const photoUrls=new Map(signed?.data?.map(photo=>[photo.path,photo.signedUrl]));
  const gallery=originalPhotos.map(photo=>({...photo,url:photoUrls.get(photo.storage_path)??undefined}));
  const [agency,extras,nearby,sameType]=await Promise.all([db.rpc('listing_agent',{listing:p.id}),db.from('properties').select('marketing_copy,source_attribution,source_features,permit_class,street_frontage,floor_level,key_money,annual_rent,sole_agency').eq('id',p.id).single(),
    db.from('property_search').select('slug,transaction,location_slug,title,reference,price').eq('published',true).eq('status','available').eq('transaction',p.transaction).eq('location_slug',p.location_slug).neq('id',p.id).order('updated_at',{ascending:false}).limit(3),
    db.from('property_search').select('slug,transaction,location_slug,title,reference,price').eq('published',true).eq('status','available').eq('transaction',p.transaction).eq('type_slug',p.type_slug).neq('id',p.id).order('updated_at',{ascending:false}).limit(3)]);
  const related=Array.from(new Map([...(nearby.data??[]),...(sameType.data??[])].map(item=>[item.reference,item])).values()).slice(0,3);
  const locationPath=searchUrl({transaction:p.transaction,location:p.location_slug});
  const typePath=searchUrl({transaction:p.transaction,type:p.type_slug});
  const crumbs=[{name:'Home',path:'/'},{name:p.transaction==='for-sale'?'Property for sale':'Property for rent',path:searchUrl({transaction:p.transaction})},{name:p.location_name,path:locationPath},{name:p.title,path:canonical}];
  const amenities=[...new Set([...p.feature_names,...(extras.data?.source_features??[])])] as string[];
  const active=p.status==='available';
  const enquiryLink = '/contact?intent=' + (active?'viewing':'property') + '&property=' + encodeURIComponent(p.id);
  const url=siteUrl()+canonical;
  const wa=whatsappUrl(c.whatsapp,active?propertyMessage({...p,url}):`Hello, I saw ${p.title} (reference ${p.reference}) marked ${p.status.replaceAll('-',' ')}. Could you suggest similar available properties? ${url}`);
  const residenceType:Record<string,string>={apartment:'Apartment','studio-apartment':'Apartment',penthouse:'Apartment',maisonette:'Apartment',duplex:'Apartment',villa:'SingleFamilyResidence','detached-villa':'SingleFamilyResidence','semi-detached-villa':'SingleFamilyResidence',townhouse:'House',farmhouse:'House','terraced-house':'House','house-of-character':'House',palazzo:'House'};
  const accommodationAttributes=residenceType[p.type_slug]?{...(p.bedrooms!==null?{numberOfBedrooms:p.bedrooms}:{}),...(p.bathrooms!==null?{numberOfBathroomsTotal:p.bathrooms}:{}),...(p.total_area!==null?{floorSize:{'@type':'QuantitativeValue',value:p.total_area,unitCode:'MTK'}}:{})}:{};
  const structured={'@context':'https://schema.org','@graph':[
    {'@type':'RealEstateListing','@id':url+'#listing',url,name:p.title,description:p.description,identifier:p.reference,dateModified:p.updated_at,datePosted:p.created_at,...(p.main_photo_path?{image:siteUrl()+'/property-image/'+p.id}:{}),
      mainEntity:{'@type':residenceType[p.type_slug]??'Place',name:p.title,address:{'@type':'PostalAddress',addressLocality:p.location_name,addressCountry:'MT'},...(residenceType[p.type_slug]&&amenities.length?{amenityFeature:amenities.map(name=>({'@type':'LocationFeatureSpecification',name,value:true}))}:{}),...accommodationAttributes},
      ...(active?{offers:{'@type':'Offer',price:p.price,priceCurrency:'EUR',url,...(p.transaction==='to-rent'&&(rentalPeriod(p.reference)==='day'||Boolean(residenceType[p.type_slug]))?{priceSpecification:{'@type':'UnitPriceSpecification',price:p.price,priceCurrency:'EUR',unitCode:rentalPeriod(p.reference)==='day'?'DAY':'MON'}}:{}),availability:'https://schema.org/InStock',businessFunction:p.transaction==='to-rent'?'http://purl.org/goodrelations/v1#LeaseOut':'http://purl.org/goodrelations/v1#Sell',seller:{'@id':siteUrl()+'/#agency'}}}:{})},
    breadcrumbData(crumbs)
  ]};
  return <><div className="container"><Breadcrumbs items={crumbs}/><div className="property-detail-head"><div><p className="eyebrow">{p.location_name} · {p.type_name} · {p.status.replaceAll('-',' ')}</p><h1>{p.title}</h1></div><p className="property-price">{formatPrice(p.price,p.transaction,p.reference)}</p></div><div className="toolbar"><span>Reference {p.reference}</span><PropertyShare url={url} title={p.title}/></div>{active&&<ListingEvents id={p.id}/>}
    <dl className="specifications">{Object.entries({permit_class:'Permit classification',street_frontage:'Street frontage (m)',floor_level:'Floor level',key_money:'Premium / key money (€)',annual_rent:'Annual rent (€)'}).flatMap(([key,label])=>{const value=(extras.data as Record<string,unknown>|null)?.[key];return value==null?[]:[<div key={key}><dt>{label}</dt><dd>{String(value)}</dd></div>];})}</dl>
    {gallery.length?<div className="detail-gallery">{gallery.filter(x=>x.url).map((x,i)=><a key={x.storage_path} href={x.url} target="_blank" rel="noopener noreferrer" aria-label={`Open original photograph ${i+1}`}><img src={x.url} alt={x.alt_text?.trim()||p.type_name+' in '+p.location_name+', photograph '+(i+1)} fetchPriority={i===0?'high':undefined} loading={i?'lazy':'eager'}/></a>)}</div>:<div className="collection-state"><p>Contact our team for original property photographs.</p></div>}
    <div className="detail-grid"><section><h2>About this property</h2><p className="description">{p.description}</p>{extras.data?.marketing_copy&&<p className="description">{extras.data.marketing_copy}</p>}{extras.data?.source_attribution&&<p className="small">Listing and original photography: {extras.data.source_attribution} · Reference {p.reference}</p>}<h2 style={{marginTop:40}}>The details</h2><dl className="detail-info">{Object.entries({'Bedrooms':p.bedrooms,'Bathrooms':p.bathrooms,'Internal area':p.internal_area!==null?`${p.internal_area} m²`:null,'External area':p.external_area!==null?`${p.external_area} m²`:null,'Total area':p.total_area!==null?`${p.total_area} m²`:null,'Condition':p.condition?.replaceAll('-',' '),'Furnishing':p.furnishing?.replaceAll('-',' ')}).filter(([,v])=>v!==null&&v!==undefined).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>{amenities.length>0&&<><h2>Features</h2><ul className="detail-feature-list">{amenities.map(x=><li key={x}>{x}</li>)}</ul></>}</section><aside className="contact-panel" style={{alignSelf:'start'}}><h2>{active?'Let’s arrange your next step.':'Looking for something similar?'}</h2><p>{active?'Ask our team about current availability or request a viewing.':`This property is marked ${p.status.replaceAll('-',' ')}. Contact us about available alternatives.`}</p><a className="button primary" href={wa} target="_blank" rel="noopener noreferrer" style={{marginTop:25}}><MessageCircle size={18}/>{active?'Enquire on WhatsApp':'Find similar properties'}</a>{agency.data&&<p>Assigned RE/MAX Elysium agent: {agency.data}</p>}<div className="contact-actions"><Link className="button secondary" href={enquiryLink}>{active?'Request a viewing':'Send an enquiry'}</Link><a href={'tel:'+c.phone.replaceAll(' ','')}>Call {c.phone}</a><a href={'mailto:'+c.email}>{c.email}</a></div><p className="small" style={{marginTop:20}}>Availability last verified: {p.availability_verified_at?new Date(p.availability_verified_at).toLocaleDateString('en-MT',{timeZone:'Europe/Malta'}):'Please confirm with our team'}</p><p className="small" style={{marginTop:10}}>Updated {new Date(p.updated_at).toLocaleDateString('en-MT',{timeZone:'Europe/Malta'})}</p></aside></div><section className="content-narrow"><h2>Explore other properties</h2><p><Link className="text-link" href={locationPath}>More properties {p.transaction==='to-rent'?'to rent':'for sale'} in {p.location_name}</Link> · <Link className="text-link" href={typePath}>Search by property type: {p.type_name}</Link></p>{related.length>0&&<ul>{related.map(item=><li key={item.reference}><Link className="text-link" href={propertyPath(item)}>{item.title} · {formatPrice(item.price,item.transaction,item.reference)} · {item.reference}</Link></li>)}</ul>}</section><section className="content-narrow"><EnquiryForm id={randomUUID()} intent="property" property={p.id} email={c.email} available={Boolean(process.env.WEBSITE_ENQUIRY_TOKEN||process.env.SUPABASE_SECRET_KEY)}/></section></div>
    <div className="sticky-contact"><a className="button primary" href={wa} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/>WhatsApp</a><Link className="button secondary" href={enquiryLink}>{active?'Request viewing':'Contact our team'}</Link></div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/>
  </>;
}
