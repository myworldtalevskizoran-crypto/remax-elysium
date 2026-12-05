import {z} from 'zod';

const phone = z.string().trim().max(25).regex(/^\+[1-9][\d ]+$/)
  .refine(value => /^\+[1-9]\d{7,14}$/.test(value.replaceAll(' ', '')), 'Use an international phone number.');

export const officeContactSchema = z.object({
  name:z.string().trim().min(1).max(100).optional(), slogan:z.string().trim().min(1).max(120).optional(),
  domain:z.string().trim().regex(/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/).max(250).optional(),
  officeLocality:z.string().trim().min(1).max(100).optional(),country:z.string().trim().min(1).max(100).optional(),
  phone,
  whatsapp: phone,
  email: z.email().max(254),
  address: z.string().trim().min(3).max(200),
  mapsUrl: z.url({protocol: /^https$/}).max(2048).refine(value => {
    if (!URL.canParse(value)) return false;
    const url = new URL(value);
    return !url.username && !url.password && !url.port && (url.hostname === 'maps.app.goo.gl' ||
      (['google.com', 'www.google.com'].includes(url.hostname) && url.pathname.startsWith('/maps')));
  }, 'Enter a Google Maps place or share link.'),
}).refine(data => data.phone.replaceAll(' ', '') !== data.whatsapp.replaceAll(' ', ''), {
  message: 'Enter separate mobile and WhatsApp numbers.', path: ['whatsapp'],
});

export const officeContact = {
  phone: '+356 7760 1935',
  whatsapp: '+356 7775 6076',
  email: 'zoran@remax.com.mt',
  address: '84 Triq Sir Patrick Stuart',
  mapsUrl: 'https://maps.app.goo.gl/iScpxJtE6Gk6qx9a6?g_st=ac',
};
