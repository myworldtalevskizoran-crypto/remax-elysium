'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Search} from 'lucide-react';
import {propertyTypes,locations} from '@/lib/taxonomy';
import {MultiSelect} from './multi-select';

const modes=['Rent','Buy','Commercial','Sell'] as const;
export function HomeSearch(){
  const [mode,setMode]=useState<typeof modes[number]>('Rent');
  const [reference,setReference]=useState(false);
  const selling=mode==='Sell';
  return <div className="home-search" id="home-search">
    <div className="home-tabs" role="group" aria-label="Property search mode">{modes.map(item=><button key={item} type="button" aria-pressed={mode===item} onClick={()=>{setMode(item);setReference(false);}}>{item}</button>)}</div>
    {reference?<form method="get" action="/properties" className="home-fields reference-search"><label>RE/MAX reference<input name="reference" required maxLength={80} placeholder="e.g. 240011172-1560"/></label><button className="button primary"><Search size={17}/>Find property</button></form>:
    <form key={mode} className="home-fields" action={selling?'/contact':'/properties'} method="get">
      {selling?<input type="hidden" name="intent" value="valuation"/>:mode==='Commercial'?<><input type="hidden" name="collection" value="commercial"/><label>Transaction<select name="transaction"><option value="for-sale">For sale</option><option value="to-rent">For rent</option></select></label></>:<input type="hidden" name="transaction" value={mode==='Buy'?'for-sale':'to-rent'}/>}
      <div><span className="field-label">Property type</span><MultiSelect name="type" label="All types" options={propertyTypes.filter(x=>mode!=='Commercial'||x.commercial)}/></div>
      <div><span className="field-label">Location</span><MultiSelect name="location" label="All locations" options={locations}/></div>
      {!selling&&<><label>Min. price (€)<input name="minPrice" type="number" min="0" placeholder="No minimum"/></label><label>Max. price (€)<input name="maxPrice" type="number" min="0" placeholder="No maximum"/></label></>}
      <button className="button primary">{!selling&&<Search size={17}/>} {selling?'Request a valuation':'Search'}</button>
    </form>}
    <div className="search-shortcuts"><Link href="/properties#detailed-search">Detailed search</Link><Link href="/properties/map">Search on map</Link><button type="button" aria-pressed={reference} onClick={()=>setReference(!reference)}>{reference?'Back to filters':'Search by reference'}</button></div>
  </div>;
}
