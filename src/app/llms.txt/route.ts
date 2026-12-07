import {residencyGuide} from '@/lib/residency-guide';
import {getCompany} from '@/lib/settings';
import {whatsappUrl} from '@/lib/whatsapp';

export async function GET() {
  const c = await getCompany();
  const site = 'https://' + c.domain;
  return new Response([
    '# ' + c.name, '', '> Real estate sales and lettings in Malta. ' + c.slogan + '.', '',
    '## Property search', '',
    '- [Homepage](' + site + '/): Real estate in Malta.',
    '- [All properties](' + site + '/properties): Published property listings.',
    '- [Property for sale](' + site + '/properties?transaction=for-sale): Sales listings.',
    '- [Property for rent](' + site + '/properties?transaction=to-rent): Rental listings.',
    '- [Locations](' + site + '/locations): Browse by locality.', '',
    '## Property guides', '',
    '- [' + residencyGuide.title + '](' + site + residencyGuide.path + '): ' + residencyGuide.intro, '',
    '## Agency information', '',
    '- [Contact](' + site + '/contact): Enquiries and viewings.',
    '- [Sitemap](' + site + '/sitemap.xml): Discover published pages.', '',
    'Mobile: ' + c.phone, 'WhatsApp: ' + whatsappUrl(c.whatsapp), 'Email: ' + c.email,
    'Office: ' + [c.address,c.officeLocality,c.country].join(', '), 'Map: ' + c.mapsUrl,
    '',
    'Confirm current property availability with the agency. Consult robots.txt for crawler permissions.',
  ].join('\n'), {headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
