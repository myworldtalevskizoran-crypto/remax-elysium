-- A queued sync may race an editor deleting the listing. Lock its source before
-- enqueueing, so deletion either sees an active job or prevents a stale sync.
create function private.check_sync_target() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  perform 1 from public.property_imports where reference=new.reference for key share;
  if not found then return null; end if;
  return new;
end $$;
revoke all on function private.check_sync_target() from public,anon,authenticated;
create trigger import_sync_target before insert on public.import_jobs
for each row when (new.kind='sync') execute function private.check_sync_target();
