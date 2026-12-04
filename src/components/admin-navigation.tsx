'use client';
import Link from 'next/link';
import {useState} from 'react';
import {usePathname} from 'next/navigation';
import {importerSections} from '@/lib/importer/navigation';
export function AdminNavigation({children}:{children:React.ReactNode}) {
  const path=usePathname();
  const [open,setOpen]=useState(false);
  if(path==='/admin/login')return children;
  const links=[['/admin','Dashboard'],['/admin/properties','Property management'],['/admin/enquiries','Contact enquiries'],['/admin/analytics','Analytics'],['/admin/homepage','Homepage management'],['/admin/settings','Website settings'],['/admin/password','Change password']];
  return <div className="admin-shell"><aside className="admin-nav"><button className="admin-menu-toggle" type="button" aria-expanded={open} aria-controls="admin-menu" onClick={()=>setOpen(!open)}>Administration menu <span aria-hidden="true">{open?'−':'+'}</span></button>
    <nav id="admin-menu" data-open={open} aria-label="Administration">
    {links.map(([url,label])=><Link onClick={()=>setOpen(false)} key={url} aria-current={path===url?'page':undefined} href={url}>{label}</Link>)}
    <h2>Property Importer</h2>{Object.entries(importerSections).map(([id,label])=><Link onClick={()=>setOpen(false)} key={id} href={'/admin/importer/'+id} aria-current={path.endsWith('/'+id)?'page':undefined}>{label}</Link>)}
  </nav></aside><div className="admin-content">{children}</div></div>;
}
