-- Staging snapshots are private. The existing properties table remains the publication catalogue.
create table public.import_settings (
 id boolean primary key default true check(id), default_agent uuid references public.profiles(id) on delete set null,
 default_review text not null default 'pending' check(default_review in ('pending','draft')),
 auto_sync boolean not null default false, interval_hours int not null default 24 check(interval_hours between 6 and 720),
 auto_price boolean not null default false, auto_status boolean not null default false, auto_photos boolean not null default false,
 protect_edits boolean not null default true, unpublish_unavailable boolean not null default false,
 batch_size int not null default 3 check(batch_size between 1 and 6),
 next_run timestamptz not null default now()
);
insert into public.import_settings(id) values(true);
create table public.property_imports (
 source text not null default 'remax-malta' check(source='remax-malta'),
 reference text primary key check(reference ~ '^[0-9]{6,12}-[0-9]{1,8}$'),
 property_id uuid unique references public.properties(id) on delete set null,
 snapshot jsonb not null, mapped jsonb not null, media jsonb not null default '[]',
 applied jsonb not null default '{}', review text not null default 'pending' check(review in ('pending','draft','approved')),
 imported_at timestamptz not null default now(), synced_at timestamptz not null default now(),
 revision bigint not null default 1, source_state text not null default 'present',
 unique(source,reference)
);
create table public.import_jobs (
 id uuid primary key default gen_random_uuid(), reference text not null check(reference ~ '^[0-9]{6,12}-[0-9]{1,8}$'),
 kind text not null check(kind in ('import','sync')), state text not null default 'pending' check(state in ('pending','running','done','duplicate','failed','cancelled')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(), due timestamptz not null default now(),
 token uuid, lease_until timestamptz, attempts int not null default 0, error_kind text, detail text,
 payload jsonb, media jsonb not null default '[]', changes jsonb not null default '{}',
 actor uuid references public.profiles(id) on delete set null
);
create unique index import_active_reference on public.import_jobs(reference) where state in ('running','pending');
create index import_due on public.import_jobs(due,created_at) where state in ('pending','running');
create index import_history on public.import_jobs(reference,created_at desc);
create index imports_review on public.property_imports(review,synced_at);
alter table public.properties add column marketing_copy text not null default '', add column source_attribution text, add column source_features text[] not null default '{}';
alter table public.property_photos add column source_url text;
create function public.import_agents() returns table(id uuid, full_name text)
language sql stable security definer set search_path='' as $$
 select p.id,p.full_name from public.profiles p where p.active and private.is_admin() order by p.full_name
$$;
create function public.listing_agent(listing uuid) returns text language sql stable security definer set search_path='' as $$
 select s.full_name from public.properties p join public.profiles s on p.assigned_agent_id=s.id
 where p.id=listing and p.published and s.active
$$;
create function private.route_property_enquiry() returns trigger language plpgsql set search_path='' as $$
begin
 if new.property_id is not null and new.assigned_agent_id is null then
 select p.assigned_agent_id into new.assigned_agent_id from public.properties p join public.profiles a on a.id=p.assigned_agent_id and a.active where p.id=new.property_id;
 end if; return new;
end $$;
create trigger route_property_enquiry before insert on public.enquiries for each row execute function private.route_property_enquiry();
do $$ declare t text; begin
 foreach t in array array['property_imports','import_jobs','import_settings'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public, anon, authenticated',t);
 execute format('grant select on public.%I to authenticated',t);
 execute format('grant all on public.%I to service_role',t);
 execute format('create policy importer_staff on public.%I for select to authenticated using ((select private.is_admin()))',t);
 end loop;
end $$;
grant update(default_agent,default_review,auto_sync,interval_hours,auto_price,auto_status,auto_photos,protect_edits,unpublish_unavailable,batch_size) on public.import_settings to authenticated;
create policy settings_admin_update on public.import_settings for update to authenticated using(private.is_admin()) with check(private.is_admin());

create function public.queue_imports(refs text[],operation text) returns int language plpgsql security definer set search_path='' as $$
declare ref text; n int:=0;
begin
 if not private.is_admin() then raise exception 'Administration required'; end if;
 if operation not in ('import','sync') or cardinality(refs)>2000 then raise exception 'Invalid batch'; end if;
 for ref in select distinct unnest(refs) loop
   if ref !~ '^[0-9]{6,12}-[0-9]{1,8}$' then raise exception 'Invalid reference'; end if;
   insert into public.import_jobs(reference,kind,actor,state,detail)
   select ref,operation,auth.uid(),case when duplicate then 'duplicate' else 'pending' end,
      case when duplicate then 'Reference already exists. Open or compare the existing listing.' end
   from (select operation='import' and (exists(select 1 from public.properties where reference=ref)
      or exists(select 1 from public.property_imports where reference=ref)) duplicate) d
   on conflict do nothing;
   if found then n:=n+1; end if;
 end loop;
 return n;
end $$;
create function public.manage_import_job(job uuid,action text) returns void language plpgsql security definer set search_path='' as $$
begin
 if not private.is_admin() then raise exception 'Administration required'; end if;
 if action='cancel' then update public.import_jobs set state='cancelled',updated_at=now() where id=job and state='pending';
 elsif action='retry' then insert into public.import_jobs(reference,kind,actor,payload,media)
 select reference,kind,auth.uid(),payload,media from public.import_jobs where id=job and state in ('failed','cancelled') on conflict do nothing;
 else raise exception 'Invalid action'; end if;
end $$;
create function public.claim_import() returns setof public.import_jobs language plpgsql security invoker set search_path='' as $$
declare picked uuid;
begin
 perform pg_advisory_xact_lock(763018511);
 if exists(select 1 from public.import_jobs where state='running' and lease_until>now()) then return; end if;
 select id into picked from public.import_jobs where (state='pending' and due<=now()) or
 (state='running' and lease_until<=now()) order by due,created_at limit 1 for update skip locked;
 return query update public.import_jobs set state='running',token=gen_random_uuid(),lease_until=now()+interval '3 minutes',updated_at=now() where id=picked returning *;
end $$;
create function public.schedule_imports(manual boolean default false) returns integer language plpgsql security definer set search_path='' as $$
declare cfg public.import_settings; n integer;
begin
 if manual and not private.is_admin() then raise exception 'Administration required'; end if;
 if not manual and current_user <> 'postgres' and not private.is_admin() then raise exception 'Administration required'; end if;
 select * into cfg from public.import_settings for update;
 if not manual and (not cfg.auto_sync or cfg.next_run>now()) then return 0; end if;
 insert into public.import_jobs(reference,kind) select reference,'sync' from public.property_imports on conflict do nothing;
 get diagnostics n=row_count;
 update public.import_settings set next_run=now()+make_interval(hours=>cfg.interval_hours);
 return n;
end $$;
-- Manual execution and the scheduler use separate grants.
revoke all on function public.schedule_imports(boolean) from public,anon,authenticated;
grant execute on function public.schedule_imports(boolean) to service_role;
create function public.admin_sync_all() returns int language plpgsql security definer set search_path='' as $$
begin if not private.is_admin() then raise exception 'Administration required'; end if;
 return public.schedule_imports(true); end $$;

create function private.replace_import_media(pid uuid, pics jsonb, title_text text) returns void language plpgsql set search_path='' as $$
begin
 delete from public.property_photos where property_id=pid;
 insert into public.property_photos(property_id,storage_path,alt_text,sort_order,is_main,width,height,source_url)
 select pid,p->>'path',coalesce(nullif(p->>'alt',''),title_text || ' – photograph ' || ord),ord-1,ord=1,
 (p->>'width')::int,(p->>'height')::int,p->>'url' from jsonb_array_elements(pics) with ordinality as item(p,ord);
end $$;
create function private.write_import(ref text, fields jsonb, pics jsonb, make_public boolean, confirmed boolean) returns uuid
language plpgsql set search_path='' as $$
declare src public.property_imports; rowdata public.properties; pid uuid; feature uuid;
begin
 select * into strict src from public.property_imports where reference=ref for update;
 select * into rowdata from jsonb_populate_record(null::public.properties,fields);
 if rowdata.assigned_agent_id is not null and not exists(select 1 from public.profiles where id=rowdata.assigned_agent_id and active)
 then raise exception 'Assigned agent is inactive'; end if;
 if make_public and (not confirmed or rowdata.status <> 'available' or length(trim(coalesce(rowdata.description,'')))=0) then raise exception 'Confirm availability and complete the description before publication'; end if;
 if coalesce(rowdata.price,0)<=0 or rowdata.location_id is null or rowdata.property_type_id is null or rowdata.transaction is null then raise exception 'Complete the missing required details'; end if;
 pid=coalesce(src.property_id,gen_random_uuid());
 insert into public.properties(id,reference,slug,title,description,price,transaction,location_id,property_type_id,bedrooms,bathrooms,internal_area,external_area,total_area,furnishing,
  status,published,availability_verified_at,published_at,assigned_agent_id,featured,marketing_copy,source_attribution,source_features)
 values(pid,ref,rowdata.slug,rowdata.title,coalesce(rowdata.description,''),rowdata.price,rowdata.transaction,rowdata.location_id,rowdata.property_type_id,rowdata.bedrooms,rowdata.bathrooms,rowdata.internal_area,rowdata.external_area,rowdata.total_area,rowdata.furnishing,
 coalesce(rowdata.status,'draft'),make_public,case when confirmed then now() end,case when make_public then now() end,rowdata.assigned_agent_id,coalesce(rowdata.featured,false),coalesce(rowdata.marketing_copy,''),'RE/MAX Malta',coalesce(rowdata.source_features,'{}'))
 on conflict(id) do update set title=excluded.title,description=excluded.description,price=excluded.price,transaction=excluded.transaction,location_id=excluded.location_id,property_type_id=excluded.property_type_id,bedrooms=excluded.bedrooms,bathrooms=excluded.bathrooms,internal_area=excluded.internal_area,external_area=excluded.external_area,total_area=excluded.total_area,furnishing=excluded.furnishing,status=excluded.status,published=excluded.published,availability_verified_at=coalesce(excluded.availability_verified_at,public.properties.availability_verified_at),published_at=coalesce(public.properties.published_at,excluded.published_at),assigned_agent_id=excluded.assigned_agent_id,featured=excluded.featured,marketing_copy=excluded.marketing_copy,source_features=excluded.source_features;
 perform private.replace_import_media(pid,pics,rowdata.title);
 delete from public.property_features where property_id=pid;
 for feature in select value::uuid from jsonb_array_elements_text(coalesce(fields->'feature_ids','[]')) loop
 insert into public.property_features values(pid,feature) on conflict do nothing; end loop;
 update public.property_imports set property_id=pid, applied=fields||jsonb_build_object('media',pics),review=case when make_public then 'approved' else 'draft' end,revision=revision+1 where reference=ref;
 return pid;
end $$;
create function public.review_import(ref text,expected bigint,fields jsonb,paths text[],make_public boolean,confirmed boolean)
returns uuid language plpgsql security definer set search_path='' as $$
declare src public.property_imports; pics jsonb; live public.properties;
begin
 if not private.is_admin() then raise exception 'Administration required'; end if;
 select * into strict src from public.property_imports where reference=ref for update;
 if src.revision<>expected then raise exception 'Listing changed. Refresh the review.'; end if;
 if src.source_state <> 'present' and make_public then raise exception 'Resolve source status before publication'; end if;
 if src.property_id is not null then
 select * into live from public.properties where id=src.property_id for update;
 if fields->>'editor_version' is distinct from live.updated_at::text and (fields->>'editor_version')::timestamptz is distinct from live.updated_at then raise exception 'The property was edited. Reload before approving.'; end if;
 end if;
 select coalesce(jsonb_agg(img order by ord),'[]') into pics from unnest(paths) with ordinality sel(path,ord)
 join lateral (select im as img from jsonb_array_elements(src.media||coalesce((select jsonb_agg(jsonb_build_object('path',storage_path,'alt',alt_text,'url',source_url,'width',width,'height',height)) from public.property_photos where property_id=src.property_id),'[]'::jsonb)) im where im->>'path'=sel.path limit 1) assets on true;
 if jsonb_array_length(pics)<>cardinality(paths) then raise exception 'Invalid media selection'; end if;
 return private.write_import(ref,fields,pics,make_public,confirmed);
end $$;
create function public.finish_import(job uuid,worker uuid,fields jsonb) returns void language plpgsql security invoker set search_path='' as $$
declare j public.import_jobs; src public.property_imports; cfg public.import_settings; live public.properties; delta jsonb; current_paths text[]; old_paths text[];
begin
 select * into strict j from public.import_jobs where id=job and token=worker and state='running' and lease_until>now() for update;
 select * into src from public.property_imports where reference=j.reference for update;
 select * into cfg from public.import_settings;
 if src.reference is null and exists(select 1 from public.properties where reference=j.reference) then
 update public.import_jobs set state='duplicate',detail='Existing manual listing. Review and link it before synchronisation.',updated_at=now() where id=job;return;end if;
 select coalesce(jsonb_object_agg(k,jsonb_build_object('before',src.snapshot->k,'after',v)),'{}') into delta
 from jsonb_each(j.payload) e(k,v) where src.reference is not null and src.snapshot->k is distinct from v;
 if src.reference is not null and (select jsonb_agg(p->'path') from jsonb_array_elements(src.media) p) is distinct from
 (select jsonb_agg(p->'path') from jsonb_array_elements(j.media) p) then delta=delta||jsonb_build_object('photos',jsonb_build_object('before',src.media,'after',j.media));end if;
 insert into public.property_imports(reference,snapshot,media,mapped,review) values(j.reference,j.payload,j.media,fields,cfg.default_review)
 on conflict(reference) do update set snapshot=excluded.snapshot,media=excluded.media,mapped=excluded.mapped,synced_at=now(),source_state='present',revision=public.property_imports.revision+1,
 review=case when delta<>'{}' then 'pending' else public.property_imports.review end;
 if src.reference is null and fields->>'location_id' is not null and fields->>'property_type_id' is not null and fields->>'price' is not null and fields->>'transaction' is not null and length(fields->>'title')>=5 then
 perform private.write_import(j.reference,fields,j.media,false,false);
 update public.property_imports set review=cfg.default_review where reference=j.reference;
 elsif src.property_id is not null then
 select * into live from public.properties where id=src.property_id for update;
 if cfg.auto_price and delta?'price' and fields->>'price' is not null and (not cfg.protect_edits or live.price=(src.applied->>'price')::numeric) then
 update public.properties set price=(fields->>'price')::numeric where id=live.id;
 update public.property_imports set applied=jsonb_set(applied,'{price}',fields->'price') where reference=j.reference;end if;
 if j.payload->>'status' in ('sold','rented','temporarily-unavailable') then
 if cfg.unpublish_unavailable then update public.properties set published=false where id=live.id;end if;
 if cfg.auto_status and (not cfg.protect_edits or live.status::text=src.applied->>'status') then
 update public.properties set status=(j.payload->>'status')::public.property_status where id=live.id;
 update public.property_imports set applied=jsonb_set(applied,'{status}',j.payload->'status') where reference=j.reference;end if;end if;
 if cfg.auto_photos and delta?'photos' then
 select array_agg(storage_path order by is_main desc,sort_order) into current_paths from public.property_photos where property_id=live.id;
 select array_agg(m->>'path' order by n) into old_paths from jsonb_array_elements(src.applied->'media') with ordinality a(m,n);
 if not cfg.protect_edits or current_paths is not distinct from old_paths then perform private.replace_import_media(live.id,j.media,live.title);
 update public.property_imports set applied=jsonb_set(applied,'{media}',j.media) where reference=j.reference;end if;end if;
 end if;
 update public.import_jobs set state='done',changes=delta,detail='Source and photographs checked.',updated_at=now(),lease_until=null where id=job;
end $$;
revoke all on function private.write_import(text,jsonb,jsonb,boolean,boolean),private.replace_import_media(uuid,jsonb,text) from public,anon,authenticated;
grant execute on function private.write_import(text,jsonb,jsonb,boolean,boolean),private.replace_import_media(uuid,jsonb,text) to service_role;
revoke all on function public.finish_import(uuid,uuid,jsonb),public.claim_import() from public,anon,authenticated;
grant execute on function public.finish_import(uuid,uuid,jsonb),public.claim_import() to service_role;
do $$ declare f regprocedure; begin
 foreach f in array array['public.queue_imports(text[],text)'::regprocedure,'public.review_import(text,bigint,jsonb,text[],boolean,boolean)'::regprocedure,'public.manage_import_job(uuid,text)'::regprocedure,'public.admin_sync_all()'::regprocedure,'public.import_agents()'::regprocedure] loop
 execute format('revoke all on function %s from public,anon',f);execute format('grant execute on function %s to authenticated',f);end loop;
end $$;
create function public.fail_import(job_id uuid,lease uuid,category text,note text,retry boolean,wait_seconds int)
returns void language plpgsql security invoker set search_path='' as $$
declare ref text;
begin
 update public.import_jobs set state=case when retry then 'pending' else 'failed' end, attempts=attempts+1,error_kind=category,
 detail=left(note,500),due=now()+make_interval(secs=>wait_seconds),lease_until=null,updated_at=now()
 where id=job_id and token=lease and state='running' returning reference into ref;
 if ref is not null then update public.property_imports set source_state=category,review='pending',revision=revision+1 where reference=ref;end if;
end $$;
revoke all on function public.fail_import(uuid,uuid,text,text,boolean,int) from public,anon,authenticated;
grant execute on function public.fail_import(uuid,uuid,text,text,boolean,int) to service_role;
create table private.import_worker_config(id boolean primary key check(id),token text not null, gateway_key text not null);
alter table private.import_worker_config enable row level security;
revoke all on private.import_worker_config from public,anon,authenticated;
create function public.valid_import_worker_token(candidate text) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from private.import_worker_config where id and token=candidate)
$$;
revoke all on function public.valid_import_worker_token(text) from public,anon,authenticated;
grant execute on function public.valid_import_worker_token(text) to service_role;
