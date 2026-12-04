import type {MetadataRoute} from 'next';
import {indexingEnabled,siteUrl,hasDatabase} from '@/lib/env';
import {publicDatabase} from '@/lib/supabase/public';
export const dynamic='force-dynamic';
export default async function robots():Promise<MetadataRoute.Robots> {
  if(!indexingEnabled())return {rules:{userAgent:'*',disallow:'/'}};
  let searchAllowed=true,trainingAllowed=false;
  if(hasDatabase()){
    const {data}=await publicDatabase().from('website_settings').select('value').eq('key','crawler_policy').single();
    if(data){searchAllowed=data.value.searchAllowed===true;trainingAllowed=data.value.trainingAllowed===true;}
  }
  return {rules:[
    {userAgent:'*',allow:'/',disallow:['/admin','/account','/saved','/api/','/properties?']},
    {userAgent:['OAI-SearchBot','ChatGPT-User','PerplexityBot','Perplexity-User','Claude-SearchBot','Claude-User'],allow:searchAllowed?'/':undefined,disallow:searchAllowed?['/admin','/account','/saved','/api/']:'/'},
    {userAgent:['GPTBot','CCBot','ClaudeBot','Google-Extended'],allow:trainingAllowed?'/':undefined,disallow:trainingAllowed?['/admin','/account','/saved','/api/']:'/'},
  ],sitemap:siteUrl()+'/sitemap.xml'};
}
