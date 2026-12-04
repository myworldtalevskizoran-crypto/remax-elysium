-- Edit data and change visibility as one commit. Existing catalog and import writers
-- retain their optimistic concurrency, photo ordering and taxonomy checks.
create function public.edit_property_listing(
  pid uuid, import_ref text, expected_revision bigint, fields jsonb, paths text[], intent text
) returns uuid language plpgsql security definer set search_path='' as $$
declare
  source public.property_imports;
  prior public.properties;
  listing uuid;
  requested_status public.property_status;
  visible boolean;
begin
  if not private.is_admin() then raise exception 'Administration required'; end if;
  if intent is null or intent not in ('draft','publish','save','unpublish') then raise exception 'Choose a save action'; end if;
  if import_ref is not null then
    select * into strict source from public.property_imports where reference=import_ref for update;
    if pid is distinct from source.property_id or expected_revision is distinct from source.revision then raise exception 'Reload newer property'; end if;
  elsif pid is not null then
    select * into source from public.property_imports where property_id=pid for update;
  end if;
  if pid is not null then select * into strict prior from public.properties where id=pid for update; end if;

  requested_status=(fields->>'status')::public.property_status;
  visible=intent='publish' or (intent='save' and coalesce(prior.published,false));
  if intent='publish' then
    if requested_status='draft' then requested_status='available'; end if;
    if requested_status is distinct from 'available' then raise exception 'Choose Available before publishing'; end if;
    if source.reference is not null and source.source_state<>'present' then raise exception 'Resolve source status before publication'; end if;
  end if;
  if visible and requested_status in ('draft','archived') then raise exception 'Unpublish before choosing a private status'; end if;
  if visible and nullif(trim(fields->>'description'),'') is null then raise exception 'Add a description before publication'; end if;
  fields=jsonb_set(fields,'{status}',to_jsonb(requested_status));

  if import_ref is not null then
    listing=public.review_import(import_ref,expected_revision,fields,paths,false,false);
  else
    listing=public.save_catalog_property(pid,fields,paths,false,false);
  end if;
  if visible then
    update public.properties set published=true,published_at=coalesce(published_at,now()),
      availability_verified_at=case when intent='publish' or prior.status is distinct from requested_status
        then now() else prior.availability_verified_at end where id=listing;
    update public.property_imports set review='approved' where property_id=listing;
  end if;
  return listing;
end $$;

create function public.delete_catalog_property(pid uuid, expected timestamptz, confirmation text)
returns void language plpgsql security definer set search_path='' as $$
declare p public.properties;
begin
  if not private.is_admin() then raise exception 'Administration required'; end if;
  perform 1 from public.property_imports where property_id=pid for update;
  select * into strict p from public.properties where id=pid for update;
  if expected is distinct from p.updated_at then raise exception 'Reload newer property'; end if;
  if confirmation is distinct from p.reference then raise exception 'Reference confirmation does not match'; end if;
  if exists(select 1 from public.import_jobs where reference=p.reference and state in ('pending','running')) then
    raise exception 'Wait for the active import job'; end if;
  delete from public.property_imports where property_id=pid;
  delete from public.properties where id=pid;
  -- Existing foreign keys retain enquiries and detach them from the deleted listing.
  -- Original storage objects and completed job history remain private.
end $$;
revoke all on function public.edit_property_listing(uuid,text,bigint,jsonb,text[],text),public.delete_catalog_property(uuid,timestamptz,text) from public,anon;
grant execute on function public.edit_property_listing(uuid,text,bigint,jsonb,text[],text),public.delete_catalog_property(uuid,timestamptz,text) to authenticated;
