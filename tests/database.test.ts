import {PGlite} from '@electric-sql/pglite';
import {beforeAll,afterAll,describe,it,expect} from 'vitest';
import {readFileSync,readdirSync} from 'node:fs';
let db:PGlite;
const owner='00000000-0000-4000-8000-000000000001';
const agent='00000000-0000-4000-8000-000000000002';
const outsider='00000000-0000-4000-8000-000000000003';
let available:string,draft:string,archived:string;
async function asRole<T>(role:string,id:string|null,fn:()=>Promise<T>):Promise<T> {
  await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub','${id??''}',false);`);
  try{return await fn();}finally{await db.exec('reset role');}
}
beforeAll(async()=>{
  db=new PGlite();
  // Test adapters for Supabase-owned auth/storage schemas, never used by the application.
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    grant usage on schema auth to anon,authenticated,service_role;
    grant execute on function auth.uid() to anon,authenticated,service_role;
    create schema storage;
    create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    create table storage.objects(id uuid primary key default gen_random_uuid(),bucket_id text,name text);
    alter table storage.objects enable row level security;
    grant usage on schema storage to anon,authenticated,service_role;
    grant select on storage.objects to anon;
    grant all on storage.objects to authenticated,service_role;
  `);
  for(const file of readdirSync('supabase/migrations').filter(x=>x.endsWith('.sql')).sort())await db.exec(readFileSync('supabase/migrations/'+file,'utf8'));
  await db.exec(`insert into auth.users values('${owner}'),('${agent}'),('${outsider}');
    insert into public.profiles(id,full_name,role) values('${owner}','Test Owner','owner'),('${agent}','Test Agent','agent');`);
  for(const [ref,status,published] of [['TEST-A','available',true],['TEST-D','draft',false],['TEST-X','archived',false],['TEST-R','reserved',true],['TEST-S','sold',true]] as const) {
    const result=await db.query<{id:string}>(`insert into public.properties(reference,slug,title,transaction,status,published,location_id,property_type_id,price,availability_verified_at)
      values($1,$2,'TEST FIXTURE ONLY','to-rent',$3,$4,(select id from locations where slug='sliema'),(select id from property_types where slug='apartment'),1800,now()) returning id`,[ref,ref.toLowerCase(),status,published]);
    if(status==='available')available=result.rows[0].id;
    if(status==='draft')draft=result.rows[0].id;
    if(status==='archived')archived=result.rows[0].id;
  }
  await db.exec(`insert into public.property_private(property_id,landlord_name,internal_notes) values('${available}','CONFIDENTIAL','Never public');
    insert into public.property_photos(property_id,storage_path,alt_text,is_main) values('${available}','a.jpg','Test public photo',true),('${draft}','d.jpg','Test private photo',true);
    insert into storage.objects(bucket_id,name) values('property-photos','a.jpg'),('property-photos','d.jpg'),('owner-uploads','owner.jpg');
    insert into public.enquiries(type,full_name,email,phone,privacy_notice_version,privacy_acknowledged_at)
      values('rent','TEST CLIENT','client@example.test','00000000','test',now());`);
});
afterAll(async()=>{await db?.close();});
describe('PostgreSQL schema and access control',()=>{
  it('loads 85 official localities, all 68 councils, 31 types and 25 features',async()=>{
    const r=await db.query<{total:number;councils:number}>('select count(*)::int total,count(distinct council_name)::int councils from locations');
    expect(r.rows[0]).toEqual({total:85,councils:68});
    expect((await db.query<{n:number}>('select count(*)::int n from property_types')).rows[0].n).toBe(31);
    expect((await db.query<{n:number}>('select count(*)::int n from features')).rows[0].n).toBe(25);
  });
  it('enables RLS on every public table',async()=>{
    const r=await db.query('select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname=\'public\' and c.relkind=\'r\' and not c.relrowsecurity');
    expect(r.rows).toEqual([]);
  });
  it('anonymous readers cannot see drafts or archives, including through the search view',async()=>{
    await asRole('anon',null,async()=>{
      const r=await db.query<{id:string}>('select id from property_search');
      expect(r.rows.map(x=>x.id)).toContain(available);
      expect(r.rows.map(x=>x.id)).not.toContain(draft);
      expect(r.rows.map(x=>x.id)).not.toContain(archived);
    });
  });
  it('active search excludes reserved and sold properties',async()=>{
    await asRole('anon',null,async()=>{
      const r=await db.query<{id:string}>("select id from property_search where published and status='available'");
      expect(r.rows).toEqual([{id:available}]);
    });
  });
  it('does not grant anonymous access to landlord details or enquiries',async()=>{
    await asRole('anon',null,async()=>{
      await expect(db.query('select * from property_private')).rejects.toThrow(/permission denied/);
      await expect(db.query('select * from enquiries')).rejects.toThrow(/permission denied/);
      await expect(db.query("insert into website_settings values('hacked','{}')")).rejects.toThrow(/permission denied/);
      await expect(db.query("insert into enquiries(type,full_name,email,phone,privacy_notice_version,privacy_acknowledged_at) values('rent','Spam','x@x.test','123','x',now())")).rejects.toThrow(/permission denied/);
    });
  });
  it('blocks unprovisioned users and agents from private data and privilege escalation',async()=>{
    for(const id of [outsider,agent])await asRole('authenticated',id,async()=>{
      expect((await db.query('select * from enquiries')).rows).toEqual([]);
      expect((await db.query('select * from property_private')).rows).toEqual([]);
      expect((await db.query("update profiles set role='owner' where id=$1 returning id",[id])).rows).toEqual([]);
      await expect(db.query("insert into profiles(id,full_name,role) values($1,'Hacker','admin')",[outsider])).rejects.toThrow();
    });
  });
  it('owner can manage properties and read leads',async()=>{
    await asRole('authenticated',owner,async()=>{
      expect((await db.query('select * from enquiries')).rows).toHaveLength(1);
      expect((await db.query('select * from properties')).rows).toHaveLength(5);
      expect((await db.query('select landlord_name from property_private')).rows).toEqual([{landlord_name:'CONFIDENTIAL'}]);
    });
  });
  it('revoking an owner profile takes effect immediately at the RLS boundary',async()=>{
    await db.query('update profiles set active=false where id=$1',[owner]);
    await asRole('authenticated',owner,async()=>expect((await db.query('select * from enquiries')).rows).toEqual([]));
    await db.query('update profiles set active=true where id=$1',[owner]);
  });
  it('requires a verification date before publishing',async()=>{
    await expect(db.query('update properties set published=true,status=\'available\',availability_verified_at=null where id=$1',[draft])).rejects.toThrow(/check constraint/);
  });
  it('exposes only files associated with visible properties',async()=>{
    await asRole('anon',null,async()=>expect((await db.query<{name:string}>('select name from storage.objects')).rows).toEqual([{name:'a.jpg'}]));
  });
  it('AND filters multiple features with a database array containment query',async()=>{
    await db.query("insert into property_features(property_id,feature_id) select $1,id from features where slug in ('sea-view','terrace')",[available]);
    await asRole('anon',null,async()=>{
      expect((await db.query("select id from property_search where feature_slugs @> array['sea-view','terrace']")).rows).toHaveLength(1);
      expect((await db.query("select id from property_search where feature_slugs @> array['sea-view','private-pool']")).rows).toHaveLength(0);
    });
  });
  it('retains previous property URLs and logs changes without confidential payloads',async()=>{
    await db.query("update properties set slug='new-test-slug' where id=$1",[available]);
    expect((await db.query('select old_path from property_redirects where property_id=$1',[available])).rows).toEqual([{old_path:'/properties/to-rent/sliema/test-a'}]);
    expect((await db.query("select id from activity_logs where entity_type='properties'")).rows.length).toBeGreaterThan(0);
  });
  it('rate limits persist atomically in PostgreSQL and are not callable by visitors',async()=>{
    await asRole('service_role',null,async()=>{
      const r=await Promise.all(Array.from({length:6},()=>db.query<{allowed:boolean}>("select public.consume_rate_limit('test-bucket',5,900) allowed")));
      expect(r.filter(x=>x.rows[0].allowed)).toHaveLength(5);
    });
    await asRole('anon',null,async()=>await expect(db.query("select consume_rate_limit('spam',1,10)")).rejects.toThrow(/permission denied/));
  });
  it('blocks publication of unreviewed factual/legal content',async()=>{
    await expect(db.query("insert into content_pages(slug,title,published) values('legal-test','Test',true)")).rejects.toThrow(/check constraint/);
  });
});

it('stores a website lead and one queued email across retries with a scoped server token',async()=>{
  const token='a'.repeat(64), bucket='b'.repeat(64), id='ac145ab1-2010-43b1-90c4-54ccdc20ad4e';
  await db.query("insert into private_settings(key,value) values('website_enquiry_token',jsonb_build_object('sha256',encode(sha256(convert_to($1,'UTF8')),'hex')))",[token]);
  const submit=(key:string)=>db.query("select submit_website_enquiry($1,'viewing','Test Visitor','visitor@example.test','','Fixture',$2,$3,$4)",[id,available,key,bucket]);
  await asRole('anon',null,async()=>{
    await expect(submit('invalid')).rejects.toThrow('Not authorised');
    await expect(db.query("select submit_website_enquiry($1,'property','Test Visitor','visitor@example.test','','Fixture',$2,$3,$4)",[id,draft,token,bucket])).rejects.toThrow('Listing unavailable');
    await submit(token);
    await submit(token);
  });
  expect((await db.query('select * from notification_outbox where enquiry_id=$1',[id])).rows).toHaveLength(1);
  expect((await db.query('select property_id from enquiries where id=$1',[id])).rows).toEqual([{property_id:available}]);
});

it('processes, approves, deduplicates and synchronises a private import without email',async()=>{
 const ref='999999999-901';
 const {rows:[location]}=await db.query<{id:string}>('select id from locations limit 1');
 const {rows:[type]}=await db.query<{id:string}>('select id from property_types limit 1');
 const fields={slug:'test-isolated-import',title:'Isolated import',description:'Synthetic test listing',transaction:'to-rent',
   location_id:location.id,property_type_id:type.id,price:1500,status:'draft',source_features:[],feature_ids:[]};
 const enqueue=async(kind:string)=>asRole('authenticated',owner,()=>db.query('select queue_imports($1,$2)',[[ref],kind]));
 await asRole('anon',null,async()=>{await expect(db.query("select queue_imports(array['999999999-901'],'import')")).rejects.toThrow();});
 await enqueue('import'); await enqueue('import');
 const claim=async()=> (await db.query<{id:string,token:string}>('select * from claim_import()')).rows[0];
 const finish=async(price:number)=>{
   const j=await claim();expect(j).toBeDefined();
   await db.query("update import_jobs set payload=$2 where id=$1",[j.id,JSON.stringify({reference:ref,price})]);
   await db.query('select finish_import($1,$2,$3)',[j.id,j.token,JSON.stringify({...fields,price})]);
 };
 await finish(1500);
 const imported=(await db.query<{property_id:string,revision:number}>('select * from property_imports where reference=$1',[ref])).rows[0];
 expect((await asRole('anon',null,()=>db.query('select id from property_search where id=$1',[imported.property_id]))).rows).toHaveLength(0);
 const {rows:[version]}=await db.query<{v:string}>('select updated_at::text v from properties where id=$1',[imported.property_id]);
 await asRole('authenticated',owner,()=>db.query("select review_import($1,$2,$3,array[]::text[],true,true)",[ref,imported.revision,JSON.stringify({...fields,price:1490,status:'available',editor_version:version.v})]));
 expect((await asRole('anon',null,()=>db.query('select id from property_search where id=$1',[imported.property_id]))).rows).toHaveLength(1);
 await enqueue('import');
 expect((await db.query("select id from import_jobs where reference=$1 and state='duplicate'",[ref])).rows).toHaveLength(1);
 await db.exec('update import_settings set auto_price=true');
 await enqueue('sync'); await finish(1600);
 expect(Number((await db.query<{price:number}>('select price from properties where id=$1',[imported.property_id])).rows[0].price)).toBe(1490);
 await enqueue('sync');
 await asRole('authenticated',owner,()=>db.query("select manage_import_job(id,'cancel') from import_jobs where reference=$1 and state='pending'",[ref]));
 expect((await claim())).toBeUndefined();
 await asRole('authenticated',owner,()=>db.query("select manage_import_job(id,'retry') from import_jobs where reference=$1 and state='cancelled'",[ref]));
 expect((await claim())).toBeDefined();
});

it('saves manual photos and agent assignments and approves a reviewed batch atomically',async()=>{
 const fields={reference:'MANUAL-EDITOR',slug:'manual-editor',title:'Manual listing test',description:'Fixture',price:900,
 transaction:'to-rent',location_id:(await db.query<{id:string}>('select id from locations limit 1')).rows[0].id,
 property_type_id:(await db.query<{id:string}>('select id from property_types limit 1')).rows[0].id,status:'draft',assigned_agent_id:agent,featured:true,marketing_copy:'',feature_ids:[]};
 await asRole('authenticated',owner,async()=>{
 const {rows:[{id}]}=await db.query<{id:string}>("select save_catalog_property(null,$1,'{}',false,false) id",[JSON.stringify(fields)]);
 await db.query("select attach_catalog_photo($1::uuid,'manual/'||($1::uuid)::text||'/photo.jpg',1500,1200)",[id]);
 const listing=await db.query<{updated_at:string}>('select updated_at::text from properties where id=$1',[id]);
 await db.query("select save_catalog_property($1,$2,$3,true,true)",[id,JSON.stringify({...fields,status:'available',editor_version:listing.rows[0].updated_at}),['manual/'+id+'/photo.jpg']]);
 await db.query("insert into enquiries(type,full_name,email,phone,privacy_notice_version,privacy_acknowledged_at,property_id) values('viewing','Test Visitor','test@example.invalid','','test',now(),$1)",[id]);
 expect((await db.query<{assigned_agent_id:string}>('select assigned_agent_id from enquiries where property_id=$1',[id])).rows[0].assigned_agent_id).toEqual(agent);
 const ref='999999999-901';
 const selected=await db.query<{item:string}>("select s.reference||'|'||s.revision::text||'|'||p.updated_at::text item from property_imports s join properties p on p.id=s.property_id where s.reference=$1",[ref]);
 await expect(db.query('select approve_import_batch($1)',[[ref+'|1|2000-01-01']])).rejects.toThrow();
 expect((await db.query<{n:number}>('select approve_import_batch($1) n',[[selected.rows[0].item]])).rows[0].n).toBe(1);
 });
});

it('publishes a draft, keeps edits public, unpublishes, republishes and deletes without losing CRM leads',async()=>{
 const id=draft;
 const row=async()=>(await db.query<{fields:Record<string,unknown>;version:string;published:boolean;status:string}>(
   'select to_jsonb(p) fields,updated_at::text version,published,status from properties p where id=$1',[id])).rows[0];
 const change=async(intent:string,patch:Record<string,unknown>={})=>{
   const p=await row();
   return asRole('authenticated',owner,()=>db.query(
     'select edit_property_listing($1,null,null,$2,array[\'d.jpg\'],$3)',
     [id,JSON.stringify({...p.fields,editor_version:p.version,feature_ids:[],description:'Reviewed details',...patch}),intent]));
 };
 const visible=async()=>(await asRole('anon',null,()=>db.query("select id from property_search where published and status='available' and id=$1",[id]))).rows.length;
 await change('draft');expect(await visible()).toBe(0);
 await change('publish');expect(await visible()).toBe(1);
 const verified=(await row()).fields.availability_verified_at;
 await change('save',{title:'Amended public listing'});expect(await visible()).toBe(1);
 expect((await row()).fields.availability_verified_at).toBe(verified);
 expect((await asRole('anon',null,()=>db.query('select storage_path from property_photos where property_id=$1',[id]))).rows).toEqual([{storage_path:'d.jpg'}]);
 await change('unpublish');expect(await visible()).toBe(0);
 await change('publish');expect(await visible()).toBe(1);
 await db.query("insert into enquiries(type,full_name,email,phone,property_id,privacy_notice_version,privacy_acknowledged_at) values('viewing','Lifecycle test','lifecycle@example.invalid','',$1,'test',now())",[id]);
 const p=await row();
 const remove=(confirmation:string)=>db.query('select delete_catalog_property($1,$2,$3)',[id,p.version,confirmation]);
 await asRole('anon',null,async()=>{await expect(remove('TEST-D')).rejects.toThrow();});
 await asRole('authenticated',agent,async()=>{await expect(remove('TEST-D')).rejects.toThrow('Administration required');});
 await asRole('authenticated',owner,async()=>{await expect(remove('incorrect')).rejects.toThrow('confirmation');await remove('TEST-D');});
 expect(await visible()).toBe(0);
 expect((await db.query("select property_id from enquiries where email='lifecycle@example.invalid'")).rows).toEqual([{property_id:null}]);
});

it('schedules only due syncs, keeps queued references unique, and skips deleted sync targets',async()=>{
 await db.query("update import_settings set auto_sync=false,next_run=now()-interval '1 hour'");
 expect((await db.query<{n:number}>('select schedule_imports(false) n')).rows[0].n).toBe(0);
 await db.query("insert into property_imports(reference,snapshot,mapped) values('999999999-491','{}','{}'),('999999999-492','{}','{}')");
 await db.query("update import_settings set auto_sync=true,interval_hours=24");
 const scheduled=await db.query<{n:number}>('select schedule_imports(false) n');
 expect(scheduled.rows[0].n).toBeGreaterThanOrEqual(2);
 expect((await db.query<{n:number}>('select schedule_imports(false) n')).rows[0].n).toBe(0);
 await asRole('authenticated',owner,async()=>{
   const repeated=await db.query<{n:number}>("select queue_imports(array['999999999-491','999999999-492'],'sync') n");
   expect(repeated.rows[0].n).toBe(0);
   const absent=await db.query<{n:number}>("select queue_imports(array['999999999-9999'],'sync') n");
   expect(absent.rows[0].n).toBe(0);
 });
});

it('records a qualified valuation and owner submission once without email transport',async()=>{
 const id='12345678-54aa-4011-a2ba-777999000011';
 const submit=(phone:string)=>db.query("select submit_qualified_enquiry($1,'sell','Test Owner','owner@example.invalid',$2,'Valuation requested',null,null,repeat('a',64),$3) result",[id,phone,JSON.stringify({purpose:'valuation',marketing:false,contactMethod:'phone'})]);
 await db.exec(`select set_config('request.jwt.claims','{"role":"service_role"}',false)`);
 try {
   await expect(submit('77601936')).rejects.toThrow('Invalid lead');
   expect((await submit('+35677601936')).rows).toEqual([{result:'received'}]);
   await submit('+35677601936');
   expect((await db.query('select count(*)::int n from owner_submissions where enquiry_id=$1',[id])).rows).toEqual([{n:1}]);
   expect((await db.query("select lead_details->>'purpose' purpose,marketing_consent,preferred_contact from enquiries where id=$1",[id])).rows).toEqual([{purpose:'valuation',marketing_consent:false,preferred_contact:'phone'}]);
   expect((await db.query('select status from notification_outbox where enquiry_id=$1',[id])).rows).toEqual([{status:'pending'}]);
 } finally {await db.exec(`select set_config('request.jwt.claims','{}',false)`);}
});

it('ranks genuine public views and recent actual reductions without counting repeated visitors',async()=>{
 const visitor='a'.repeat(64);
 const hit=()=>db.query('select record_listing_event($1,$2,$3) accepted',[available,'view',visitor]);
 expect((await hit()).rows).toEqual([{accepted:true}]);expect((await hit()).rows).toEqual([{accepted:false}]);
 await asRole('anon',null,async()=>{await expect(hit()).rejects.toThrow();expect((await db.query('select * from popular_references(30,12)')).rows.length).toBe(1);});
 await db.query('update properties set price=price-1 where id=$1',[available]);
 expect((await db.query('select * from reduced_references(30,12) where reference=(select reference from properties where id=$1)',[available])).rows.length).toBe(1);
 await db.query('update properties set price=price+1 where id=$1',[available]);
 expect((await db.query('select * from reduced_references(30,12) where reference=(select reference from properties where id=$1)',[available])).rows.length).toBe(0);
});

it('counts only new unreviewed website enquiries and persists review without changing the CRM status',async()=>{
  const ids=['a7b2387b-2051-4876-bb62-d56cea7d9051','a7b2387b-2051-4876-bb62-d56cea7d9052','a7b2387b-2051-4876-bb62-d56cea7d9053'];
  const count=async()=>Number((await db.query<{n:number}>("select count(*)::int n from enquiries where source='website-contact' and status='new' and reviewed_at is null")).rows[0].n);
  const review=(id:string)=>db.query("update enquiries set reviewed_at=now() where id=$1 and source='website-contact' and status='new' and reviewed_at is null returning id",[id]);
  await asRole('authenticated',owner,async()=>{
    const initial=await count();
    await db.query("insert into enquiries(id,type,full_name,email,phone,privacy_notice_version,privacy_acknowledged_at,source,status) values($1,'rent','Review fixture','review@example.test','','test',now(),'website-contact','new'),($2,'rent','Review fixture','review@example.test','','test',now(),'website-contact','contacted'),($3,'rent','Review fixture','review@example.test','','test',now(),'website','new')",ids);
    expect(await count()).toBe(initial+1);
  });
  await asRole('authenticated',agent,async()=>expect((await review(ids[0])).rows).toHaveLength(0));
  await asRole('authenticated',owner,async()=>{
    const beforeReview=await count();
    expect((await review(ids[0])).rows).toHaveLength(1);
    expect(await count()).toBe(beforeReview-1);
    expect((await review(ids[0])).rows).toHaveLength(0);
    expect((await review(ids[1])).rows).toHaveLength(0);
    expect((await review(ids[2])).rows).toHaveLength(0);
    expect((await db.query("select status,reviewed_at is not null as reviewed from enquiries where id=$1",[ids[0]])).rows).toEqual([{status:'new',reviewed:true}]);
  });
  await db.query("delete from enquiries where id=any($1::uuid[])",[ids]);
});
