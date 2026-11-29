import type {SupabaseClient} from '@supabase/supabase-js';
export async function editorOptions(db:SupabaseClient){
 const [l,t,a,f]=await Promise.all([db.from('locations').select('id,name,slug').order('name'),db.from('property_types').select('id,name').order('name'),db.rpc('import_agents'),db.from('features').select('id,name').order('name')]);
 if([l,t,a,f].some(x=>x.error))throw Error('Property editor options are unavailable.');
 return {locations:l.data??[],types:t.data??[],agents:a.data??[],features:f.data??[]};
}
