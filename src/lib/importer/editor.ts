import {z} from 'zod';
const optionalNumber=(integer=false)=>z.preprocess(v=>v===''||v==null?null:v,
  (integer?z.coerce.number().int().max(32767):z.coerce.number().max(99999999)).nonnegative().nullable());
export const propertyFields=z.object({
 permit_class:z.string().trim().max(80).optional(),floor_level:z.string().trim().max(50).optional(),
 annual_rent:optionalNumber(),key_money:optionalNumber(),street_frontage:optionalNumber(),
 condition:z.enum(['','shell','unconverted','partly-finished','finished','luxury','brand-new','renovated']).optional(),
 reference:z.string().trim().min(1).max(80),slug:z.string().max(180).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
 title:z.string().trim().min(5).max(200),description:z.string().max(30000),
 transaction:z.enum(['for-sale','to-rent']),price:z.coerce.number().positive().max(999999999999),location_id:z.uuid(),property_type_id:z.uuid(),
 status:z.enum(['draft','available','reserved','under-offer','sold','rented','temporarily-unavailable','archived']),
 bedrooms:optionalNumber(true),bathrooms:optionalNumber(true),internal_area:optionalNumber(),external_area:optionalNumber(),total_area:optionalNumber(),
 furnishing:z.union([z.enum(['furnished','partly-furnished','unfurnished']),z.literal('').transform(()=>null)]),
 assigned_agent_id:z.union([z.uuid(),z.literal('').transform(()=>null)]),marketing_copy:z.string().max(15000),
});
export function parseEditor(form:FormData){
 const result=propertyFields.safeParse(Object.fromEntries(form));
 if(!result.success)return {ok:false as const,field:String(result.error.issues[0]?.path[0]??'property')};
 return {ok:true as const,fields:{...result.data,catalog_details:true,exclusive:form.has('exclusive'),sole_agency:form.has('sole_agency'),investment:form.has('investment'),featured:form.get('featured')==='on',editor_version:form.get('editor_version'),
   feature_ids:form.getAll('features').map(String),source_features:String(form.get('source_features')??'').split('\n').map(s=>s.trim()).filter(Boolean)}};
}
