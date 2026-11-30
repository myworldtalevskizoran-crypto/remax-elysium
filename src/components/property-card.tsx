import {SaveProperty} from './saved-properties';
import Link from 'next/link';
import {BedDouble,Bath,Expand,MessageCircle} from 'lucide-react';
import {propertyPath,type Property} from '@/lib/properties';
import {formatPrice,propertyMessage,whatsappUrl} from '@/lib/whatsapp';
import {siteUrl} from '@/lib/env';
export function PropertyCard({property:p,whatsapp}:{property:Property;whatsapp:string}) {
  const path=propertyPath(p);
  const message=propertyMessage({...p,url:siteUrl()+path});
  return <article className="property-card">
    <Link href={path} className="property-image">{p.imageUrl?<img src={p.imageUrl} alt={p.main_photo_alt??p.title} loading="lazy"/>:<div className="photo-unavailable">Original photographs available on request</div>}<span className="property-badge">{p.exclusive?'Exclusive':p.featured?'Featured':p.transaction==='to-rent'?'To rent':'For sale'}</span></Link>
    <div className="property-card-body"><p className="eyebrow">{p.location_name} · {p.type_name}</p><h3><Link href={path}>{p.title}</Link></h3><p className="property-price">{formatPrice(p.price,p.transaction)}</p>
      <div className="property-attributes">{p.bedrooms!==null&&<span><BedDouble size={17} aria-hidden="true"/>{p.bedrooms} beds</span>}{p.bathrooms!==null&&<span><Bath size={17} aria-hidden="true"/>{p.bathrooms} baths</span>}{p.total_area!==null&&<span><Expand size={17} aria-hidden="true"/>{p.total_area} m²</span>}</div>
      <div className="toolbar"><Link className="text-link" href={path}>More details</Link><SaveProperty reference={p.reference}/></div><div className="property-card-footer"><span>REF. {p.reference}</span><a href={whatsappUrl(whatsapp,message)} target="_blank" rel="noopener noreferrer" aria-label={`Enquire about ${p.title} on WhatsApp`}><MessageCircle size={20}/></a></div>
    </div>
  </article>;
}
