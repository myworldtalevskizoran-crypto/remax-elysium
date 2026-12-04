import 'server-only';
import {indexingEnabled,siteUrl} from './env';

export async function notifyIndexNow(paths:string[]):Promise<boolean>{
  const key=process.env.INDEXNOW_KEY;
  if(!indexingEnabled()||!key||!/^[a-zA-Z0-9-]{8,128}$/.test(key))return false;
  const base=new URL(siteUrl());
  const urlList=[...new Set(paths.filter(p=>p.startsWith('/properties/')&&!p.startsWith('//')).map(p=>new URL(p,base)).filter(u=>u.origin===base.origin).map(u=>u.href))].slice(0,10000);
  if(!urlList.length)return false;
  try{
    const response=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({host:base.hostname,key,keyLocation:base.origin+'/indexnow-key',urlList}),signal:AbortSignal.timeout(5000)});
    return response.ok;
  }catch{return false;}
}
