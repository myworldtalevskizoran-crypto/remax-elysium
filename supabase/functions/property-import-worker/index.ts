import {createClient} from '@supabase/supabase-js';
import {runWorker} from './worker.ts';

Deno.serve(async req=>{
  if(req.method!=='POST')return new Response(null,{status:405});
  const token=req.headers.get('x-import-token');
  if(!token || !/^[a-f0-9]{64}$/.test(token))return new Response(null,{status:403});
  const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false}});
  const auth=await db.rpc('valid_import_worker_token',{candidate:token});
  if(auth.error || auth.data!==true)return new Response(null,{status:403});
  try{return Response.json({state:await runWorker(db)});}catch{return Response.json({error:'Worker invocation failed.'},{status:503});}
});
