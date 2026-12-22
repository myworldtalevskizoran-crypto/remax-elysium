import {z} from 'zod';
import {hasDatabase} from '@/lib/env';
import {publicDatabase} from '@/lib/supabase/public';

export async function GET(request:Request,{params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  if(!hasDatabase()||!z.uuid().safeParse(id).success)return new Response(null,{status:404});
  const photoId=new URL(request.url).searchParams.get('photo');
  if(photoId!==null&&!z.uuid().safeParse(photoId).success)return new Response(null,{status:404});
  const db=publicDatabase();
  // Published detail pages can show inactive galleries. Covers require availability.
  let listing=db.from('property_search').select('main_photo_path').eq('id',id).eq('published',true);
  if(!photoId)listing=listing.eq('status','available');
  const {data}=await listing.maybeSingle();
  if(!data)return new Response(null,{status:404});
  let path=data.main_photo_path;
  if(photoId){
    const {data:record}=await db.from('property_photos').select('storage_path')
      .eq('property_id',id).eq('id',photoId).maybeSingle();
    path=record?.storage_path;
  }
  if(!path)return new Response(null,{status:404});
  const photo=await db.storage.from('property-photos').createSignedUrl(path,60);
  if(!photo.data)return new Response(null,{status:503});
  try {
    const upstream=await fetch(photo.data.signedUrl,{cache:'no-store',signal:AbortSignal.timeout(15000)});
    const type=upstream.headers.get('content-type')?.split(';')[0].toLowerCase();
    if(!upstream.ok||!upstream.body||!type||!['image/jpeg','image/png','image/webp','image/avif','image/gif'].includes(type))return new Response(null,{status:502});
    return new Response(upstream.body,{status:200,headers:{'Content-Type':type,'Cache-Control':'public, max-age=300, s-maxage=1800','X-Content-Type-Options':'nosniff'}});
  }catch{return new Response(null,{status:503});}
}
