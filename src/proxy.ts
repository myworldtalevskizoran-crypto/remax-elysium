import {createServerClient} from '@supabase/ssr';
import {NextResponse,type NextRequest} from 'next/server';
import {hasDatabase,publicDatabaseEnv} from './lib/env';
export async function proxy(request:NextRequest) {
  if(!hasDatabase())return NextResponse.next();
  let response=NextResponse.next({request});
  const {url,key}=publicDatabaseEnv();
  const db=createServerClient(url,key,{cookies:{
    getAll:()=>request.cookies.getAll(),
    setAll:values=>{
      values.forEach(({name,value})=>request.cookies.set(name,value));
      response=NextResponse.next({request});
      values.forEach(({name,value,options})=>response.cookies.set(name,value,{...options,httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production'}));
    },
  }});
  await db.auth.getClaims();
  response.headers.set('Cache-Control','private, no-store');
  return response;
}
export const config={matcher:['/admin/:path*','/account/:path*']};
