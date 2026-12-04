// Optional one-time acceptance check before the owner rotates the initial password.
import {createClient} from '@supabase/supabase-js';
const env=process.env;
if(env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!=='preview/mobile-branding') {
  throw new Error('This check runs only on the authorised importer Preview.');
}
const db=createClient(env.NEXT_PUBLIC_SUPABASE_URL,env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,{
  auth:{persistSession:false,autoRefreshToken:false},
});
const login=await db.auth.signInWithPassword({email:'zoran@remax.com.mt',password:env.ADMIN_BOOTSTRAP_PASSWORD});
if(login.error||!login.data.user)throw new Error('Owner sign-in was not confirmed.');
try {
  const profile=await db.from('profiles').select('role,active').eq('id',login.data.user.id).single();
  if(profile.data?.role!=='owner'||!profile.data.active)throw new Error('Owner profile unavailable.');
  const refs=['240011172-1560','240011172-1602','240291068-3242'];
  const drafts=await db.from('property_imports').select('reference,snapshot,media,properties(title,price,description,published)').in('reference',refs);
  if(drafts.error||drafts.data.length!==refs.length)throw new Error('Private drafts unavailable.');
  for(const draft of drafts.data){
    const p=draft.properties;
    if(!p||p.published||p.description!==draft.snapshot.description||Number(p.price)!==draft.snapshot.price) {
      throw new Error('Draft details did not match the source.');
    }
    const paths=draft.media.map(photo=>photo.path);
    const photos=await db.storage.from('property-photos').createSignedUrls(paths,30);
    if(!paths.length||photos.error||photos.data.length!==paths.length||photos.data.some(x=>x.error||!x.signedUrl)){
      throw new Error('Original photo preview unavailable.');
    }
  }
  const agents=await db.rpc('import_agents');
  if(agents.error||!agents.data.some(x=>x.id===login.data.user.id))throw new Error('Agent selector unavailable.');
  const stats=await db.rpc('import_dashboard_counts');
  if(stats.error||stats.data.total_imported<3)throw new Error('Importer statistics unavailable.');
  console.log('Verified owner sign-in, private drafts, source details, signed galleries, agent selection and dashboard statistics.');
} finally {
  await db.auth.signOut({scope:'local'});
}
