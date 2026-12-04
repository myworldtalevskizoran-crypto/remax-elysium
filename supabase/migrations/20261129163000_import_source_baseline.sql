-- Keep the source snapshot as the sync baseline when a reviewer changes a field or gallery.
create or replace function private.write_import(ref text, fields jsonb, pics jsonb, make_public boolean, confirmed boolean) returns uuid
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
 update public.property_imports set property_id=pid, applied=src.mapped||jsonb_build_object('media',src.media),review=case when make_public then 'approved' else 'draft' end,revision=revision+1 where reference=ref;
 return pid;
end $$;

create or replace function public.claim_import() returns setof public.import_jobs language plpgsql security invoker set search_path='' as $$
declare picked uuid;
begin
 perform pg_advisory_xact_lock(763018511);
 if exists(select 1 from public.import_jobs where state='running' and lease_until>now()) then return; end if;
 -- Retry-After applies to the source host, including requests for other listings.
 if exists(select 1 from public.import_jobs where error_kind='temporary' and due>now()
   and detail like 'Source returned HTTP %') then return; end if;
 select id into picked from public.import_jobs where (state='pending' and due<=now()) or
 (state='running' and lease_until<=now()) order by due,created_at limit 1 for update skip locked;
 return query update public.import_jobs set state='running',token=gen_random_uuid(),lease_until=now()+interval '3 minutes',updated_at=now() where id=picked returning *;
end $$;

create or replace function public.submit_website_enquiry(
  submission_id uuid, intent public.enquiry_type, contact_name text, contact_email text,
  contact_phone text, enquiry_message text, listing_id uuid, server_token text, rate_bucket text
) returns text language plpgsql security definer set search_path = '' as $$
declare expected_hash text;
begin
  if current_setting('request.jwt.claims',true)::jsonb->>'role' is distinct from 'service_role' then
    select value->>'sha256' into expected_hash from public.private_settings where key='website_enquiry_token';
    if expected_hash is null or length(server_token) is distinct from 64 or
      encode(sha256(convert_to(server_token,'UTF8')),'hex') is distinct from expected_hash
    then raise exception 'Not authorised'; end if;
  end if;
  if rate_bucket is null or rate_bucket !~ '^[0-9a-f]{64}$' then raise exception 'Invalid submission'; end if;
  if not public.consume_rate_limit('website-enquiry:' || rate_bucket,8,900) then
    return 'limited';
  end if;
  if listing_id is not null and not exists (
    select 1 from public.property_search where id = listing_id and published and status not in ('draft','archived')
    and (intent <> 'viewing' or status = 'available')
  ) then raise exception 'Listing unavailable'; end if;
  insert into public.enquiries(id,type,full_name,email,phone,message,property_id,source,privacy_notice_version,privacy_acknowledged_at)
  values(submission_id,intent,contact_name,contact_email,contact_phone,enquiry_message,listing_id,'website-contact','contact-v1',now())
  on conflict(id) do nothing;
  if found then
    insert into public.notification_outbox(enquiry_id) values(submission_id);
  end if;
  return 'received';
end;
$$;
