import {afterEach,expect,it,vi} from 'vitest';
import {GET} from '@/app/property-image/[id]/route';
import {publicDatabase} from '@/lib/supabase/public';
import {searchProperties} from '@/lib/properties';
import {searchSchema} from '@/lib/search';

vi.mock('@/lib/env',()=>({hasDatabase:()=>true}));
vi.mock('@/lib/supabase/public',()=>({publicDatabase:vi.fn()}));
const id='41d96697-639a-4f90-bd7f-4fa3ab0c11af';
const photo='2b32c03b-9c33-43fc-832c-ae499e39479c';
function request(query=''){
  return GET(new Request('https://example.org/property-image/'+id+query),{params:Promise.resolve({id})});
}
function database(){
  const sign=vi.fn().mockResolvedValue({data:{signedUrl:'https://example.org/signed'}});
  const query={
    select:vi.fn().mockReturnThis(),eq:vi.fn().mockReturnThis(),order:vi.fn().mockReturnThis(),
    range:vi.fn().mockResolvedValue({data:[{id,main_photo_path:'cover'}],count:1}),
    maybeSingle:vi.fn(),
  };
  const db={from:vi.fn(()=>query),storage:{from:vi.fn(()=>({createSignedUrl:sign}))}};
  vi.mocked(publicDatabase).mockReturnValue(db as unknown as ReturnType<typeof publicDatabase>);
  return {query,db,sign};
}
afterEach(()=>{vi.unstubAllGlobals();vi.clearAllMocks();});
it('search reads card fields without signing galleries',async()=>{
  const {query,db}=database();
  const result=await searchProperties(searchSchema.parse({}));
  expect(result.properties[0].id).toBe(id);
  expect(query.select.mock.calls[0][0]).not.toMatch(/description|\*/);
  expect(db.storage.from).not.toHaveBeenCalled();
});
it('rejects invalid photo identifiers before querying',async()=>{
  expect((await request('?photo=bad')).status).toBe(404);
  expect(publicDatabase).not.toHaveBeenCalled();
});
it('requires a published available cover',async()=>{
  const {query,sign}=database();
  query.maybeSingle.mockResolvedValue({data:null});
  expect((await request()).status).toBe(404);
  expect(query.eq).toHaveBeenCalledWith('published',true);
  expect(query.eq).toHaveBeenCalledWith('status','available');
  expect(sign).not.toHaveBeenCalled();
});
it('does not fall back to the cover for a mismatched gallery id',async()=>{
  const {query,sign}=database();
  query.maybeSingle.mockResolvedValueOnce({data:{main_photo_path:'cover'}}).mockResolvedValueOnce({data:null});
  expect((await request('?photo='+photo)).status).toBe(404);
  expect(query.eq).toHaveBeenCalledWith('property_id',id);
  expect(query.eq).toHaveBeenCalledWith('id',photo);
  expect(sign).not.toHaveBeenCalled();
});
it('caches the original bytes without returning a signed link',async()=>{
  const {query,sign}=database();
  query.maybeSingle.mockResolvedValueOnce({data:{main_photo_path:'cover'}}).mockResolvedValueOnce({data:{storage_path:'gallery'}});
  vi.stubGlobal('fetch',async()=>new Response('original',{headers:{'Content-Type':'image/jpeg'}}));
  const result=await request('?photo='+photo);
  expect(sign).toHaveBeenCalledWith('gallery',60);
  expect(result.headers.get('cache-control')).toContain('s-maxage=1800');
  expect(await result.text()).toBe('original');
});
