import 'server-only';
import {cache} from 'react';
import {z} from 'zod';
import {hasDatabase} from './env';
import {publicDatabase} from './supabase/public';
import {officeContact, officeContactSchema} from './office-contact';

const defaults = {
  name: 'RE/MAX Elysium', slogan: 'The Art of Living', domain: 'remax-elysium.com',
  officeLocality: 'Gżira', country: 'Malta',
};
const locality = z.object({officeLocality: z.string(), country: z.string()});

export const getCompany = cache(async () => {
  const fallback = {...defaults, ...officeContact};
  if (!hasDatabase()) return fallback;
  const db = publicDatabase();
  const {data} = await db.from('website_settings').select('key,value').in('key', ['company', 'office_contact']);
  const place = locality.safeParse(data?.find(row => row.key === 'company')?.value);
  const contact = officeContactSchema.safeParse(data?.find(row => row.key === 'office_contact')?.value);
  const info=contact.success?contact.data:officeContact;
  const identity=contact.data;
  return {...defaults,...info,name:identity?.name??defaults.name,slogan:identity?.slogan??defaults.slogan,domain:identity?.domain??defaults.domain,
    officeLocality:identity?.officeLocality??(place.success?place.data.officeLocality:defaults.officeLocality),country:identity?.country??(place.success?place.data.country:defaults.country)};
});

import {defaultHomepage,homepageSchema} from './homepage';
export const getHomepage=cache(async()=>{
  if(!hasDatabase())return defaultHomepage;
  const {data}=await publicDatabase().from('website_settings').select('value').eq('key','homepage').maybeSingle();
  const parsed=homepageSchema.safeParse(data?.value);
  if(!parsed.success)return defaultHomepage;
  return {...parsed.data,sections:[...parsed.data.sections,...defaultHomepage.sections.filter(s=>!parsed.data.sections.some(saved=>saved.key===s.key))]};
});
