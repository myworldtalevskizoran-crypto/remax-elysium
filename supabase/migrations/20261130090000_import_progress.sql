alter table public.import_jobs add column timings jsonb not null default '{}',
  add column details_ready_at timestamptz, add column benchmark boolean not null default false;

-- Hosted pg_net dispatch is transactional. The existing scheduler still recovers
-- expired leases and retries even when immediate dispatch is unavailable.
create function private.wake_import_queue() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if pg_trigger_depth()=1 and to_regprocedure('private.tick_property_imports()') is not null
 and exists(select 1 from new_jobs where state='pending' and due<=now()) then
   begin execute 'select private.tick_property_imports()'; exception when others then null; end;
 end if;
 return null;
end $$;
revoke all on function private.wake_import_queue() from public,anon,authenticated;
create trigger import_queue_wakeup after insert on public.import_jobs referencing new table as new_jobs
for each statement execute function private.wake_import_queue();

-- Validate the final state of an atomic photo-selection and publication edit.
create function private.check_import_gallery() returns trigger language plpgsql set search_path='' as $$
begin
 if exists(select 1 from public.properties p join public.property_imports s on s.property_id=p.id
   where p.id=new.id and p.published and jsonb_array_length(coalesce(s.snapshot->'photos','[]'))>0)
   and not exists(select 1 from public.property_photos where property_id=new.id)
 then raise exception 'Select at least one original photo from the imported gallery'; end if;
 return null;
end $$;
create constraint trigger validate_published_import_gallery after insert or update of published on public.properties
deferrable initially deferred for each row when (new.published) execute function private.check_import_gallery();
