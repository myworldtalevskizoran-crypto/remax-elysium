'use client';
import {Heart} from 'lucide-react';
import Link from 'next/link';
import {useEffect,useState,useSyncExternalStore} from 'react';
type Group='saved'|'recent';
const key=(group:Group)=>'elysium:properties:'+group;
const subscribe=(fn:()=>void)=>{window.addEventListener('storage',fn);window.addEventListener('elysium-properties',fn);return ()=>{window.removeEventListener('storage',fn);window.removeEventListener('elysium-properties',fn);};};
function snapshot(group:Group){try{return window.localStorage.getItem(key(group))||'[]';}catch{return '[]';}}
function decode(value:string):string[]{try{const items=JSON.parse(value);return Array.isArray(items)?items.filter(v=>typeof v==='string'&&v.length<=80).slice(0,100):[];}catch{return [];}}
function update(group:Group,reference:string,toggle=false){
  const before=decode(snapshot(group));
  const list=before.filter(v=>v!==reference);
  if(!toggle||!before.includes(reference))list.unshift(reference);
  try{localStorage.setItem(key(group),JSON.stringify(list.slice(0,100)));window.dispatchEvent(new Event('elysium-properties'));return true;}catch{return false;}
}
function useItems(group:Group){return decode(useSyncExternalStore(subscribe,()=>snapshot(group),()=>'[]'));}
export function SaveProperty({reference}:{reference:string}){
  const saved=useItems('saved').includes(reference);
  const [error,setError]=useState(false);
  return <><button className="save-control" aria-pressed={saved} aria-label={(saved?'Remove saved property ':'Save property ')+reference} onClick={()=>setError(!update('saved',reference,true))}><Heart size={18} fill={saved?'currentColor':'none'}/> {saved?'Saved':'Save'}</button>{error&&<small role="status">Browser storage is unavailable.</small>}</>;
}
export function RecordVisit({reference}:{reference:string}){useEffect(()=>{update('recent',reference);},[reference]);return null;}
export function SavedList({group}:{group:Group}){
  const items=useItems(group);
  return items.length?<ul className="saved-list">{items.map(ref=><li key={ref}><Link className="text-link" href={'/properties?reference='+encodeURIComponent(ref)}>View property {ref}</Link>{group==='saved'&&<SaveProperty reference={ref}/>}</li>)}</ul>:<p>{group==='saved'?'Use the heart on a property to save it here.':'Properties you visit will appear here.'}</p>;
}
