'use client';
import {useState} from 'react';
import {ChevronDown,Search} from 'lucide-react';
type Option={name:string;slug:string;aliases?:string[]};
export function MultiSelect({name,label,options,selected=[]}:{name:string;label:string;options:Option[];selected?:string[]}) {
  const [chosen,setChosen]=useState(selected);
  const [term,setTerm]=useState('');
  const normalise=(v:string)=>v.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replaceAll('ħ','h').toLowerCase();
  const filtered=options.filter(x=>normalise([x.name,...(x.aliases??[])].join(' ')).includes(normalise(term)));
  return <details className="multi-select">
    <summary><span>{chosen.length?`${chosen.length} selected`:label}</span><ChevronDown size={16} aria-hidden="true"/></summary>
    <div className="multi-options">
      <label className="option-search"><Search size={16} aria-hidden="true"/><input type="search" placeholder={`Search ${label.toLowerCase()}`} aria-label={`Search ${label.toLowerCase()}`} value={term} onChange={e=>setTerm(e.target.value)}/></label>
      <div className="option-list">{options.map(x=><label key={x.slug} hidden={!filtered.includes(x)}><input type="checkbox" name={name} value={x.slug} checked={chosen.includes(x.slug)} onChange={e=>setChosen(e.target.checked?[...chosen,x.slug]:chosen.filter(v=>v!==x.slug))}/><span>{x.name}</span></label>)}</div>
      {filtered.length===0&&<p className="small">No matching locations or types.</p>}
    </div>
  </details>;
}
