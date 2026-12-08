'use client';
import {useEffect} from 'react';
export function ListingEvents({id}:{id:string}){
  useEffect(()=>{
    const send=(kind:string)=>{void fetch('/api/listing-event',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,kind}),keepalive:true}).catch(()=>{});};
    let viewed=false;
    const enter=()=>{if(!viewed&&document.visibilityState==='visible'){viewed=true;send('view');}};
    const click=(event:MouseEvent)=>{const anchor=event.target instanceof Element?event.target.closest('a'):null;
      if(!anchor||!anchor.closest('main,.floating-whatsapp'))return;
      if(anchor.protocol==='tel:')send('phone');else if(anchor.hostname==='wa.me'&&/^\/\d+$/.test(anchor.pathname))send('whatsapp');};
    enter();document.addEventListener('visibilitychange',enter);document.addEventListener('click',click);
    return ()=>{document.removeEventListener('visibilitychange',enter);document.removeEventListener('click',click);};
  },[id]);
  return null;
}
