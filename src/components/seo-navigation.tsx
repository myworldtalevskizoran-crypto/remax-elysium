import Link from 'next/link';
import {siteUrl} from '@/lib/env';
export type Crumb={name:string;path:string};
export function Breadcrumbs({items}:{items:Crumb[]}) {
  return <nav className="breadcrumbs" aria-label="Breadcrumb">{items.map((item,i)=><span key={item.path}>{i>0?' / ':''}{i===items.length-1?<span aria-current="page">{item.name}</span>:<Link href={item.path}>{item.name}</Link>}</span>)}</nav>;
}
export function breadcrumbData(items:Crumb[]){
  return {'@type':'BreadcrumbList',itemListElement:items.map((item,i)=>({'@type':'ListItem',position:i+1,name:item.name,item:new URL(item.path,siteUrl()).href}))};
}
export function JsonLd({data}:{data:unknown}){
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/>;
}
