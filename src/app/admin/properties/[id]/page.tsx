import Link from 'next/link';
import {notFound} from 'next/navigation';
import {requireAdmin} from '@/lib/auth';
import {editorOptions} from '@/lib/importer/options';
import {PropertyFields} from '@/components/property-fields';
import {PhotoOrder} from '@/components/photo-order';
import {PhotoUpload} from '@/components/photo-upload';
import {saveProperty} from '../../actions';
export default async function Editor({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{error?:string;saved?:string}>}){
 const {db}=await requireAdmin();const [{id},query,options]=await Promise.all([params,searchParams,editorOptions(db)]);
 const p=id==='new'?{}:(await db.from('properties').select('*').eq('id',id).single()).data;if(!p)notFound();
 const [pics,features]=p.id?await Promise.all([db.from('property_photos').select('storage_path,alt_text').eq('property_id',id).order('is_main',{ascending:false}).order('sort_order'),
 db.from('property_features').select('feature_id').eq('property_id',id)]):[{data:[],error:null},{data:[],error:null}];
 if(pics.error||features.error)throw Error('Cannot load property details.');
 const paths=(pics.data??[]).map(x=>x.storage_path);
 const urls=paths.length?await db.storage.from('property-photos').createSignedUrls(paths,3600):{data:[]};
 return <section className="container import-page"><Link href="/admin/properties">← Properties</Link><h1>{p.id?'Edit property':'New property'}</h1>
 {query.error&&<p role="alert">Save failed. Check required values, availability confirmation and unique reference. Reload if the property was edited elsewhere.</p>}{query.saved&&<p role="status">Property saved.</p>}
 <form action={saveProperty} className="admin-editor">{p.id&&<input type="hidden" name="id" value={p.id}/>}
 <PropertyFields p={{...p,feature_ids:features.data?.map(f=>f.feature_id)}} {...options} locked={Boolean(p.source_attribution)}/>
 <PhotoOrder key={paths.join('|')} photos={(pics.data??[]).map((x,i)=>({path:x.storage_path,alt:x.alt_text,url:urls.data?.[i]?.signedUrl??null,selected:true}))}/>
 <label><input type="checkbox" name="published" defaultChecked={p.published}/> Publish publicly</label>
 <button className="button primary">Save property</button></form>{p.id&&<PhotoUpload id={id}/>}</section>;
}
