'use client';
import {useEffect} from 'react';
import {useRouter} from 'next/navigation';
export function ImportProgress(){
  const router=useRouter();
  useEffect(()=>{const timer=setInterval(()=>{if(!document.hidden)router.refresh();},8000);return ()=>clearInterval(timer);},[router]);
  return <p role="status">Processing in the background. You can leave this page.</p>;
}
