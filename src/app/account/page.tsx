import Link from 'next/link';
import {redirect} from 'next/navigation';
import {z} from 'zod';
import {hasDatabase} from '@/lib/env';
import {sessionDatabase} from '@/lib/supabase/server';
export const metadata={title:'Your account',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';
async function submit(form:FormData){
  'use server';
  if(!hasDatabase())redirect('/account?state=unavailable');
  const parsed=z.object({email:z.email().max(254),password:z.string().min(8).max(128),intent:z.enum(['register','login'])}).safeParse(Object.fromEntries(form));
  if(!parsed.success)redirect('/account?state=invalid');
  const {intent,email,password}=parsed.data;
  const db=await sessionDatabase();
  const result=intent==='register'?await db.auth.signUp({email,password}):await db.auth.signInWithPassword({email,password});
  if(result.error)redirect('/account?state=failed');
  if(intent==='register'&&!result.data.session)redirect('/account?state=confirmation');
  redirect('/account');
}
async function logout(){'use server';const db=await sessionDatabase();await db.auth.signOut();redirect('/account');}
export default async function Account({searchParams}:{searchParams:Promise<{state?:string}>}){
  const params=await searchParams;
  const user=hasDatabase()?(await (await sessionDatabase()).auth.getUser()).data.user:null;
  const states:Record<string,string>={unavailable:'Account access is unavailable.',invalid:'Enter a valid email and a password of at least eight characters.',failed:'The request could not be completed. Check your details and try again.',confirmation:'Registration requested. If your account requires confirmation, follow the instructions from the authentication service.'};
  return <section className="container auth-container"><h1>Your account</h1>
    {user?<><p>Signed in as {user.email}</p><form action={logout}><button className="button secondary">Sign out</button></form></>:<>{params.state&&<p role="status">{states[params.state]}</p>}<form action={submit} className="auth-form"><label>Email<input name="email" type="email" autoComplete="username" required/></label><label>Password<input name="password" type="password" autoComplete="current-password" minLength={8} maxLength={128} required/></label><div className="toolbar"><button className="button primary" name="intent" value="login">Sign in</button><button className="button secondary" name="intent" value="register">Register</button></div></form></>}
    <p><Link href="/saved" className="text-link">View your saved properties</Link></p></section>;
}
