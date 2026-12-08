import Link from 'next/link';
import {notFound} from 'next/navigation';
import {guides} from '@/lib/guides';
import {residencyGuide} from '@/lib/residency-guide';
import {siteUrl} from '@/lib/env';
import {Breadcrumbs,breadcrumbData,JsonLd} from '@/components/seo-navigation';
type Props={params:Promise<{slug:string}>};
async function getGuide(params:Props['params']){const {slug}=await params;return guides.find(g=>g.slug===slug)??notFound();}
const guideImages:Record<string,string>={'buying-property-in-malta':'/driving_malta_5d0c0bef92.webp','international-buyers-aip':'/first-time-malta-01.jpg'};
export async function generateMetadata({params}:Props){const g=await getGuide(params);const image=guideImages[g.slug];const images=image?[{url:siteUrl()+image,alt:g.title}]:undefined;return {title:g.title,description:g.intro,alternates:{canonical:'/guides/'+g.slug},openGraph:{type:'article',url:'/guides/'+g.slug,title:g.title,description:g.intro,...(images?{images}: {})},...(images?{twitter:{card:'summary_large_image' as const,title:g.title,description:g.intro,images:[siteUrl()+image]}}:{})};}
const dateLabel=(date:string)=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date));
export default async function Guide({params}:Props){
  const g=await getGuide(params),path='/guides/'+g.slug;
  const published=g.published??'2026-11-30',reviewed=g.reviewed??published;
  const crumbs=[{name:'Home',path:'/'},{name:'Property guides',path:'/guides'},{name:g.title,path}];
  const article={'@type':'Article','@id':siteUrl()+path+'#article',mainEntityOfPage:siteUrl()+path,headline:g.title,description:g.intro,datePublished:published,dateModified:reviewed,inLanguage:'en',author:{'@type':'Organization',name:'RE/MAX Elysium',url:siteUrl()+'/about'},publisher:{'@id':siteUrl()+'/#agency'},citation:g.sources.map(s=>s[1])};
  const rent=g.category==='Renting';
  const links=g.links??[[rent?'Browse homes to rent':'Browse homes for sale','/properties?transaction='+(rent?'to-rent':'for-sale')],['Compare Malta localities','/locations'],[rent?'Send your rental requirements':'Discuss your buying requirements','/contact?intent='+(rent?'rent':'buy')]];
  return <article className="container content-narrow import-page guide"><Breadcrumbs items={crumbs}/><p className="eyebrow">{g.category}</p><h1>{g.title}</h1><p>{g.intro}</p><p className="small">By <Link className="text-link" href="/about">RE/MAX Elysium, Gżira</Link> · Published <time dateTime={published}>{dateLabel(published)}</time>{reviewed!==published&&<> · Reviewed <time dateTime={reviewed}>{dateLabel(reviewed)}</time></>}</p>
    {g.sections.map(([title,body])=><section key={title}><h2>{title}</h2><p>{body}</p></section>)}<h2>Official sources</h2><ul>{g.sources.map(([title,url])=><li key={url}><a className="text-link" href={url}>{title}</a></li>)}</ul><p className="small">General property information. Ask your notary, tax adviser or licensed residence adviser to check the rules for your circumstances.</p>
    {['international-buyers-aip','buying-property-in-malta','renting-a-home-in-malta','moving-to-malta'].includes(g.slug)&&<p><Link className="text-link" href={residencyGuide.path}>Compare MPRP rental and purchase requirements in Malta</Link></p>}
    <h2>Your next step</h2><ul>{links.map(([label,href])=><li key={href}><Link className="text-link" href={href}>{label}</Link></li>)}</ul><JsonLd data={{'@context':'https://schema.org','@graph':[article,breadcrumbData(crumbs)]}}/></article>;
}
