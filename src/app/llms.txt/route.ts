import {getCompany} from '@/lib/settings';
import {whatsappUrl} from '@/lib/whatsapp';

export async function GET() {
  const c = await getCompany();
  const site = 'https://' + c.domain;
  return new Response([
    '# ' + c.name, '', '> Real estate sales and lettings in Malta. ' + c.slogan + '.', '',
    'Website: ' + site, 'Contact: ' + site + '/contact',
    'Mobile: ' + c.phone, 'WhatsApp: ' + whatsappUrl(c.whatsapp), 'Email: ' + c.email,
    'Office: ' + [c.address,c.officeLocality,c.country].join(', '), 'Map: ' + c.mapsUrl,
    'Published properties: ' + site + '/properties', 'Locations: ' + site + '/locations', '',
    'Confirm current property availability with the agency. Consult robots.txt for crawler permissions.',
  ].join('\n'), {headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
