import Link from 'next/link';
import {notFound} from 'next/navigation';
import {guides} from '@/lib/guides';
import {siteUrl} from '@/lib/env';
type Props={params:Promise<{slug:string}>};
async function getGuide(params:Props['params']){const {slug}=await params;return guides.find(g=>g.slug===slug)??notFound();}
export async function generateMetadata({params}:Props){const g=await getGuide(params);return {title:g.title,description:g.intro,alternates:{canonical:'/guides/'+g.slug},openGraph:{type:'article',title:g.title,description:g.intro}};}
export default async function Guide({params}:Props){const g=await getGuide(params);const article={'@context':'https://schema.org','@type':'Article',headline:g.title,description:g.intro,datePublished:'2026-11-30',dateModified:'2026-11-30',author:{'@type':'Organization',name:'RE/MAX Elysium',url:siteUrl()},citation:g.sources.map(s=>s[1])};
  return <article className="container content-narrow import-page guide"><Link className="text-link" href="/guides">Property guides</Link><p className="eyebrow">{g.category}</p><h1>{g.title}</h1><p>{g.intro}</p><p className="small">RE/MAX Elysium · Published and reviewed 30 November 2026</p>{g.sections.map(([title,body])=><section key={title}><h2>{title}</h2><p>{body}</p></section>)}<h2>Official sources</h2><ul>{g.sources.map(([title,url])=><li key={url}><a className="text-link" href={url}>{title}</a></li>)}</ul><p><Link className="button primary" href="/contact">Talk to the Gżira office</Link></p><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(article).replace(/</g,'\\u003c')}}/></article>;
}
