'use client';
import {useState} from 'react';
export type ReviewPhoto={path:string;url:string|null;alt:string;selected:boolean};
export function PhotoOrder({photos}:{photos:ReviewPhoto[]}) {
  const [items,setItems]=useState(photos);
  function move(i:number,to:number){const arr=[...items];const [item]=arr.splice(i,1);arr.splice(to,0,item);setItems(arr);}
  return <fieldset><legend>Original photographs</legend><p>Selected photographs appear in this order. The first selected photograph is featured.</p>
    <div className="photo-order">{items.map((p,i)=><article key={p.path}>
      {p.url&&<img src={p.url} alt={p.alt} loading="lazy"/>}
      <label><input type="checkbox" name="photos" value={p.path} checked={p.selected} onChange={()=>setItems(items.map((x,j)=>j===i?{...x,selected:!x.selected}:x))}/>Include photo {i+1}</label>
      <div><button type="button" disabled={i===0} onClick={()=>move(i,i-1)} aria-label={'Move photo '+(i+1)+' earlier'}>↑</button>
      <button type="button" disabled={i===items.length-1} onClick={()=>move(i,i+1)} aria-label={'Move photo '+(i+1)+' later'}>↓</button>
      <button type="button" disabled={i===0&&p.selected} onClick={()=>setItems([{...p,selected:true},...items.filter((_,j)=>j!==i)])}>Feature</button></div>
    </article>)}</div></fieldset>;
}
