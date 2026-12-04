create function public.import_dashboard_counts() returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('total_imported',count(*),'published',count(*) filter(where p.published),'drafts',count(*) filter(where not coalesce(p.published,false)),
 'requiring_review',count(*) filter(where s.review='pending'),'failed_imports',(select count(*) from public.import_jobs where state='failed'),
 'duplicates',(select count(*) from public.import_jobs where state='duplicate'),'price_changes',(select count(*) from public.import_jobs where changes?'price'),
 'availability_changes',(select count(*) from public.import_jobs where changes?'status')) from public.property_imports s left join public.properties p on p.id=s.property_id
$$;
create function public.approve_import_batch(selection text[]) returns int language plpgsql security definer set search_path='' as $$
declare item text; parts text[]; n int:=0; s public.property_imports; p public.properties;
begin
 if not private.is_admin() or cardinality(selection) not between 1 and 100 then raise exception 'Invalid approval';end if;
 foreach item in array selection loop
 parts=string_to_array(item,'|');
 select * into strict s from public.property_imports where reference=parts[1] for update;
 select * into strict p from public.properties where id=s.property_id for update;
 if s.revision<>parts[2]::bigint or p.updated_at is distinct from nullif(parts[3],'')::timestamptz or s.source_state<>'present'
 or p.status not in ('draft','available') or length(trim(p.description))=0 or p.price<=0 then raise exception 'Review listing individually';end if;
 update public.properties set published=true,status='available',availability_verified_at=now(),published_at=coalesce(published_at,now()) where id=p.id;
 update public.property_imports set review='approved',revision=revision+1 where reference=s.reference;
 n=n+1;end loop;return n;
end $$;
create function public.link_manual_import(ref text) returns void language plpgsql security definer set search_path='' as $$
declare p public.properties;
begin
 if not private.is_admin() then raise exception 'Administration required';end if;
 if ref !~ '^[0-9]{6,12}-[0-9]{1,8}$' then raise exception 'Invalid reference';end if;
 select * into strict p from public.properties where reference=ref for update;
 insert into public.property_imports(reference,property_id,snapshot,mapped,source_state) values(ref,p.id,
 jsonb_build_object('source_url','https://remax-malta.com/'||ref),'{}','awaiting_sync') on conflict do nothing;
 perform public.queue_imports(array[ref],'sync');
end $$;
-- Manual properties use the same atomic editing and media tables as imported listings.
create function public.save_catalog_property(pid uuid,fields jsonb,paths text[],make_public boolean,confirmed boolean)
returns uuid language plpgsql security definer set search_path='' as $$
declare p public.properties; previous public.properties; photo_paths text[]; fid text;
begin
 if not private.is_admin() then raise exception 'Administration required';end if;
 select * into p from jsonb_populate_record(null::public.properties,fields);
 if pid is not null then select * into strict previous from public.properties where id=pid for update;
 if previous.updated_at is distinct from (fields->>'editor_version')::timestamptz then raise exception 'Reload newer property';end if;
 if previous.reference<>p.reference and exists(select 1 from public.property_imports where property_id=pid) then raise exception 'Keep imported reference';end if; end if;
 if make_public and (not confirmed or p.status in ('archived','draft')) then raise exception 'Confirm availability';end if;
 if p.assigned_agent_id is not null and not exists(select 1 from public.import_agents() a where a.id=p.assigned_agent_id) then raise exception 'Invalid agent';end if;
 pid=coalesce(pid,gen_random_uuid());
 insert into public.properties(id,reference,slug,title,description,transaction,price,location_id,property_type_id,status,bedrooms,bathrooms,internal_area,external_area,total_area,
 furnishing,assigned_agent_id,featured,marketing_copy,source_features,published,published_at,availability_verified_at,created_by)
 values(pid,p.reference,p.slug,p.title,p.description,p.transaction,p.price,p.location_id,p.property_type_id,p.status,p.bedrooms,p.bathrooms,p.internal_area,p.external_area,p.total_area,
 p.furnishing,p.assigned_agent_id,p.featured,p.marketing_copy,coalesce(p.source_features,'{}'),make_public,case when make_public then now() end,case when confirmed then now() end,auth.uid())
 on conflict(id) do update set reference=excluded.reference,slug=excluded.slug,title=excluded.title,description=excluded.description,transaction=excluded.transaction,price=excluded.price,
 location_id=excluded.location_id,property_type_id=excluded.property_type_id,status=excluded.status,bedrooms=excluded.bedrooms,bathrooms=excluded.bathrooms,
 internal_area=excluded.internal_area,external_area=excluded.external_area,total_area=excluded.total_area,furnishing=excluded.furnishing,assigned_agent_id=excluded.assigned_agent_id,
 featured=excluded.featured,marketing_copy=excluded.marketing_copy,source_features=excluded.source_features,published=excluded.published,published_at=coalesce(previous.published_at,excluded.published_at),
 availability_verified_at=coalesce(excluded.availability_verified_at,previous.availability_verified_at);
 delete from public.property_features where property_id=pid;
 for fid in select jsonb_array_elements_text(fields->'feature_ids') loop insert into public.property_features values(pid,fid::uuid) on conflict do nothing; end loop;
 select array_agg(storage_path) into photo_paths from public.property_photos where property_id=pid;
 if not coalesce(paths,'{}') <@ coalesce(photo_paths,'{}') then raise exception 'Unknown photos';end if;
 delete from public.property_photos where property_id=pid and not(storage_path=any(paths));
 update public.property_photos set is_main=false where property_id=pid and is_main;
 update public.property_photos ph set sort_order=ord-1,is_main=ord=1 from unnest(paths) with ordinality as x(path,ord) where ph.property_id=pid and ph.storage_path=x.path;
 update public.property_imports set review=case when make_public then 'approved' else 'draft' end,revision=revision+1 where property_id=pid;
 return pid;
end $$;
create function public.attach_catalog_photo(pid uuid,object_path text,w int,h int) returns void language plpgsql security invoker set search_path='' as $$
declare label text; ordinal int;
begin
 if not private.is_admin() or object_path not like 'manual/'||pid::text||'/%' then raise exception 'Invalid photograph';end if;
 select title into strict label from public.properties where id=pid for update;
 select coalesce(max(sort_order),-1)+1 into ordinal from public.property_photos where property_id=pid;
 insert into public.property_photos(property_id,storage_path,alt_text,sort_order,is_main,width,height) values(pid,object_path,label||' – photograph '||(ordinal+1),ordinal,ordinal=0,w,h) on conflict(storage_path) do nothing;
 update public.properties set updated_at=now() where id=pid;
end $$;
do $$ declare f regprocedure; begin foreach f in array array['public.import_dashboard_counts()'::regprocedure,'public.approve_import_batch(text[])'::regprocedure,
 'public.link_manual_import(text)'::regprocedure,'public.save_catalog_property(uuid,jsonb,text[],boolean,boolean)'::regprocedure,'public.attach_catalog_photo(uuid,text,int,int)'::regprocedure] loop
 execute format('revoke all on function %s from public,anon',f);execute format('grant execute on function %s to authenticated',f);end loop;end $$;
