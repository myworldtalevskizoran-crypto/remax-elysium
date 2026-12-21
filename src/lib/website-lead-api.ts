import 'server-only';

export type LeadDeliveryResult = {ok:true;reference:string}|{ok:false;reason:string};

// A fixed HTTPS destination, stable UUID and immutable payload make retries safe.
export async function postWebsiteLead(id:string,payload:unknown,token:string,send:typeof fetch=fetch):Promise<LeadDeliveryResult> {
  if(!/^[A-Za-z0-9_-]{43}$/.test(token))return {ok:false,reason:'Source credential is not configured.'};
  try {
    const response=await send('https://leads.remax-elysium.com/api/v1/leads/',{
      method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token,'Idempotency-Key':id},
      body:JSON.stringify(payload),signal:AbortSignal.timeout(8000),redirect:'error',cache:'no-store'
    });
    if(response.status!==200&&response.status!==201)return {ok:false,reason:'Lead System HTTP '+response.status};
    const body=await response.json() as {reference?:unknown};
    if(typeof body.reference!=='string'||!/^ELY-\d{4}-\d+$/.test(body.reference))return {ok:false,reason:'Invalid receipt from Lead System.'};
    return {ok:true,reference:body.reference};
  } catch {
    return {ok:false,reason:'Lead System request could not be confirmed.'};
  }
}
