import 'server-only';
import {cache} from 'react';
import {z} from 'zod';
import {hasDatabase} from './env';
import {publicDatabase} from './supabase/public';
const companySchema=z.object({
  name:z.string().default('RE/MAX Elysium'),slogan:z.string().default('The Art of Living'),
  officeLocality:z.string().default('Gżira'),country:z.string().default('Malta'),
  whatsapp:z.string().regex(/^[1-9]\d{7,14}$/).default('35677756076'),phone:z.string().default('+356 7775 6076'),
  domain:z.string().default('remax-elysium.com'),address:z.string().optional(),email:z.email().optional(),
});
export const getCompany=cache(async()=>{
  if(!hasDatabase())return companySchema.parse({});
  try {
    const {data,error}=await publicDatabase().from('website_settings').select('value').eq('key','company').single();
    if(error)return companySchema.parse({});
    return companySchema.parse(data?.value??{});
  }catch{return companySchema.parse({});}
});
