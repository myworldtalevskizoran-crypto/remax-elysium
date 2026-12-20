'use client';
import {useEffect,useRef,type ReactNode} from 'react';
import {SlidersHorizontal,X} from 'lucide-react';

export function SearchFilterDialog({count,children}:{count:number;children:ReactNode}) {
  const panel=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const openDetailedSearch=()=>{
      if(window.location.hash==='#detailed-search'&&panel.current&&!panel.current.open){
        panel.current.showModal();
        const advanced=panel.current.querySelector<HTMLDetailsElement>('#detailed-search');
        if(advanced)advanced.open=true;
      }
    };
    openDetailedSearch();
    window.addEventListener('hashchange',openDetailedSearch);
    return ()=>window.removeEventListener('hashchange',openDetailedSearch);
  },[]);
  return <>
    <button type="button" className="catalog-filter-button" aria-haspopup="dialog" onClick={()=>panel.current?.showModal()}>
      <SlidersHorizontal size={17} aria-hidden="true"/>Filters{count>0&&<span className="catalog-filter-count">{count}</span>}
    </button>
    <dialog ref={panel} className="catalog-filter-dialog" aria-labelledby="catalog-filter-title">
      <div className="catalog-dialog-header">
        <h2 id="catalog-filter-title">Search filters</h2>
        <button type="button" className="catalog-dialog-close" aria-label="Close filters" onClick={()=>panel.current?.close()}><X size={22} aria-hidden="true"/></button>
      </div>
      {children}
    </dialog>
  </>;
}
