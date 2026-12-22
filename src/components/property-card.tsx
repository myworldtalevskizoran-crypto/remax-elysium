import Link from 'next/link';
import {BedDouble,Bath,Expand,MessageCircle} from 'lucide-react';
import {propertyPath,type PropertySummary} from '@/lib/properties';
import {formatPrice,propertyMessage,whatsappUrl} from '@/lib/whatsapp';
import {siteUrl} from '@/lib/env';
export function PropertyCard({property:p,whatsapp}:{property:PropertySummary;whatsapp:string}) {
  const path=propertyPath(p);
  const generic=/^(?:apartment|penthouse|maisonette|villa|house|studio apartment|townhouse)\s+for\s+(?:rent|sale)\s+in\s+/i.test(p.title);
  const displayTitle=generic&&p.bedrooms&&p.bedrooms>0?`${p.bedrooms}-Bedroom ${p.type_name} for ${p.transaction==='to-rent'?'Rent':'Sale'} in ${p.location_name}`:p.title;
  const message=propertyMessage({...p,url:siteUrl()+path});
  return <article className="property-card">
    <Link href={path} className="property-image">{p.main_photo_path?<img src={'/property-image/'+p.id} alt={p.main_photo_alt??p.title} loading="lazy"/>:<div className="photo-unavailable">Original photographs available on request</div>}<span className="property-badge">{p.exclusive?'Exclusive':p.featured?'Featured':p.transaction==='to-rent'?'To rent':'For sale'}</span></Link>
    <div className="property-card-body"><p className="eyebrow">{p.location_name} · {p.type_name}</p><h3><Link href={path}>{displayTitle}</Link></h3><p className="property-price">{formatPrice(p.price,p.transaction,p.reference)}</p>
      <div className="property-attributes">{p.bedrooms!==null&&<span><BedDouble size={17} aria-hidden="true"/>{p.bedrooms} {p.bedrooms===1?'bed':'beds'}</span>}{p.bathrooms!==null&&<span><Bath size={17} aria-hidden="true"/>{p.bathrooms} {p.bathrooms===1?'bath':'baths'}</span>}{p.total_area!==null&&Number(p.total_area)>1&&<span><Expand size={17} aria-hidden="true"/>{p.total_area} m²</span>}</div>
      <div className="toolbar"><Link className="text-link" href={path}>More details</Link></div><div className="property-card-footer"><span>REF. {p.reference}</span><a href={whatsappUrl(whatsapp,message)} target="_blank" rel="noopener noreferrer" aria-label={`Enquire about ${p.title} on WhatsApp`}><MessageCircle size={20}/></a></div>
    </div>
  </article>;
}
