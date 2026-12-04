import {parse} from 'node-html-parser';
import robotsParser from 'robots-parser';
import {imageSize} from 'image-size';

const host = 'remax-malta.com';
const mediaHost = 'jade.uptech.mt';
const product = 'REMAX-Elysium-Importer';
const agent = product+'/1.0 (+https://remax-elysium.com)';
const refPattern = /^\d{6,12}-\d{1,8}$/;
export type Issue = 'removed'|'restricted'|'temporary'|'invalid';
export class SourceError extends Error {
  kind:Issue;
  delay:number;
  constructor(kind:Issue, message:string, delay=0) {super(message); this.kind=kind; this.delay=delay;}
}
export function reference(input:string) {
  const value=input.trim();
  if (refPattern.test(value)) return value;
  let url:URL;
  try {url=new URL(value);} catch {throw new Error('Enter a RE/MAX Malta listing reference or HTTPS URL.');}
  const match=url.pathname.match(/^\/(?:listings\/(?:[a-z0-9-]+\/){1,8})?(\d{6,12}-\d{1,8})\/?$/i);
  if(url.protocol!=='https:' || url.hostname!==host || url.port || url.username || url.password || !match)
    throw new Error('Only public remax-malta.com listing URLs are supported.');
  return match[1];
}
export function photoURL(value:string) {
  const u=new URL(value);
  if(u.origin!=='https://'+mediaHost || u.username || u.password || u.search || u.hash ||
    !/^\/Image\/Download\/(?:width_\d+(?:,height_\d+)?\/)?RemaxMalta\/(?:Opal|Fusion)\/Listings\/(?:HiRes|LowRes)\/[\w.%-]+\.(?:jpe?g|png|webp|avif)$/i.test(u.pathname) ||
    /%2[ef]|%5c|%25/i.test(u.pathname)) throw new SourceError('invalid','Unrecognised property photograph URL. Review the original gallery.');
  return u.href;
}
function numeric(value:unknown) {
  if(value==null || value==='')return null;
  const n=Number(value);
  return Number.isFinite(n)&&n>=0?n:null;
}
export type Timings=Record<string,number>;
export function extract(html:string, ref:string,metrics:Timings={}) {
  const dom=parse(html);
  const json=dom.querySelectorAll('script[type="application/ld+json"]').flatMap(el=>{
    try {const raw=JSON.parse(el.rawText);return [raw].flat().flatMap(x=>x?.['@graph']??x);}catch{return [];}
  }).find(x=>x?.['@type']==='RealEstateListing' && x.mainEntity?.identifier?.value===ref);
  if(!json){
    if(/captcha|verify you are human|just a moment/i.test(dom.querySelector('title')?.text??''))throw new SourceError('restricted','The source requires human verification.');
    throw new SourceError('invalid','No matching public listing data. Verify the source reference or use the manual editor.');
  }
  const entity=json.mainEntity, offer=json.offers??{};
  const text=(value:unknown)=>typeof value==='string'?parse(value.replace(/<br\s*\/?>|<\/p>/gi,'\n')).text.trim():null;
  const overview=dom.querySelector('#property-overview')?.structuredText??'';
  const area=(label:string)=>numeric(overview.match(new RegExp(label+'\\s*:\\s*([\\d.]+)\\s*sqm','i'))?.[1]);
  const galleryStart=performance.now();
  let images:string[]=[];
  const gallery=dom.querySelector('.listing-action--gallery')?.getAttribute('onclick');
  if(gallery){
    const payload=gallery.match(/^\s*openFancybox\(\s*(\[.*\])\s*,/s)?.[1];
    if(!payload)throw new SourceError('invalid','The source gallery format has changed.');
    try {images=JSON.parse(payload);}catch{throw new SourceError('invalid','Unable to read the published gallery order.');}
  }else if(Array.isArray(entity.image))images=entity.image;
  const photos=[...new Set(images.map(photoURL))];
  metrics.discovery_ms=Math.round(performance.now()-galleryStart);
  const description=text(dom.querySelector('.main-description--description')?.structuredText) || text(json.description);
  const availability=String(offer.availability??'').split('/').pop();
  const status: string|null = ({SoldOut:'sold',Discontinued:'temporarily-unavailable',OutOfStock:'temporarily-unavailable',InStock:'available'} as Record<string,string>)[availability??'']??null;
  const amenities:string[]=(entity.amenityFeature??[]).filter((x:{value:unknown})=>x.value===true).map((x:{name:string})=>text(x.name)).filter(Boolean);
  const listingPath=String(json.url??'');
  const transaction=listingPath.includes('/for-rent/')?'to-rent':listingPath.includes('/for-sale/')?'for-sale':null;
  const furnish=amenities.find(x=>/^(fully furnished|partly furnished|unfurnished|furnished)$/i.test(x))?.toLowerCase();
  return {reference:ref,title:text(json.name),description,location:text(entity.address?.addressLocality),region:text(entity.address?.addressRegion),
    property_type:text(entity.disambiguatingDescription),transaction,price:numeric(offer.price),currency:text(offer.priceCurrency),
    bedrooms:numeric(entity.numberOfBedrooms),bathrooms:numeric(entity.numberOfBathroomsTotal),
    internal_area:area('Internal Area'),external_area:area('External Area'),total_area:area('Plot Size/Total Area')??(entity.floorSize?.unitCode==='MTK'?numeric(entity.floorSize.value):null),
    features:amenities,furnishing:furnish==='fully furnished'?'furnished':furnish?.replaceAll(' ','-')??null,
    status,availability_note:dom.structuredText.match(/Chance of availability\s+(High|Medium|Low)/i)?.[0]??null,
    source_url:'https://'+host+'/'+ref,photos};
}
export type Snapshot=ReturnType<typeof extract>;
const cache=new Map<string,{time:number;rules:ReturnType<typeof robotsParser>}>();
async function bytes(response:Response,limit:number){
  if(!response.body || Number(response.headers.get('content-length'))>limit) throw new SourceError('invalid','The source file exceeds the permitted size.');
  const reader=response.body.getReader();const chunks:Uint8Array[]=[];let size=0;
  for(;;){const {value,done}=await reader.read();if(done)break;size+=value.length;
    if(size>limit){await reader.cancel();throw new SourceError('invalid','The source file exceeds the permitted size.');}chunks.push(value);}
  const out=new Uint8Array(size);let pos=0;for(const part of chunks){out.set(part,pos);pos+=part.length;}return out;
}
async function request(url:string){
  try{return await fetch(url,{headers:{'User-Agent':agent},redirect:'manual',signal:AbortSignal.timeout(15000)});}
  catch{throw new SourceError('temporary','Source connection timed out or failed.');}
}
function check(r:Response){
  const status=r.status;
  if(status===401||status===403||r.headers.get('cf-mitigated')==='challenge')throw new SourceError('restricted','Source access restricted. Check the source manually or obtain an authorised export.');
  if(status===404||status===410)throw new SourceError('removed','The source returned HTTP '+status+'. Review the listing before changing availability.');
  if(!r.ok){const retry=r.headers.get('retry-after');const seconds=retry?(Number(retry)||Math.ceil((Date.parse(retry)-Date.now())/1000)):0;
    throw new SourceError('temporary','Source returned HTTP '+status+'. Retry later.',Number.isFinite(seconds)?Math.max(0,seconds):0);}
}
async function allowed(url:string){
  const robotsUrl=new URL('/robots.txt',url).href;
  let item=cache.get(robotsUrl);
  if(!item||Date.now()-item.time>300000){
    const res=await request(robotsUrl);
    if(res.status!==404)check(res);
    const raw=res.status===404?'':new TextDecoder().decode(await bytes(res,512000));
    item={time:Date.now(),rules:robotsParser(robotsUrl,raw)};cache.set(robotsUrl,item);
  }
  if(item.rules.isAllowed(url,product)===false)throw new SourceError('restricted','Robots rules disallow this resource.');
  const delay=item.rules.getCrawlDelay(product);
  if(delay && delay>2)throw new SourceError('restricted','Source crawl delay exceeds the configured pace. Request an authorised export.');
  return Math.max(350,(delay||0)*1000);
}
const nextStart=new Map<string,number>();
async function pacedRequest(url:string){
  const spacing=await allowed(url);
  const origin=new URL(url).origin;
  const at=Math.max(Date.now(),nextStart.get(origin)||0);
  nextStart.set(origin,at+spacing);
  if(at>Date.now())await new Promise(resolve=>setTimeout(resolve,at-Date.now()));
  return request(url);
}
export async function retrieve(ref:string,metrics:Timings={}){
  const start=performance.now();
  let url='https://'+host+'/'+reference(ref);
  for(let i=0;i<4;i++){
    const res=await pacedRequest(url);
    if([301,302,303,307,308].includes(res.status)){
      const next=new URL(res.headers.get('location')??'',url);
      if(reference(next.href)!==ref)throw new SourceError('restricted','Source redirect is outside the approved listing.');
      url=next.href;continue;
    }
    check(res);const html=new TextDecoder().decode(await bytes(res,3500000));
    const parsedAt=performance.now();metrics.page_ms=Math.round(parsedAt-start);
    const snap=extract(html,ref,metrics);metrics.extract_ms=Math.round(performance.now()-parsedAt);return snap;
  }
  throw new SourceError('temporary','Too many source redirects.');
}
export function inspectImage(data:Uint8Array){
  if(data.length>15728640)throw new SourceError('invalid','Image is over 15 MB.');
  const {type,width,height}=imageSize(data);
  if(!type||!['jpg','png','webp','avif'].includes(type)||!width||!height||width*height>80000000)
    throw new SourceError('invalid','Unsupported image format or dimensions.');
  return {type,width,height,mime:'image/'+(type==='jpg'?'jpeg':type)};
}
export async function retrievePhoto(value:string,metrics:Timings={}){
  const start=performance.now();const url=photoURL(value);const r=await pacedRequest(url);check(r);
  if(!r.headers.get('content-type')?.startsWith('image/'))throw new SourceError('restricted','Photograph endpoint did not return an image.');
  const data=await bytes(r,15728640);
  const received=performance.now();metrics.download_ms=Math.round(received-start);
  const image=inspectImage(data);metrics.inspect_ms=Math.round(performance.now()-received);return {data,...image};
}
