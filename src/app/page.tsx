import {unstable_cache} from 'next/cache';
import {NewsCarousel} from '@/components/news-carousel';
import {publishedNews} from '@/lib/news';
import Link from 'next/link';
import {MessageCircle} from 'lucide-react';
import {HomeSearch} from '@/components/home-search';
import {collections} from '@/lib/homepage';
import {PropertyCard} from '@/components/property-card';
import {EditorialCards} from '@/components/editorial-cards';
import {getCompany,getHomepage} from '@/lib/settings';
import {searchProperties} from '@/lib/properties';
import {searchSchema,searchUrl} from '@/lib/search';
import {generalMessage,whatsappUrl} from '@/lib/whatsapp';
export const dynamic='force-dynamic';
export const metadata={alternates:{canonical:'/'}};
// Cache only fixed public homepage sections. Leave visitor queries uncached.
const homeSection=unstable_cache(async (...args:Parameters<typeof searchProperties>)=>{
  const result=await searchProperties(...args);
  if(result.state!=='ready')throw new Error('Public listings unavailable');
  return result;
},['home-cards-v1'],{revalidate:60});

export default async function Home() {
  const [company,home]=await Promise.all([getCompany(),getHomepage()]);
  const ordered=home.sections.filter(s=>s.enabled).sort((a,b)=>Number(b.key==='exclusive')-Number(a.key==='exclusive'));
  const candidates=await Promise.all(ordered.map(async section=>{
    const params=collections[section.key].params;
    const result=await homeSection(searchSchema.parse(params),section.references.length?section.limit:Math.min(60,section.limit+24),section.references).catch(()=>({properties:[],state:'error' as const,count:null}));
    return {section,result,href:searchUrl(params)};
  }));
  const seen=new Set<string>();
  const rows=candidates.map(row=>({...row,result:{...row.result,properties:row.result.properties.filter(p=>!seen.has(p.id)).slice(0,row.section.limit).map(p=>{seen.add(p.id);return p;})}}));
  return <>
    <section className="hero" aria-labelledby="hero-title">
      <picture className="hero-photo">{!home.image&&<><source media="(max-width:640px)" srcSet="/images/valletta-800.webp"/><source media="(max-width:1600px)" srcSet="/images/valletta-1600.webp"/></>}<img src={home.image||'/images/valletta-2400.webp'} alt={home.image?'':'Valletta across Marsamxett Harbour'} fetchPriority="high" width={2400} height={904}/></picture>
      {home.video&&<video aria-hidden="true" className="hero-video" autoPlay muted loop playsInline preload="none"><source src={home.video}/></video>}
      <div className="hero-shade"/>
      <div className="container hero-content"><p className="eyebrow light">{company.name} · {company.slogan}</p><h1 id="hero-title">Find your place in <em>Malta.</em></h1><HomeSearch/></div>
    </section>
    {rows.filter(row=>row.result.properties.length).map(({section,result,href})=><section className="container home-collection" key={section.key}><div className="section-heading"><h2>{section.title}</h2><Link className="text-link" href={href}>View all<span className="sr-only"> {section.title}</span></Link></div>
      <div className="property-grid">{result.properties.map(p=><PropertyCard key={p.id} property={p} whatsapp={company.whatsapp}/>)}</div></section>)}
    <section className="container section" aria-labelledby="popular-property-searches"><div className="section-heading"><h2 id="popular-property-searches">Explore property in Malta</h2></div><div className="locations-directory">{[
      ['Property for sale in Malta',{transaction:'for-sale'}],
      ['Property for rent in Malta',{transaction:'to-rent'}],
      ['Apartments for rent in Malta',{transaction:'to-rent',type:'apartment'}],
      ['Apartments for sale in Malta',{transaction:'for-sale',type:'apartment'}],
      ['Commercial property in Malta',{collection:'commercial'}],
      ['Luxury property in Malta',{collection:'luxury'}],
      ['Investment property in Malta',{collection:'investment'}],
      ...['sliema','gzira','msida','ta-xbiex','st-julians'].flatMap(location=>['for-sale','to-rent'].map(transaction=>[(transaction==='for-sale'?'Property for sale in ':'Property for rent in ')+({'sliema':'Sliema','gzira':'Gżira','msida':'Msida','ta-xbiex':'Ta’ Xbiex','st-julians':'St Julian’s'} as Record<string,string>)[location],{transaction,location}] as [string,Record<string,string>]))
    ].map(([label,params])=><Link key={String(label)} href={searchUrl(params as Record<string,string>)}>{String(label)}</Link>)}</div></section>
    <EditorialCards/>
    <NewsCarousel articles={publishedNews()}/>
    <section className="container section" aria-labelledby="meet-team"><div className="section-heading"><h2 id="meet-team">Meet Our Team</h2></div><article style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,240px),1fr))',gap:32,alignItems:'center',maxWidth:760}}><img src="https://d2ol7oe51mr4n9.cloudfront.net/user_3JCJbK5xbHBLCu75prOSmTHRw0o/f9f3a127-6cb9-4411-82e8-5c79b00c6f63.jpg" alt="Zoran Talevski, Franchise Owner of RE/MAX Elysium" loading="lazy" style={{width:'100%',maxWidth:300,aspectRatio:'3/4',objectFit:'cover',objectPosition:'center 45%'}}/><div><h3>Zoran Talevski</h3><p className="eyebrow">Franchise Owner | RE/MAX Elysium</p><p>Helping clients navigate Malta’s property market with a personal approach, local knowledge and professional service.</p><div style={{display:'flex',gap:16,flexWrap:'wrap'}}><a className="button primary" href={whatsappUrl(company.whatsapp,generalMessage)}>WhatsApp</a><a className="text-link" href="mailto:zoran@remax.com.mt">Email Zoran</a></div></div></article></section>
    <section className="about-strip"><div className="container about-strip-inner"><div><p className="eyebrow light">LOCAL UNDERSTANDING. A PERSONAL APPROACH.</p><h2>More than a property.<br/><em>A place in your life.</em></h2></div><div><p>Based in Gżira and part of the RE/MAX Malta network, RE/MAX Elysium helps you find property for sale and rent in Malta. Explore apartments, houses and commercial premises, or speak with our team about selling or letting your property.</p><Link href="/about" className="text-link light">Meet RE/MAX Elysium</Link></div></div></section>
    <section className="section container final-contact"><p className="eyebrow">LET’S BEGIN WITH A CONVERSATION</p><h2>Your next chapter<br/><em>starts here.</em></h2><a href={whatsappUrl(company.whatsapp,generalMessage)} className="button primary" target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true"/>Speak with our Gżira team</a><p className="small"><a href={`tel:${company.phone.replaceAll(' ','')}`}>Mobile {company.phone}</a> · {company.officeLocality}, Malta</p></section>
    <section className="container section" aria-labelledby="elysium-news"><div className="section-heading"><h2 id="elysium-news">RE/MAX Elysium in the News</h2></div><article style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,320px),1fr))',gap:'clamp(24px,4vw,56px)',alignItems:'center'}}><a href="https://remax-malta.com/blog/remax-elysium-new-franchise-malta-2026"><img src="/images/DSC_7846_%20Joel%20Gueller%20Photography.jpg" alt="RE/MAX Elysium franchise announcement in Malta" loading="lazy" decoding="async" style={{width:'100%',height:'auto',display:'block'}}/></a><div><p className="eyebrow">PUBLISHED BY RE/MAX MALTA</p><h3>RE/MAX Elysium – A New Franchise in Malta</h3><p>Discover the official announcement introducing RE/MAX Elysium to the RE/MAX Malta network, and learn more about our new chapter in property sales and lettings.</p><a className="button primary" href="https://remax-malta.com/blog/remax-elysium-new-franchise-malta-2026">Read Full Article ↗</a><p className="small">Photography: Joel Gueller Photography</p></div></article></section>
  </>;
}
