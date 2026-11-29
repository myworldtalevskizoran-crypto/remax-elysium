'use server';
import {requireAdmin} from '@/lib/auth';
import {revalidatePath} from 'next/cache';
import {redirect} from 'next/navigation';
import {z} from 'zod';
const schema=z.object({reference:z.string().trim().min(1).max(80),slug:z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),title:z.string().trim().min(5).max(200),description:z.string().max(30000),transaction:z.enum(['for-sale','to-rent']),location_id:z.string().uuid(),property_type_id:z.string().uuid(),price:z.coerce.number().finite().positive().max(999999999999),status:z.enum(['draft','available','reserved','under-offer','sold','rented','temporarily-unavailable','archived'])});
export async function saveProperty(form:FormData){
 const {db,user}=await requireAdmin();
 const id=z.string().uuid().safeParse(form.get('id'));
 const parsed=schema.safeParse(Object.fromEntries(form));
 const back=id.success?`/admin/properties/${id.data}`:'/admin/properties/new';
 if(!parsed.success)redirect(back+'?error=validation');
 const published=form.get('published')==='on';
 if(published&&(['draft','archived'].includes(parsed.data.status)||form.get('verified')!=='on'))redirect(back+'?error=verification');
 const row={...parsed.data,published,availability_verified_at:form.get('verified')==='on'?new Date().toISOString():null};
 const result=id.success?await db.from('properties').update(row).eq('id',id.data).select('id').single():await db.from('properties').insert({...row,created_by:user.id}).select('id').single();
 if(result.error||!result.data)redirect(back+'?error=save');
 revalidatePath('/');revalidatePath('/properties');revalidatePath('/admin');
 redirect('/admin/properties/'+result.data.id+'?saved=1');
}
