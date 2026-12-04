import {createHmac,timingSafeEqual} from 'node:crypto';
export const runtime='nodejs';
export const dynamic='force-dynamic';
function equal(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);}
export async function GET(request:Request){
 const token=process.env.WHATSAPP_VERIFY_TOKEN;
 if(!token)return new Response('Not configured',{status:503});
 const q=new URL(request.url).searchParams;
 const challenge=q.get('hub.challenge');
 if(q.get('hub.mode')!=='subscribe'||!equal(q.get('hub.verify_token')??'',token)||!challenge)return new Response('Forbidden',{status:403});
 return new Response(challenge,{status:200,headers:{'Content-Type':'text/plain','Cache-Control':'no-store'}});
}
export async function POST(request:Request){
 const secret=process.env.WHATSAPP_APP_SECRET;
 if(!secret)return new Response('Not configured',{status:503});
 const signature=request.headers.get('x-hub-signature-256')??'';
 if(!/^sha256=[a-f0-9]{64}$/.test(signature))return new Response('Forbidden',{status:403});
 const raw=Buffer.from(await request.arrayBuffer());
 const expected='sha256='+createHmac('sha256',secret).update(raw).digest('hex');
 if(!equal(signature,expected))return new Response('Forbidden',{status:403});
 // Do not acknowledge or log customer messages until durable, access-controlled ingestion is implemented.
 return new Response('Message ingestion not enabled',{status:503});
}
