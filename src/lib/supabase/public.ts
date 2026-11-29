import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { publicDatabaseEnv } from '../env';
export function publicDatabase() {
  const {url,key}=publicDatabaseEnv();
  return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
}
