'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {importerSections} from '@/lib/importer/navigation';
export function AdminNavigation({children}:{children:React.ReactNode}) {
  const path=usePathname();
  if(path==='/admin/login')return children;
  const links=[['/admin','Dashboard'],['/admin/properties','Property management'],['/admin/enquiries','Contact enquiries'],['/admin/settings','Website settings'],['/admin/password','Change password']];
  return <div className="admin-shell"><aside className="admin-nav"><nav aria-label="Administration">
    {links.map(([url,label])=><Link key={url} aria-current={path===url?'page':undefined} href={url}>{label}</Link>)}
    <h2>Property Importer</h2>{Object.entries(importerSections).map(([id,label])=><Link key={id} href={'/admin/importer/'+id} aria-current={path.endsWith('/'+id)?'page':undefined}>{label}</Link>)}
  </nav></aside><div className="admin-content">{children}</div></div>;
}
