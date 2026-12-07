import Link from 'next/link';
import {notFound} from 'next/navigation';
import {guides} from '@/lib/guides';
import {residencyGuide} from '@/lib/residency-guide';
import {siteUrl} from '@/lib/env';
type Props={params:Promise<{slug:string}>};
async function getGuide(params:Props['params']){const {slug}=await params;return guides.find(g=>g.slug===slug)??notFound();}
const guideImages:Record<string,string>={'buying-property-in-malta':'/driving_malta_5d0c0bef92.webp','international-buyers-aip':'/first-time-malta-01.jpg'};
export async function generateMetadata({params}:Props){const g=await getGuide(params);const image=guideImages[g.slug];const images=image?[{url:siteUrl()+image,alt:g.title}]:undefined;return {title:g.title,description:g.intro,alternates:{canonical:'/guides/'+g.slug},openGraph:{type:'article',title:g.title,description:g.intro,...(images?{images}: {})},...(images?{twitter:{card:'summary_large_image' as const,title:g.title,description:g.intro,images:[siteUrl()+image]}}:{})};}
export default async function Guide({params}:Props){const g=await getGuide(params);const article={'@context':'https://schema.org','@type':'Article',headline:g.title,description:g.intro,datePublished:'2026-11-30',dateModified:'2026-11-30',author:{'@type':'Organization',name:'RE/MAX Elysium',url:siteUrl()},citation:g.sources.map(s=>s[1])};
  return <article className="container content-narrow import-page guide"><Link className="text-link" href="/guides">Property guides</Link><p className="eyebrow">{g.category}</p><h1>{g.title}</h1><p>{g.intro}</p><p className="small">RE/MAX Elysium · Published and reviewed 30 November 2026</p>{g.sections.map(([title,body])=><section key={title}><h2>{title}</h2><p>{body}</p></section>)}<h2>Official sources</h2><ul>{g.sources.map(([title,url])=><li key={url}><a className="text-link" href={url}>{title}</a></li>)}</ul>{['international-buyers-aip','buying-property-in-malta','renting-a-home-in-malta'].includes(g.slug) && <p>Planning a move under the MPRP? <Link className="text-link" href={residencyGuide.path}>Compare residency rental and purchase requirements in Malta.</Link></p>}<p><Link className="button primary" href="/contact">Talk to the Gżira office</Link></p><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(article).replace(/</g,'\\u003c')}}/></article>;
}
