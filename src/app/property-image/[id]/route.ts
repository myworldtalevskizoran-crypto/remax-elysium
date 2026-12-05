import {z} from 'zod';
import {hasDatabase} from '@/lib/env';
import {publicDatabase} from '@/lib/supabase/public';

export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  if(!hasDatabase()||!z.uuid().safeParse(id).success)return new Response(null,{status:404});
  const db=publicDatabase();
  const {data}=await db.from('property_search').select('main_photo_path')
    .eq('id',id).eq('published',true).eq('status','available').maybeSingle();
  if(!data?.main_photo_path)return new Response(null,{status:404});
  const photo=await db.storage.from('property-photos').createSignedUrl(data.main_photo_path,3600);
  if(!photo.data)return new Response(null,{status:503});
  try {
    const upstream=await fetch(photo.data.signedUrl,{cache:'no-store',signal:AbortSignal.timeout(15000)});
    const type=upstream.headers.get('content-type')?.split(';')[0].toLowerCase();
    if(!upstream.ok||!upstream.body||!type||!['image/jpeg','image/png','image/webp','image/avif','image/gif'].includes(type))return new Response(null,{status:502});
    return new Response(upstream.body,{status:200,headers:{'Content-Type':type,'Cache-Control':'public, max-age=60, s-maxage=300','X-Content-Type-Options':'nosniff'}});
  }catch{return new Response(null,{status:503});}
}
