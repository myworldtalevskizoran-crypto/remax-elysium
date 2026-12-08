'use client';
import {useEffect} from 'react';
import {referral} from '@/lib/referral';
export function readReferral(){
  const current=referral(window.location.search,document.referrer);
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
