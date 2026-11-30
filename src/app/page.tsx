import Link from 'next/link';
import {MapPin,MessageCircle,House,KeyRound,Sun,Compass} from 'lucide-react';
import {HomeSearch} from '@/components/home-search';
import {collections} from '@/lib/homepage';
import {PropertyCard} from '@/components/property-card';
import {CollectionState} from '@/components/collection-state';
import {getCompany,getHomepage} from '@/lib/settings';
import {searchProperties} from '@/lib/properties';
import {searchSchema,searchUrl} from '@/lib/search';
import {generalMessage,whatsappUrl} from '@/lib/whatsapp';
export const dynamic='force-dynamic';
export const metadata={alternates:{canonical:'/'}};
export default async function Home() {
  const [company,home]=await Promise.all([getCompany(),getHomepage()]);
  const rows=await Promise.all(home.sections.filter(s=>s.enabled).map(async section=>{
    const params=collections[section.key].params;
    const result=await searchProperties(searchSchema.parse(params),section.limit,section.references);
    return {section,result,href:searchUrl(params)};
  }));
  const areas=[{name:'Sliema',slug:'sliema',description:'Seafront living. Everyday convenience.'},{name:'Gżira',slug:'gzira',description:'Harbour life. A place to connect.'},{name:'St Julian’s',slug:'st-julians',description:'Coastal energy. Your own pace.'},{name:'Ta’ Xbiex',slug:'ta-xbiex',description:'Marina views. A quieter perspective.'}];
  return <>
    <section className="hero" aria-labelledby="hero-title">
      <picture className="hero-photo">{!home.image&&<><source media="(max-width:640px)" srcSet="/images/valletta-800.webp"/><source media="(max-width:1600px)" srcSet="/images/valletta-1600.webp"/></>}<img src={home.image||'/images/valletta-2400.webp'} alt={home.image?'':'Valletta across Marsamxett Harbour'} fetchPriority="high" width={2400} height={904}/></picture>
      {home.video&&<video aria-hidden="true" className="hero-video" autoPlay muted loop playsInline preload="none"><source src={home.video}/></video>}
      <div className="hero-shade"/>
      <div className="container hero-content"><p className="eyebrow light">{company.name} · {company.slogan}</p><h1 id="hero-title">Find your place in <em>Malta.</em></h1><HomeSearch/></div>
    </section>
    {rows.filter(row=>row.result.properties.length).map(({section,result,href})=><section className="container home-collection" key={section.key}><div className="section-heading"><h2>{section.title}</h2><Link className="text-link" href={href}>View all<span className="sr-only"> {section.title}</span></Link></div>
      <div className="property-grid">{result.properties.map(p=><PropertyCard key={p.id} property={p} whatsapp={company.whatsapp}/>)}</div></section>)}
    {rows.length>0&&rows.every(row=>!row.result.properties.length)&&<section className="container home-collection"><h2>Property collection</h2><CollectionState state={rows.some(row=>row.result.state==='error')?'error':rows[0].result.state} whatsapp={company.whatsapp}/></section>}
    <section className="location-section"><div className="container section"><div className="section-heading"><div><p className="eyebrow">ONE ISLAND. MANY WAYS TO LIVE.</p><h2>A neighbourhood<br/>for <em>your kind of life.</em></h2></div><Link href="/locations" className="text-link">Explore all locations</Link></div>
      <div className="location-grid">{areas.map((a,i)=><Link key={a.slug} href={`/properties?location=${a.slug}`} className="location-tile"><span className="location-symbol">{i===0?<Sun/>:i===1?<Compass/>:i===2?<House/>:<MapPin/>}</span><h3>{a.name}</h3><p>{a.description}</p><span className="small location-link">Discover properties</span></Link>)}</div>
    </div></section>
    <section className="section container help-section"><div><p className="eyebrow">YOUR NEXT CHAPTER</p><h2>How can<br/>we <em>help you?</em></h2><p className="body-copy">A new home. A new investment. A change of pace. Tell us what comes next, and let’s find a way forward together.</p></div>
      <div className="help-grid">{[{title:'I want to buy',desc:'Find somewhere to call your own.',intent:'buy',icon:<House/>},{title:'I want to rent',desc:'Make yourself at home in Malta.',intent:'rent',icon:<KeyRound/>},{title:'I want to sell',desc:'Take the next step with your property.',intent:'sell',icon:<Compass/>},{title:'I want to let',desc:'Let’s talk about your rental property.',intent:'let',icon:<MessageCircle/>}].map(x=><Link key={x.intent} href={`/contact?intent=${x.intent}`} className="help-card">{x.icon}<h3>{x.title}</h3><p>{x.desc}</p><span className="small">Speak to our team</span></Link>)}</div>
    </section>
    <section className="about-strip"><div className="container about-strip-inner"><div><p className="eyebrow light">LOCAL UNDERSTANDING. A PERSONAL APPROACH.</p><h2>More than a property.<br/><em>A place in your life.</em></h2></div><div><p>Based in Gżira, RE/MAX Elysium helps you navigate property sales and lettings in Malta. We start with what matters to you.</p><Link href="/about" className="text-link light">Meet RE/MAX Elysium</Link></div></div></section>
    <section className="section container final-contact"><p className="eyebrow">LET’S BEGIN WITH A CONVERSATION</p><h2>Your next chapter<br/><em>starts here.</em></h2><a href={whatsappUrl(company.whatsapp,generalMessage)} className="button primary" target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true"/>Speak with our Gżira team</a><p className="small"><a href={`tel:${company.phone.replaceAll(' ','')}`}>Mobile {company.phone}</a> · {company.officeLocality}, Malta</p></section>
  </>;
}
