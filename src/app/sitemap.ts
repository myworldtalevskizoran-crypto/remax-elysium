import {guideDirectory} from '@/lib/guides';
import type {MetadataRoute} from 'next';
import {indexingEnabled,siteUrl} from '@/lib/env';
import {publicDatabase} from '@/lib/supabase/public';
import {propertyPath} from '@/lib/properties';
import {landingPages,landingPath,matchesLanding,broaderLocalPath,eligibleLanding} from '@/lib/collection-seo';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap> {
  if(!indexingEnabled())return [];
  const base=siteUrl();
  const pages=['/','/locations','/about','/contact','/careers','/guides',...guideDirectory.map(g=>'/guides/'+g.slug)];
  const entries:MetadataRoute.Sitemap=pages.map(path=>({url:base+path}));
  const counts=landingPages.map(()=>0);
  const db=publicDatabase();
  for(let offset=0;;offset+=500){
    const {data,error}=await db.from('property_search').select('transaction,location_slug,slug,updated_at,type_slug,feature_slugs,commercial,investment').eq('published',true).eq('status','available').order('id').range(offset,offset+499);
    if(error)throw new Error('Sitemap database query failed.');
    for(const row of data){
      entries.push({url:base+propertyPath(row),lastModified:row.updated_at});
      landingPages.forEach((page,i)=>{if(matchesLanding(row,page))counts[i]++;});
    }
    if(data.length<500)break;
  }
  const byPath=new Map(landingPages.map((page,i)=>[landingPath(page),counts[i]]));
  landingPages.forEach((page,i)=>{if(eligibleLanding(page,counts[i],byPath.get(broaderLocalPath(page)??'')))entries.push({url:base+landingPath(page)});});
  // The installed Next.js serializer inserts loc verbatim. Escape once at the XML boundary.
  return entries.map(entry=>({...entry,url:entry.url.replaceAll('&','&amp;')}));
}
