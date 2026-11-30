import {z} from 'zod';
import {conditions,furnishings} from './taxonomy';
const optionalNumber=(max:number)=>z.preprocess(v=>v===''||v===undefined?undefined:Number(v),z.number().finite().min(0).max(max).optional());
const slugs=z.array(z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(100)).max(100).default([]);
export const searchSchema=z.object({
  transaction:z.enum(['for-sale','to-rent']).optional(),
  location:slugs,type:slugs,feature:slugs,
  minPrice:optionalNumber(999999999999),maxPrice:optionalNumber(999999999999),
  bedrooms:optionalNumber(100),bathrooms:optionalNumber(100),
  minArea:optionalNumber(99999999),maxArea:optionalNumber(99999999),
  condition:z.enum(conditions).optional(),furnishing:z.enum(furnishings).optional(),
  availableBy:z.iso.date().optional(),reference:z.string().trim().max(80).optional(),
  sort:z.enum(['newest','price-asc','price-desc','featured']).default('newest'),
  view:z.enum(['grid','list']).default('grid'),
  collection:z.enum(['luxury','investment','commercial','popular','reduced','exclusive','featured']).optional(),
  page:z.preprocess(v=>v===undefined?1:Number(v),z.number().int().min(1).max(10000)),
}).refine(x=>x.minPrice===undefined||x.maxPrice===undefined||x.minPrice<=x.maxPrice,{message:'Minimum price must not exceed maximum price.',path:['minPrice']})
  .refine(x=>x.minArea===undefined||x.maxArea===undefined||x.minArea<=x.maxArea,{message:'Minimum size must not exceed maximum size.',path:['minArea']});
export type SearchFilters=z.infer<typeof searchSchema>;
export type SearchParams=Record<string,string|string[]|undefined>;
export function parseSearch(params:SearchParams) {
  const array=(key:string)=>{const v=params[key];return v===undefined?[]:Array.isArray(v)?v:[v];};
  const one=(key:string)=>{const v=params[key];return Array.isArray(v)?v[0]:v||undefined;};
  return searchSchema.safeParse({...Object.fromEntries(Object.keys(params).map(k=>[k,one(k)])),location:array('location'),type:array('type'),feature:array('feature')});
}
export function searchUrl(params:SearchParams,patch:Record<string,string|string[]|undefined>={}) {
  const url=new URLSearchParams();
  for(const [key,value] of Object.entries({...params,...patch})) {
    if(value===undefined||value==='')continue;
    for(const v of Array.isArray(value)?value:[value])if(v)url.append(key,v);
  }
  return '/properties'+(url.size?'?'+url.toString():'');
}
export function removeFilter(params:SearchParams,key:string,value:string) {
  const current=params[key];
  return searchUrl(params,{[key]:Array.isArray(current)?current.filter(v=>v!==value):undefined,page:undefined});
}
