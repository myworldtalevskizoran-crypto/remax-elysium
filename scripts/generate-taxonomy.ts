import {writeFileSync} from 'node:fs';
import {locations,propertyTypes,features} from '../src/lib/taxonomy.ts';
const q=(value:string)=>"'"+value.replaceAll("'","''")+"'";
const sql = `-- Generated from the Office of the Address Registrar, retrieved 2026-11-29.
-- https://address.gov.mt/localities/ . 85 locality records / 68 local councils.
-- Taxonomy only. No invented listings, testimonials, statistics, or availability.
begin;
insert into public.locations(name,slug,official_name,council_name,region,island,is_council,aliases) values
${locations.map(x=>`(${q(x.name)},${q(x.slug)},${q(x.officialName)},${q(x.council)},${q(x.region)},${q(x.island)},${x.isCouncil},array[${x.aliases.map(q).join(',')}]::text[])`).join(',\n')};
insert into public.property_types(name,slug,commercial) values
${propertyTypes.map(x=>`(${q(x.name)},${q(x.slug)},${x.commercial})`).join(',\n')};
insert into public.features(name,slug) values
${features.map(x=>`(${q(x.name)},${q(x.slug)})`).join(',\n')};
insert into public.website_settings(key,value) values
('company','{"name":"RE/MAX Elysium","slogan":"The Art of Living","officeLocality":"Gżira","country":"Malta","whatsapp":"35677756076","phone":"+356 7775 6076","domain":"remax-elysium.com"}'),
('homepage','{"heroTitle":"Find Your Place in Malta.","heroSubtitle":"Discover exceptional properties with RE/MAX Elysium.","sections":["featured","sale","rent","locations","luxury","investment","request","owners","about","contact"]}'),
('branding','{"logoPath":null,"heroPath":null}'),
('crawler_policy','{"searchAllowed":true,"trainingAllowed":false}');
commit;
`;
writeFileSync('supabase/migrations/20261128232723_taxonomy.sql',sql);
console.log(`Generated ${locations.length} localities, ${propertyTypes.length} property types, ${features.length} features.`);
