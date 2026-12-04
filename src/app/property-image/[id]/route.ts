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
  return new Response(null,{status:307,headers:{Location:photo.data.signedUrl,'Cache-Control':'public, max-age=60'}});
}
