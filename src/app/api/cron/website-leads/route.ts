import {timingSafeEqual} from 'node:crypto';
import {retryWebsiteLeads,websiteLeadDeliveryReady} from '@/lib/website-lead-delivery';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=60;
export async function GET(request:Request) {
  const secret=process.env.CRON_SECRET;
  const actual=Buffer.from(request.headers.get('authorization')??'');
  const expected=Buffer.from('Bearer '+(secret??''));
  if(!secret||actual.length!==expected.length||!timingSafeEqual(actual,expected))return new Response('Unauthorized',{status:401});
  if(!websiteLeadDeliveryReady())return new Response('Lead delivery is not configured',{status:503});
  try {return Response.json({processed:await retryWebsiteLeads(25)});}
  catch{return new Response('Retry deferred',{status:503});}
}
