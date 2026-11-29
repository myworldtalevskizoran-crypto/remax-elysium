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
  return {...defaults, ...(place.success ? place.data : {}), ...(contact.success ? contact.data : officeContact)};
});
