import {redirect} from 'next/navigation';
import {z} from 'zod';
import {requireAdmin} from '@/lib/auth';
import {serviceDatabase} from '@/lib/supabase/service';
import {sessionDatabase} from '@/lib/supabase/server';

async function changePassword(form:FormData){
 'use server';
 const {user}=await requireAdmin({allowInitialPassword:true});
 const pwd=z.string().min(16).max(72).safeParse(form.get('password'));
 if(!pwd.success||pwd.data!==form.get('confirm'))redirect('/admin/password?error=match');
 const db=await sessionDatabase();
 const verified=await db.auth.signInWithPassword({email:user.email!,password:String(form.get('current')??'')});
 if(verified.error||verified.data.user?.id!==user.id)redirect('/admin/password?error=current');
 if(pwd.data===form.get('current'))redirect('/admin/password?error=match');
 const changed=await serviceDatabase().auth.admin.updateUserById(user.id,{password:pwd.data,app_metadata:{...user.app_metadata,initial_password:false}});
 if(changed.error)redirect('/admin/password?error=save');
 await db.auth.signOut();redirect('/admin/login?changed=1');
}
export default async function Password({searchParams}:{searchParams:Promise<{error?:string}>}){
 await requireAdmin({allowInitialPassword:true});const {error}=await searchParams;
 return <section className="container content-narrow"><h1>Set your administrator password</h1>
 <p>Use a unique password of at least 16 characters. Sign in again after saving.</p>
 {error&&<p role="alert">{error==='current'?'The current password was not accepted.':error==='match'?'Choose a new password and enter it twice.':'Password change failed. Try again.'}</p>}
 <form action={changePassword} className="auth-form"><label>Current or initial password<input name="current" type="password" autoComplete="current-password" required maxLength={256}/></label>
 <label>New password<input name="password" type="password" autoComplete="new-password" required minLength={16} maxLength={72}/></label>
 <label>Confirm new password<input name="confirm" type="password" autoComplete="new-password" required minLength={16} maxLength={72}/></label><button className="button primary">Save password</button></form></section>;
}
