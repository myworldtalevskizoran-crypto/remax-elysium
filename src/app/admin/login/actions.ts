'use server';
import {createHmac} from 'node:crypto';
import {headers} from 'next/headers';
import {redirect} from 'next/navigation';
import {z} from 'zod';
import {sessionDatabase} from '@/lib/supabase/server';
import {serviceDatabase} from '@/lib/supabase/service';
import {hasDatabase} from '@/lib/env';
export async function signIn(form:FormData) {
  if(!hasDatabase()||!process.env.SUPABASE_SECRET_KEY)redirect('/admin/login?error=setup');
  const parsed=z.object({email:z.email().max(254),password:z.string().min(1).max(256)}).safeParse(Object.fromEntries(form));
  if(!parsed.success)redirect('/admin/login?error=credentials');
  const h=await headers();
  // Trust the hosting platform's overwritten header, not an arbitrary client forwarding header.
  const ip=process.env.VERCEL==='1'?h.get('x-vercel-forwarded-for')?.split(',')[0]?.trim():'local';
  const bucket=createHmac('sha256',process.env.SUPABASE_SECRET_KEY!).update(`login:${ip??'unknown'}`).digest('hex');
  let allowed=false;
  try{
    const {data,error}=await serviceDatabase().rpc('consume_rate_limit',{bucket,max_hits:10,window_seconds:900});
    allowed=!error&&data===true;
  }catch{
    redirect('/admin/login?error=unavailable');
  }
  if(!allowed)redirect('/admin/login?error=rate');
  const db=await sessionDatabase();
  const {data,error}=await db.auth.signInWithPassword(parsed.data);
  if(error||!data.user)redirect('/admin/login?error=credentials');
  const {data:profile}=await db.from('profiles').select('active,role').eq('id',data.user.id).single();
  if(!profile?.active||!['owner','admin'].includes(profile.role)){
    await db.auth.signOut();
    redirect('/admin/login?error=credentials');
  }
  redirect('/admin');
}
export async function signOut() {
  const db=await sessionDatabase();
  await db.auth.signOut();
  redirect('/admin/login');
}
