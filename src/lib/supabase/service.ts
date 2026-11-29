import 'server-only';
import {createClient} from '@supabase/supabase-js';
import {publicDatabaseEnv} from '../env';
export function serviceDatabase() {
  const key=process.env.SUPABASE_SECRET_KEY;
  if(!key) throw new Error('Server database credentials have not been configured.');
  return createClient(publicDatabaseEnv().url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
