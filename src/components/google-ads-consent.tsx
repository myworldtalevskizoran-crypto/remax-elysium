'use client';
import {useEffect,useState} from 'react';
import Script from 'next/script';

const ID='AW-18577454681';
const KEY='elysium-ad-consent-v1';
export default function GoogleAdsConsent(){
  const [choice,setChoice]=useState<string|null>(null);
  const [ready,setReady]=useState(false);
  const [open,setOpen]=useState(false);
  useEffect(()=>{try{setChoice(localStorage.getItem(KEY));}catch{}setReady(true);},[]);
  function choose(value:string){
    try{localStorage.setItem(KEY,value);}catch{}
    setChoice(value);setOpen(false);
    if(value==='denied' && choice==='granted') window.location.reload();
  }
  if(!ready)return null;
  return <>
    {choice==='granted' && <>
      <Script id="google-ads-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{ad_storage:'granted',ad_user_data:'granted',ad_personalization:'denied',analytics_storage:'denied'});gtag('js',new Date());gtag('config','${ID}');if(window.location.pathname==='/'){gtag('event','conversion',{'send_to':'AW-18577454681/QpB_CPjq18kdENnstZpF'});}`}</Script>
      <Script src={'https://www.googletagmanager.com/gtag/js?id='+ID} strategy="afterInteractive"/>
    </>}
    {(!choice||open)?<aside aria-label="Advertising privacy preferences" style={{position:'fixed',bottom:8,left:8,right:8,maxWidth:380,zIndex:10000,background:'#fff',color:'#172033',padding:10,fontSize:13,border:'1px solid #ccc',borderRadius:8,boxShadow:'0 4px 20px #0002'}}>
      <strong>Advertising cookies</strong><p style={{margin:'4px 0'}}>With your permission, we use Google Ads cookies to measure advertising performance. You can decline or change your choice at any time.</p>
      <div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button type="button" onClick={()=>choose('denied')} style={{padding:10,border:'1px solid #172033',borderRadius:4}}>Decline</button><button type="button" onClick={()=>choose('granted')} style={{padding:10,background:'#172033',color:'#fff',borderRadius:4}}>Accept</button></div>
    </aside>:<button type="button" onClick={()=>setOpen(true)} style={{position:'fixed',bottom:4,left:8,zIndex:50,fontSize:11,background:'#fff',color:'#172033',padding:4,borderRadius:4}}>Cookie settings</button>}
  </>;
}
