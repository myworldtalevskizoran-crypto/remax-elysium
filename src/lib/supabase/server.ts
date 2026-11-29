import 'server-only';
import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
import {publicDatabaseEnv} from '../env';
export async function sessionDatabase() {
  const store=await cookies();
  const {url,key}=publicDatabaseEnv();
  return createServerClient(url,key,{cookies:{
    getAll:()=>store.getAll(),
    setAll:values=>{
      try {values.forEach(({name,value,options})=>store.set(name,value,{...options,httpOnly:true,sameSite:'lax',secure:process.env.NODE_ENV==='production'}));}
      catch { /* Server Components cannot write cookies. Proxy refreshes the session. */ }
    },
  }});
}
