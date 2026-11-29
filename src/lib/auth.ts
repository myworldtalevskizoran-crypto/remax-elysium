import 'server-only';
import {redirect} from 'next/navigation';
import {sessionDatabase} from './supabase/server';
export async function requireAdmin() {
  const db=await sessionDatabase();
  // getUser validates against the Auth server; disabled/deleted users do not pass on a cached JWT alone.
  const {data:{user},error}=await db.auth.getUser();
  if(error||!user)redirect('/admin/login');
  const {data:profile,error:profileError}=await db.from('profiles').select('id,full_name,role,active').eq('id',user.id).single();
  if(profileError||!profile?.active||!['owner','admin'].includes(profile.role))redirect('/admin/login?error=access');
  return {db,user,profile};
}
