insert into public.property_types(name,slug,commercial) values
('Shop','shop',true),('Bar and Café','bar-and-cafe',true),('Takeaway','takeaway',true),
('Industrial Property','industrial-property',true),('Showroom','showroom',true),('Hotel','hotel',true),
('Guesthouse','guesthouse',true),('Commercial Building','commercial-building',true),('Business Premises','business-premises',true)
on conflict(slug) do nothing;

alter table public.properties add column permit_class text check(length(permit_class)<=80),
  add column street_frontage numeric(10,2) check(street_frontage>=0), add column floor_level text check(length(floor_level)<=50),
  add column key_money numeric(14,2) check(key_money>=0), add column annual_rent numeric(14,2) check(annual_rent>=0),
  add column sole_agency boolean not null default false;

-- Edit data and change visibility as one commit. Existing catalog and import writers
-- retain their optimistic concurrency, photo ordering and taxonomy checks.
create or replace function public.edit_property_listing(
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
  if fields ? 'catalog_details' then
    update public.properties set
      exclusive=coalesce((fields->>'exclusive')::boolean,false),
      investment=coalesce((fields->>'investment')::boolean,false),
      sole_agency=coalesce((fields->>'sole_agency')::boolean,false),
      permit_class=nullif(fields->>'permit_class',''),floor_level=nullif(fields->>'floor_level',''),
      annual_rent=(fields->>'annual_rent')::numeric,key_money=(fields->>'key_money')::numeric,
      street_frontage=(fields->>'street_frontage')::numeric,condition=nullif(fields->>'condition','')
    where id=listing;
  end if;
  return listing;
end $$;

