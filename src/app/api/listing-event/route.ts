import {createHmac} from 'node:crypto';
import {z} from 'zod';
import {sessionDatabase} from '@/lib/supabase/server';
import {serviceDatabase} from '@/lib/supabase/service';
import {hasDatabase} from '@/lib/env';
const schema=z.object({id:z.uuid(),kind:z.enum(['view','whatsapp','phone'])});
export async function POST(request:Request){
  const done=()=>new Response(null,{status:204});
  if(!hasDatabase()||!process.env.SUPABASE_SECRET_KEY||request.headers.get('origin')!==new URL(request.url).origin)return done();
  const ua=request.headers.get('user-agent')??'';
  if(!ua||/bot|crawl|spider|headless|preview|prerender/i.test(ua)||request.headers.get('sec-gpc')==='1'||request.headers.get('dnt')==='1')return done();
  if(Number(request.headers.get('content-length'))>150)return done();
  const data=schema.safeParse(await request.json().catch(()=>null));if(!data.success)return done();
  const db=await sessionDatabase();
  const {data:{user}}=await db.auth.getUser();
  if(user){const staff=await db.from('profiles').select('active').eq('id',user.id).maybeSingle();if(staff.error||staff.data?.active)return done();}
  const ip=process.env.VERCEL==='1'?request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim():'local';
  if(!ip)return done();
  const today=new Date().toISOString().slice(0,10);
  const visitor=createHmac('sha256',process.env.SUPABASE_SECRET_KEY).update([today,ip,ua].join('|')).digest('hex');
  await serviceDatabase().rpc('record_listing_event',{listing:data.data.id,kind:data.data.kind,daily_visitor:visitor});
  return done();
}
