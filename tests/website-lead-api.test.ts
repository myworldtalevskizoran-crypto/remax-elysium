import {describe,expect,it,vi} from 'vitest';
import {postWebsiteLead} from '../src/lib/website-lead-api';
const id='c405533e-e7cd-4979-b90d-fbb17eccf56e';
const token='x'.repeat(43);
describe('website Lead System delivery',()=>{
 it('uses the fixed HTTPS URL, bearer and stable idempotency key and accepts retries',async()=>{
   const send=vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({reference:'ELY-2026-0015'},{status:201})).mockResolvedValueOnce(Response.json({reference:'ELY-2026-0015'}));
   const payload={lead_type:'LETTING',description:'Synthetic enquiry'};
   expect(await postWebsiteLead(id,payload,token,send)).toEqual({ok:true,reference:'ELY-2026-0015'});
   expect(await postWebsiteLead(id,payload,token,send)).toEqual({ok:true,reference:'ELY-2026-0015'});
   expect(send.mock.calls[0][0]).toBe('https://leads.remax-elysium.com/api/v1/leads/');
   expect(send.mock.calls[0][1]?.headers).toEqual({'Content-Type':'application/json','Authorization':'Bearer '+token,'Idempotency-Key':id});
   expect(send.mock.calls[0][1]?.body).toBe(send.mock.calls[1][1]?.body);
 });
 it('never sends with invalid credentials and treats non-success as retriable failure',async()=>{
   const send=vi.fn<typeof fetch>().mockResolvedValue(new Response('',{status:401}));
   expect((await postWebsiteLead(id,{},'',send)).ok).toBe(false);expect(send).not.toHaveBeenCalled();
   expect(await postWebsiteLead(id,{},token,send)).toEqual({ok:false,reason:'Lead System HTTP 401'});
 });
 it('handles transport failures and malformed successful receipts',async()=>{
   const send=vi.fn<typeof fetch>().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(Response.json({}));
   expect((await postWebsiteLead(id,{},token,send)).ok).toBe(false);
   expect((await postWebsiteLead(id,{},token,send)).ok).toBe(false);
 });
});
