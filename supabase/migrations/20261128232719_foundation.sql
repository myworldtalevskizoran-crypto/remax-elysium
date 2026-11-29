-- RE/MAX Elysium. PostgreSQL 15+ / Supabase. No property or client seed data.
begin;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated, service_role;

create type public.staff_role as enum ('owner','admin','agent');
create type public.transaction_type as enum ('for-sale','to-rent');
create type public.property_status as enum ('draft','available','reserved','under-offer','sold','rented','temporarily-unavailable','archived');
create type public.enquiry_type as enum ('buy','rent','sell','let','property','viewing');
create type public.lead_status as enum ('new','contacted','qualified','viewing-scheduled','negotiation','closed','lost');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role public.staff_role not null default 'agent',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index one_business_owner on public.profiles(role) where role='owner';

create function private.is_admin() returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.profiles where id=(select auth.uid()) and active and role in ('owner','admin'));
$$;
create function private.is_owner() returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.profiles where id=(select auth.uid()) and active and role='owner');
$$;
revoke all on function private.is_admin(), private.is_owner() from public, anon;
grant execute on function private.is_admin(), private.is_owner() to authenticated, service_role;

create table public.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null, slug text not null unique,
  official_name text not null, council_name text not null,
  region text not null, island text not null check (island in ('Malta','Gozo')),
  is_council boolean not null default false,
  aliases text[] not null default '{}', active boolean not null default true
);
create table public.property_types (
  id uuid primary key default gen_random_uuid(), name text not null,
  slug text not null unique, commercial boolean not null default false, active boolean not null default true
);
create table public.features (
  id uuid primary key default gen_random_uuid(), name text not null, slug text not null unique,
  active boolean not null default true
);
create table public.properties (
  id uuid primary key default gen_random_uuid(), reference text not null unique check (length(reference) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check(length(title) between 5 and 200), description text not null default '',
  transaction public.transaction_type not null,
  status public.property_status not null default 'draft', published boolean not null default false,
  location_id uuid not null references public.locations(id),
  property_type_id uuid not null references public.property_types(id),
  price numeric(14,2) not null check(price>=0), currency text not null default 'EUR' check(currency='EUR'),
  bedrooms smallint check(bedrooms>=0), bathrooms smallint check(bathrooms>=0),
  internal_area numeric(10,2) check(internal_area>=0), external_area numeric(10,2) check(external_area>=0),
  total_area numeric(10,2) check(total_area>=0),
  condition text check(condition in ('shell','unconverted','partly-finished','finished','luxury','brand-new','renovated')),
  furnishing text check(furnishing in ('furnished','partly-furnished','unfurnished')),
  available_from date, availability_verified_at timestamptz,
  featured boolean not null default false, exclusive boolean not null default false, investment boolean not null default false,
  map_mode text not null default 'hidden' check(map_mode in ('hidden','approximate','exact')),
  public_latitude numeric(9,6) check(public_latitude between -90 and 90),
  public_longitude numeric(9,6) check(public_longitude between -180 and 180),
  video_url text check(video_url is null or video_url ~ '^https://'),
  virtual_tour_url text check(virtual_tour_url is null or virtual_tour_url ~ '^https://'),
  assigned_agent_id uuid references public.profiles(id) on delete set null,
  seo_title text, seo_description text, social_image_path text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), published_at timestamptz,
  check(not published or (status not in ('draft','archived') and availability_verified_at is not null)),
  check(map_mode <> 'hidden' or (public_latitude is null and public_longitude is null))
);
-- Confidential data is physically separate; it never appears in a public property row.
create table public.property_private (
  property_id uuid primary key references public.properties(id) on delete cascade,
  landlord_name text, landlord_email text, landlord_phone text, exact_address text,
  internal_notes text not null default '', feed_source text, feed_external_id text
);
create table public.property_features (
  property_id uuid not null references public.properties(id) on delete cascade,
  feature_id uuid not null references public.features(id) on delete restrict,
  primary key(property_id, feature_id)
);
create table public.property_photos (
  id uuid primary key default gen_random_uuid(), property_id uuid not null references public.properties(id) on delete cascade,
  storage_path text not null unique, alt_text text not null check(length(alt_text)>0),
  sort_order integer not null default 0, is_main boolean not null default false,
  width integer check(width>0), height integer check(height>0), created_at timestamptz not null default now()
);
create unique index property_one_main_photo on public.property_photos(property_id) where is_main;
create table public.property_documents (
  id uuid primary key default gen_random_uuid(), property_id uuid not null references public.properties(id) on delete cascade,
  storage_path text not null unique, label text not null, kind text not null check(kind='floor-plan'),
  public boolean not null default false, created_at timestamptz not null default now()
);
create table public.property_redirects (
  old_path text primary key check(old_path like '/properties/%'),
  property_id uuid not null references public.properties(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(), type public.enquiry_type not null,
  full_name text not null check(length(full_name) between 2 and 150),
  email text not null check(length(email)<=254), phone text not null check(length(phone)<=40),
  property_id uuid references public.properties(id) on delete set null,
  status public.lead_status not null default 'new', source text not null default 'website',
  message text not null default '' check(length(message)<=10000),
  preferred_contact text check(preferred_contact in ('email','phone','whatsapp')),
  privacy_notice_version text not null, privacy_acknowledged_at timestamptz not null,
  marketing_consent boolean not null default false,
  assigned_agent_id uuid references public.profiles(id) on delete set null,
  internal_notes text not null default '', follow_up_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  retention_until timestamptz not null default (now()+interval '12 months')
);
create table public.client_requirements (
  enquiry_id uuid primary key references public.enquiries(id) on delete cascade,
  min_budget numeric(14,2) check(min_budget>=0), max_budget numeric(14,2) check(max_budget>=0),
  bedrooms smallint check(bedrooms>=0), bathrooms smallint check(bathrooms>=0),
  desired_date date, additional_requirements text not null default '',
  check(min_budget is null or max_budget is null or min_budget<=max_budget)
);
create table public.requirement_locations (
  enquiry_id uuid references public.client_requirements(enquiry_id) on delete cascade,
  location_id uuid references public.locations(id) on delete restrict, primary key(enquiry_id,location_id)
);
create table public.requirement_types (
  enquiry_id uuid references public.client_requirements(enquiry_id) on delete cascade,
  property_type_id uuid references public.property_types(id) on delete restrict, primary key(enquiry_id,property_type_id)
);
create table public.requirement_features (
  enquiry_id uuid references public.client_requirements(enquiry_id) on delete cascade,
  feature_id uuid references public.features(id) on delete restrict, primary key(enquiry_id,feature_id)
);
create table public.owner_submissions (
  enquiry_id uuid primary key references public.enquiries(id) on delete cascade,
  location_id uuid references public.locations(id), property_type_id uuid references public.property_types(id),
  expected_price numeric(14,2) check(expected_price>=0), bedrooms smallint check(bedrooms>=0), bathrooms smallint check(bathrooms>=0),
  description text not null default ''
);
create table public.enquiry_attachments (
  id uuid primary key default gen_random_uuid(), enquiry_id uuid not null references public.enquiries(id) on delete cascade,
  storage_path text not null unique, created_at timestamptz not null default now()
);
-- Public settings only. NEVER store API keys, credentials, or private email-service settings here.
create table public.website_settings (
  key text primary key, value jsonb not null, updated_at timestamptz not null default now()
);
create table public.private_settings (
  key text primary key, value jsonb not null, updated_at timestamptz not null default now()
);
create table public.content_pages (
  id uuid primary key default gen_random_uuid(), slug text not null unique,
  title text not null, body text not null default '', seo_title text, seo_description text,
  published boolean not null default false, fact_checked_at timestamptz, reviewed_by uuid references public.profiles(id),
  requires_fact_check boolean not null default true,
  updated_at timestamptz not null default now(),
  check(not published or not requires_fact_check or (fact_checked_at is not null and reviewed_by is not null))
);
create table public.activity_logs (
  id bigint generated always as identity primary key, actor_id uuid references auth.users(id) on delete set null,
  action text not null, entity_type text not null, entity_id text,
  created_at timestamptz not null default now()
);
create table public.property_daily_metrics (
  property_id uuid references public.properties(id) on delete cascade, day date not null,
  views integer not null default 0 check(views>=0), whatsapp_clicks integer not null default 0 check(whatsapp_clicks>=0),
  primary key(property_id,day)
);
create table public.notification_outbox (
  id uuid primary key default gen_random_uuid(), enquiry_id uuid unique references public.enquiries(id) on delete cascade,
  status text not null default 'pending' check(status in ('pending','sent','failed')),
  attempts integer not null default 0, next_attempt_at timestamptz not null default now(),
  last_error text, created_at timestamptz not null default now()
);
create table private.rate_limits (
  key text primary key, hits integer not null default 1, expires_at timestamptz not null
);
alter table private.rate_limits enable row level security;
grant select, insert, update, delete on private.rate_limits to service_role;
create function public.consume_rate_limit(bucket text, max_hits integer, window_seconds integer)
returns boolean language plpgsql security invoker set search_path='' as $$
declare hit_count integer;
begin
  if max_hits<1 or window_seconds<1 or window_seconds>86400 then raise exception 'Invalid rate limit'; end if;
  insert into private.rate_limits(key,hits,expires_at) values(bucket,1,now()+make_interval(secs=>window_seconds))
  on conflict(key) do update set
    hits=case when private.rate_limits.expires_at<=now() then 1 else private.rate_limits.hits+1 end,
    expires_at=case when private.rate_limits.expires_at<=now() then now()+make_interval(secs=>window_seconds) else private.rate_limits.expires_at end
  returning hits into hit_count;
  return hit_count<=max_hits;
end;
$$;
revoke all on function public.consume_rate_limit(text,integer,integer) from public, anon, authenticated;
grant execute on function public.consume_rate_limit(text,integer,integer) to service_role;

create index properties_active_search on public.properties(transaction,location_id,price) where published and status='available';
create index properties_type_search on public.properties(property_type_id);
create index properties_newest on public.properties(created_at desc);
create index properties_agent on public.properties(assigned_agent_id);
create index property_features_feature on public.property_features(feature_id,property_id);
create index photos_property_order on public.property_photos(property_id,sort_order);
create index enquiries_status_date on public.enquiries(status,created_at desc);
create index enquiries_followup on public.enquiries(follow_up_at) where follow_up_at is not null;
create index enquiries_retention on public.enquiries(retention_until);
create index enquiry_property on public.enquiries(property_id);
create index rate_limits_expiry on private.rate_limits(expires_at);
create index documents_property on public.property_documents(property_id);
create index redirects_property on public.property_redirects(property_id);
create index enquiries_agent on public.enquiries(assigned_agent_id);
create index enquiry_attachments_parent on public.enquiry_attachments(enquiry_id);
create index owner_submissions_location on public.owner_submissions(location_id);
create index owner_submissions_type on public.owner_submissions(property_type_id);
create index requirement_locations_location on public.requirement_locations(location_id);
create index requirement_types_type on public.requirement_types(property_type_id);
create index requirement_features_feature on public.requirement_features(feature_id);
create index content_reviewed_by on public.content_pages(reviewed_by);
create index activity_actor on public.activity_logs(actor_id);
create index properties_creator on public.properties(created_by);
create unique index property_feed_identity on public.property_private(feed_source,feed_external_id)
  where feed_source is not null and feed_external_id is not null;

create function private.touch_updated_at() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now(); return new; end;
$$;
create trigger properties_touch before update on public.properties for each row execute function private.touch_updated_at();
create trigger enquiries_touch before update on public.enquiries for each row execute function private.touch_updated_at();
create trigger settings_touch before update on public.website_settings for each row execute function private.touch_updated_at();
create trigger pages_touch before update on public.content_pages for each row execute function private.touch_updated_at();

-- A persistent old URL resolves to the current property ID; routing is implemented in Phase 3.
create function private.preserve_property_url() returns trigger language plpgsql security definer set search_path='' as $$
declare old_location text;
begin
  if new.slug<>old.slug or new.transaction<>old.transaction or new.location_id<>old.location_id then
    select slug into old_location from public.locations where id=old.location_id;
    insert into public.property_redirects(old_path,property_id)
    values('/properties/'||old.transaction::text||'/'||old_location||'/'||old.slug, old.id)
    on conflict(old_path) do update set property_id=excluded.property_id;
  end if;
  return new;
end;
$$;
create trigger property_url_history before update on public.properties for each row execute function private.preserve_property_url();

create function private.audit_mutation() returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into public.activity_logs(actor_id,action,entity_type,entity_id)
  values(auth.uid(),lower(TG_OP),TG_TABLE_NAME,coalesce(to_jsonb(new)->>'id',to_jsonb(old)->>'id',to_jsonb(new)->>'key',to_jsonb(old)->>'key'));
  return coalesce(new,old);
end;
$$;
create trigger audit_properties after insert or update or delete on public.properties for each row execute function private.audit_mutation();
create trigger audit_enquiries after insert or update or delete on public.enquiries for each row execute function private.audit_mutation();
create trigger audit_settings after insert or update or delete on public.website_settings for each row execute function private.audit_mutation();

-- Opt-in grants, RLS on every public table. Anonymous users have no mutation rights.
revoke all on all tables in schema public from anon, authenticated;
grant select on public.locations, public.property_types, public.features, public.properties,
  public.property_features, public.property_photos, public.property_documents, public.property_redirects,
  public.website_settings, public.content_pages to anon, authenticated;
grant select on public.profiles, public.property_private, public.enquiries, public.client_requirements,
  public.requirement_locations, public.requirement_types, public.requirement_features,
  public.owner_submissions, public.enquiry_attachments, public.private_settings,
  public.activity_logs, public.property_daily_metrics, public.notification_outbox to authenticated;
grant insert, update, delete on public.locations, public.property_types, public.features, public.properties,
  public.property_private, public.property_features, public.property_photos, public.property_documents,
  public.enquiries, public.client_requirements, public.requirement_locations, public.requirement_types,
  public.requirement_features, public.owner_submissions, public.enquiry_attachments,
  public.website_settings, public.private_settings, public.content_pages, public.profiles to authenticated;
grant all on all tables in schema public to service_role;
grant usage,select on all sequences in schema public to service_role;

alter table public.profiles enable row level security;
create policy staff_read on public.profiles for select to authenticated using(id=(select auth.uid()) or (select private.is_owner()));
create policy staff_owner_insert on public.profiles for insert to authenticated with check((select private.is_owner()));
create policy staff_owner_update on public.profiles for update to authenticated using((select private.is_owner())) with check((select private.is_owner()));
create policy staff_owner_delete on public.profiles for delete to authenticated using((select private.is_owner()) and id<>(select auth.uid()));

do $$ declare t text; begin
  foreach t in array array['locations','property_types','features'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('create policy public_taxonomy on public.%I for select to anon, authenticated using(active)',t);
    execute format('create policy admin_taxonomy on public.%I for all to authenticated using((select private.is_admin())) with check((select private.is_admin()))',t);
  end loop;
  foreach t in array array['property_private','enquiries','client_requirements','requirement_locations','requirement_types','requirement_features','owner_submissions','enquiry_attachments','private_settings'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('create policy admin_only on public.%I for all to authenticated using((select private.is_admin())) with check((select private.is_admin()))',t);
  end loop;
  foreach t in array array['activity_logs','property_daily_metrics','notification_outbox'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('create policy admin_read on public.%I for select to authenticated using((select private.is_admin()))',t);
  end loop;
end $$;

alter table public.properties enable row level security;
create policy public_properties on public.properties for select to anon, authenticated
  using(published and status not in ('draft','archived'));
create policy admin_properties on public.properties for all to authenticated
  using((select private.is_admin())) with check((select private.is_admin()));

do $$ declare t text; begin
  foreach t in array array['property_features','property_photos','property_redirects'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('create policy visible_property on public.%I for select to anon,authenticated using(exists(select 1 from public.properties p where p.id=property_id))',t);
  end loop;
  foreach t in array array['property_features','property_photos','property_documents'] loop
    execute format('create policy admin_media on public.%I for all to authenticated using((select private.is_admin())) with check((select private.is_admin()))',t);
  end loop;
end $$;
alter table public.property_documents enable row level security;
create policy public_floorplans on public.property_documents for select to anon,authenticated
  using(public and exists(select 1 from public.properties p where p.id=property_id));
alter table public.website_settings enable row level security;
create policy read_public_settings on public.website_settings for select to anon,authenticated using(true);
create policy admin_public_settings on public.website_settings for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));
alter table public.content_pages enable row level security;
create policy read_published_content on public.content_pages for select to anon,authenticated using(published);
create policy admin_content on public.content_pages for all to authenticated using((select private.is_admin())) with check((select private.is_admin()));

-- Private buckets. Files become publicly readable only through an authorised published media row.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values
 ('property-photos','property-photos',false,15728640,array['image/jpeg','image/png','image/webp','image/avif']),
 ('floor-plans','floor-plans',false,15728640,array['application/pdf','image/jpeg','image/png','image/webp']),
 ('owner-uploads','owner-uploads',false,15728640,array['image/jpeg','image/png','image/webp','image/avif']),
 ('brand-assets','brand-assets',false,15728640,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict(id) do nothing;
create policy admin_storage on storage.objects for all to authenticated
  using(bucket_id in ('property-photos','floor-plans','owner-uploads','brand-assets') and (select private.is_admin()))
  with check(bucket_id in ('property-photos','floor-plans','owner-uploads','brand-assets') and (select private.is_admin()));
create policy published_photos on storage.objects for select to anon,authenticated using(
  bucket_id='property-photos' and exists(select 1 from public.property_photos where storage_path=name)
);
create policy published_plans on storage.objects for select to anon,authenticated using(
  bucket_id='floor-plans' and exists(select 1 from public.property_documents where storage_path=name and public)
);
-- Configured brand files are signed server-side. Unreferenced originals stay private.
create policy configured_brand on storage.objects for select to anon,authenticated using(
  bucket_id='brand-assets' and exists(select 1 from public.website_settings where key='branding' and (value->>'logoPath'=name or value->>'heroPath'=name))
);
commit;
