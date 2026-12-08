'use client';
import {useEffect} from 'react';
import {referral} from '@/lib/referral';
// The document referrer remains the original external page across client-side navigation.
let entry:ReturnType<typeof referral>|undefined;
export function readReferral(){
  if(entry===undefined)entry=referral(window.location.search,document.referrer);
  const current=entry;
  try{
    if(current){
      sessionStorage.setItem('elysium-source',current.source);
      sessionStorage.setItem('elysium-channel',current.channel);
    }
    return current??{source:sessionStorage.getItem('elysium-source')??'',channel:sessionStorage.getItem('elysium-channel')??''};
  }catch{return current??{source:'',channel:''};}
}
export function ReferralSource(){
  useEffect(()=>{readReferral();},[]);
  return null;
}
