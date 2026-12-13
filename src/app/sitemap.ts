import {publishedNews} from '@/lib/news';
import {guideDirectory} from '@/lib/guides';
import type {MetadataRoute} from 'next';
import {indexingEnabled,siteUrl} from '@/lib/env';
import {publicDatabase} from '@/lib/supabase/public';
import {propertyPath} from '@/lib/properties';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap> {
  if(!indexingEnabled())return [];
  const base=siteUrl();
  const pages=['','/properties','/locations','/about','/contact','/careers','/guides','/news',...guideDirectory.map(g=>'/guides/'+g.slug)].map(path=>({url:base+path}));
  // Paginate: Supabase's default 1,000-row cap must not silently omit listings.
  const properties:MetadataRoute.Sitemap=[];
  const collections=new Set<string>();
  const db=publicDatabase();
  for(let offset=0;offset<49000;offset+=500){
    const {data,error}=await db.from('property_search').select('transaction,location_slug,slug,updated_at,type_slug,bedrooms,price,feature_slugs,commercial,investment').eq('published',true).eq('status','available').range(offset,offset+499).order('id');
    if(error)throw new Error('Sitemap database query failed.');
    for(const p of data){
      collections.add('/properties?transaction='+encodeURIComponent(p.transaction));
      for(const feature of ['sea-view','seafront','pet-friendly','swimming-pool','freehold','brand-new'])if(p.feature_slugs?.includes(feature)){
        collections.add('/properties?transaction='+encodeURIComponent(p.transaction)+'&feature='+feature);
        if(p.type_slug==='apartment'||p.type_slug==='villa')collections.add('/properties?transaction='+encodeURIComponent(p.transaction)+'&type='+p.type_slug+'&feature='+feature);
      }
      for(const category of ['commercial','investment','luxury'])if(category==='commercial'?p.commercial:category==='investment'?p.investment:p.feature_slugs?.includes('luxury-finish'))collections.add('/properties?transaction='+encodeURIComponent(p.transaction)+'&collection='+category);
      if(p.type_slug==='apartment'){
        for(const beds of [1,2,3,4])if(Number(p.bedrooms)>=beds){
          collections.add('/properties?transaction='+encodeURIComponent(p.transaction)+'&type=apartment&bedrooms='+beds);
        }
      }
      if(p.transaction==='for-sale'&&Number(p.price)>0){
        for(const budget of [200000,300000,400000,500000])if(Number(p.price)<=budget)collections.add('/properties?transaction=for-sale&maxPrice='+budget);
      }
      if(p.type_slug){
        collections.add('/properties?transaction='+encodeURIComponent(p.transaction)+'&type='+encodeURIComponent(p.type_slug));
        collections.add('/properties?transaction='+encodeURIComponent(p.transaction)+'&location='+encodeURIComponent(p.location_slug)+'&type='+encodeURIComponent(p.type_slug));
      }
      collections.add('/properties?location='+encodeURIComponent(p.location_slug));
      collections.add('/properties?transaction='+encodeURIComponent(p.transaction)+'&location='+encodeURIComponent(p.location_slug));
    }
    properties.push(...data.map(p=>({url:base+propertyPath(p),lastModified:p.updated_at})));
    if(data.length<500)break;
  }
  // Next.js sitemap serializer emits loc values verbatim; escape XML entities once.
  return [...pages,...publishedNews().map(a=>({url:base+'/news/'+a.slug,lastModified:a.updatedAt})),...Array.from(collections,path=>({url:base+path})),...properties].slice(0,50000).map(entry=>({...entry,url:entry.url.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}));
}
