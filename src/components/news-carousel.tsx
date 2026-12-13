'use client';
import {useRef} from 'react';
import Link from 'next/link';
import type {NewsArticle} from '@/lib/news';
export function NewsCarousel({articles}:{articles:NewsArticle[]}) {
 const track=useRef<HTMLDivElement>(null);
 const move=(direction:number)=>track.current?.scrollBy({left:direction*(track.current.clientWidth||320)*0.8,behavior:'smooth'});
 if(!articles.length)return null;
 return <section className="container section"><div className="section-heading"><h2>News &amp; Insights</h2><div style={{display:'flex',gap:12,alignItems:'center'}}><button type="button" aria-label="Previous articles" onClick={()=>move(-1)}>‹</button><button type="button" aria-label="Next articles" onClick={()=>move(1)}>›</button><Link className="text-link" href="/news">View all news</Link></div></div><div ref={track} style={{display:'flex',gap:20,overflowX:'auto',scrollSnapType:'x mandatory',paddingBottom:12}}>{articles.map(a=><article key={a.slug} style={{flex:'0 0 clamp(240px,30%,360px)',scrollSnapAlign:'start',minWidth:0}}><Link href={'/news/'+a.slug}><img src={a.image} alt={a.imageAlt} loading="lazy" style={{width:'100%',aspectRatio:'1200/630',objectFit:'cover'}}/><p>{a.category} · <time dateTime={a.publishedAt}>{a.publishedAt}</time></p><h3>{a.title}</h3><p>{a.description}</p></Link></article>)}</div></section>;
}