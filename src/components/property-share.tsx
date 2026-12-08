'use client';
import {useState} from 'react';
export function PropertyShare({title,url}:{title:string;url:string}){
  const [message,setMessage]=useState('');
  async function share(){
    try{
      if(navigator.share){await navigator.share({title,url});return;}
      await navigator.clipboard.writeText(url);
      setMessage('Link copied');
    }catch(error){if(!(error instanceof DOMException&&error.name==='AbortError'))setMessage(url);}
  }
  return <details><summary>Share property</summary><div className="contact-actions">
    <a className="text-link" href={'https://wa.me/?text='+encodeURIComponent(title+' '+url)} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
    <a className="text-link" href={'https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url)} target="_blank" rel="noopener noreferrer">Share on Facebook</a>
    <button type="button" className="text-link" onClick={share}>Share link</button>
    <button type="button" className="text-link" onClick={()=>navigator.clipboard?.writeText(url).then(()=>setMessage('Link copied')).catch(()=>setMessage(url))??setMessage(url)}>Copy link</button>
    <span role="status">{message}</span></div></details>;
}
