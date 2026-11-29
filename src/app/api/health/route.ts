import {NextResponse} from 'next/server';
import {hasDatabase} from '@/lib/env';
import {publicDatabase} from '@/lib/supabase/public';
export const dynamic='force-dynamic';
export async function GET(){
  if(!hasDatabase())return NextResponse.json({status:'not-configured'},{status:503});
  try{
    const {error}=await publicDatabase().from('website_settings').select('key').limit(1);
    return NextResponse.json({status:error?'unavailable':'ok'},{status:error?503:200,headers:{'Cache-Control':'no-store'}});
  }catch{return NextResponse.json({status:'unavailable'},{status:503});}
}
