-- Run once on the existing Supabase project after the worker is deployed and private credentials are provisioned.
create extension if not exists pg_cron;
create extension if not exists pg_net;
create or replace function private.tick_property_imports() returns void language plpgsql security definer set search_path='' as $$
declare cfg private.import_worker_config;
begin
 if exists(select 1 from public.import_settings where auto_sync and next_run<=now()) then perform public.schedule_imports(false); end if;
 if exists(select 1 from public.import_jobs where state='running' and lease_until>now()) then return; end if;
 if not exists(select 1 from public.import_jobs where (state='pending' and due<=now()) or (state='running' and lease_until<=now())) then return; end if;
 select * into strict cfg from private.import_worker_config where id;
 perform net.http_post(url:='https://dheyhtcacrpusppkqolq.supabase.co/functions/v1/property-import-worker',
 headers:=jsonb_build_object('Content-Type','application/json','Authorization','Bearer '||cfg.gateway_key,'x-import-token',cfg.token),
 body:='{}'::jsonb,timeout_milliseconds:=115000);
end $$;
revoke all on function private.tick_property_imports() from public,anon,authenticated;
select cron.schedule('elysium-property-import-worker','30 seconds','select private.tick_property_imports()');
