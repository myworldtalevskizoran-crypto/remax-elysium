import 'server-only';
import {publicDatabase} from './supabase/public';
import {hasDatabase} from './env';
import type {SearchFilters} from './search';
export const PAGE_SIZE=12;
export type Property={
  id:string;reference:string;slug:string;title:string;description:string;transaction:'for-sale'|'to-rent';status:string;
  price:number;bedrooms:number|null;bathrooms:number|null;total_area:number|null;internal_area:number|null;external_area:number|null;
  location_name:string;location_slug:string;type_name:string;type_slug:string;
  feature_names:string[];feature_slugs:string[];featured:boolean;exclusive:boolean;investment:boolean;
  main_photo_path:string|null;main_photo_alt:string|null;
  availability_verified_at:string|null;updated_at:string;created_at:string;condition:string|null;furnishing:string|null;
  seo_title:string|null;seo_description:string|null;
};
const cardFields='id,reference,slug,title,transaction,price,bedrooms,bathrooms,total_area,location_name,location_slug,type_name,featured,exclusive,main_photo_path,main_photo_alt';
export type PropertySummary=Pick<Property,'id'|'reference'|'slug'|'title'|'transaction'|'price'|'bedrooms'|'bathrooms'|'total_area'|'location_name'|'location_slug'|'type_name'|'featured'|'exclusive'|'main_photo_path'|'main_photo_alt'>;
export type PropertyResult={state:'ready'|'unconfigured'|'error';properties:PropertySummary[];count:number|null};
export async function searchProperties(filters:SearchFilters, limit=PAGE_SIZE, references:string[]=[]):Promise<PropertyResult> {
  if(!hasDatabase())return {state:'unconfigured',properties:[],count:null};
  try {
    const db=publicDatabase();
    let query=db.from('property_search').select(cardFields,{count:'exact'}).eq('published',true).eq('status','available');
    if(filters.collection==='popular'||filters.collection==='reduced'){
      const ranking=await db.rpc(filters.collection==='popular'?'popular_references':'reduced_references',{days:30,items:100});
      if(ranking.error)throw ranking.error;
      const ordered=(ranking.data as {reference:string}[]).map(row=>row.reference);
      references=references.length?ordered.filter(ref=>references.includes(ref)):ordered;
      if(!references.length)return {state:'ready',properties:[],count:0};
    }
    if(references.length)query=query.in('reference',references);
    if(filters.collection==='exclusive'||filters.collection==='featured')query=query.eq(filters.collection,true);
    if(filters.transaction)query=query.eq('transaction',filters.transaction);
    if(filters.location.length)query=query.in('location_slug',filters.location);
    if(filters.type.length)query=query.in('type_slug',filters.type);
    if(filters.feature.length)query=query.contains('feature_slugs',filters.feature);
    if(filters.minPrice!==undefined)query=query.gte('price',filters.minPrice);
    if(filters.maxPrice!==undefined)query=query.lte('price',filters.maxPrice);
    if(filters.bedrooms!==undefined)query=query.gte('bedrooms',filters.bedrooms);
    if(filters.bathrooms!==undefined)query=query.gte('bathrooms',filters.bathrooms);
    if(filters.minArea!==undefined)query=query.gte('total_area',filters.minArea);
    if(filters.maxArea!==undefined)query=query.lte('total_area',filters.maxArea);
    if(filters.condition)query=query.eq('condition',filters.condition);
    if(filters.furnishing)query=query.eq('furnishing',filters.furnishing);
    if(filters.availableBy)query=query.lte('available_from',filters.availableBy);
    if(filters.reference)query=query.eq('reference',filters.reference);
    if(filters.collection==='investment')query=query.eq('investment',true);
    if(filters.collection==='commercial')query=query.eq('commercial',true).neq('type_slug','garage');
    if(filters.collection==='luxury')query=query.contains('feature_slugs',['luxury-finish']);
    if(filters.sort==='featured')query=query.order('featured',{ascending:false});
    if(filters.sort==='price-asc'||filters.sort==='price-desc')query=query.order('price',{ascending:filters.sort==='price-asc'});
    query=query.order('created_at',{ascending:false}).order('id').range(references.length?0:(filters.page-1)*PAGE_SIZE,references.length?references.length-1:((filters.page-1)*PAGE_SIZE+limit-1));
    const {data,error,count}=await query;
    if(error)throw error;
    const rows=data as PropertySummary[];
    if(references.length)rows.sort((a,b)=>references.indexOf(a.reference)-references.indexOf(b.reference));
    const offset=references.length?(filters.page-1)*PAGE_SIZE:0;
    const selected=rows.slice(offset,offset+limit);
    return {state:'ready',properties:selected,count:count??0};
  }catch { return {state:'error',properties:[],count:null}; }
}
export function propertyPath(p:Pick<Property,'transaction'|'location_slug'|'slug'>) {
  return `/properties/${p.transaction}/${p.location_slug}/${p.slug}`;
}
