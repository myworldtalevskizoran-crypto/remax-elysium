// Run only from a trusted terminal. Credentials are read from environment, never CLI arguments.
import {createClient} from '@supabase/supabase-js';
const {NEXT_PUBLIC_SUPABASE_URL:url,SUPABASE_SECRET_KEY:key,ADMIN_BOOTSTRAP_EMAIL:email,ADMIN_BOOTSTRAP_PASSWORD:password,ADMIN_BOOTSTRAP_NAME:fullName='Zoran Talevski'}=process.env;
if(!url||!key||!email||!password)throw new Error('Set Supabase URL/secret and ADMIN_BOOTSTRAP_EMAIL / ADMIN_BOOTSTRAP_PASSWORD in .env.local.');
if(password.length<16)throw new Error('Use a unique password of at least 16 characters.');
const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
const {count,error:checkError}=await db.from('profiles').select('id',{head:true,count:'exact'}).eq('role','owner');
if(checkError)throw new Error('Could not check owner provisioning. Apply the migrations first.');
if(count)throw new Error('An owner already exists. This command will not replace or reset the account.');
const {data,error}=await db.auth.admin.createUser({email,password,email_confirm:true,app_metadata:{initial_password:true}});
if(error||!data.user)throw new Error('Could not create the owner account. Inspect your Supabase Auth dashboard; no credentials were logged.');
const {error:profileError}=await db.from('profiles').insert({id:data.user.id,full_name:fullName,role:'owner',active:true});
if(profileError){
  const {error:cleanupError}=await db.auth.admin.deleteUser(data.user.id);
  throw new Error(cleanupError?'Provisioning failed. Remove the newly created unprovisioned Auth user in Supabase before retrying.':'Provisioning failed. The new Auth user was removed; no owner was created.');
}
console.log('Owner account created. Remove ADMIN_BOOTSTRAP_PASSWORD from .env.local now.');
