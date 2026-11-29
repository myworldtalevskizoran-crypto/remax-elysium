'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {signPhotoUpload,attachPhoto} from '@/app/admin/actions';
export function PhotoUpload({id}:{id:string}){
 const [status,setStatus]=useState('');const [busy,setBusy]=useState(false);const router=useRouter();
 return <div className="admin-editor"><label>Add original photographs<input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" disabled={busy}
 onChange={async e=>{const input=e.currentTarget;const files=Array.from(input.files??[]);setBusy(true);
 try{for(const file of files){if(file.size>15728640)throw Error('A file exceeds 15 MB.');setStatus('Uploading '+file.name);
 const {path,url}=await signPhotoUpload(id);const body=new FormData();body.append('cacheControl','3600');body.append('',file);
 const response=await fetch(url,{method:'PUT',body});if(!response.ok)throw Error('Upload failed.');
 await attachPhoto(id,path);}setStatus('Photographs saved.');router.refresh();}
 catch{setStatus('Unable to attach a photograph. Use JPEG, PNG, WebP or AVIF up to 15 MB.');}finally{input.value='';setBusy(false);}}}/></label><p role="status">{status}</p></div>;
}
