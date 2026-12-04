import {z} from 'zod';

export const collections = {
  latest: {title:'New on the market', params:{}},
  sales: {title:'Latest properties for sale', params:{transaction:'for-sale'}},
  rentals: {title:'Latest properties for rent', params:{transaction:'to-rent'}},
  featured: {title:'Featured properties', params:{collection:'featured'}},
  reduced:{title:'Recently reduced properties',params:{collection:'reduced'}},
  popular: {title:'Most viewed this month',params:{collection:'popular'}},
  exclusive: {title:'Exclusive properties', params:{collection:'exclusive'}},
  commercial: {title:'Commercial opportunities', params:{collection:'commercial'}},
  investment: {title:'Investment opportunities', params:{collection:'investment'}},
  luxury: {title:'Luxury properties', params:{collection:'luxury'}},
} as const;
export type CollectionKey=keyof typeof collections;
export const collectionKeys=Object.keys(collections) as CollectionKey[];
const sectionSchema=z.object({
  key:z.enum(collectionKeys), title:z.string().trim().min(1).max(80),
  enabled:z.boolean(), limit:z.number().int().min(1).max(12),
  references:z.array(z.string().trim().min(1).max(80)).max(12),
});
const media=z.string().max(2048).refine(value=>{
  if(!value)return true;
  try {const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&u.hostname===new URL(process.env.NEXT_PUBLIC_SUPABASE_URL||'https://invalid.local').hostname&&u.pathname.startsWith('/storage/v1/object/public/');}catch{return false;}
},'Use a public media URL from the existing Supabase project.');
export const homepageSchema=z.object({image:media,video:media,sections:z.array(sectionSchema).min(1).max(collectionKeys.length)
  .refine(rows=>new Set(rows.map(row=>row.key)).size===rows.length)});
export const defaultHomepage:z.infer<typeof homepageSchema>={image:'',video:'',sections:collectionKeys.map(key=>({key,title:collections[key].title,enabled:true,limit:3,references:[]}))};
