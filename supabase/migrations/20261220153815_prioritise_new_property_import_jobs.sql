-- New listing imports take precedence over background synchronisation.
-- Preserve the existing single-worker lease, source cooldown and grants.
CREATE OR REPLACE FUNCTION public.claim_import()
 RETURNS SETOF import_jobs
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare picked uuid;
begin
 perform pg_advisory_xact_lock(763018511);
 if exists(select 1 from public.import_jobs where state='running' and lease_until>now()) then return; end if;
 -- Retry-After applies to the source host, including requests for other listings.
 if exists(select 1 from public.import_jobs where error_kind='temporary' and due>now()
   and detail like 'Source returned HTTP %') then return; end if;
 select id into picked from public.import_jobs where (state='pending' and due<=now()) or
 (state='running' and lease_until<=now()) order by case when kind='import' then 0 else 1 end,due,created_at,id limit 1 for update skip locked;
 return query update public.import_jobs set state='running',token=gen_random_uuid(),lease_until=now()+interval '3 minutes',updated_at=now() where id=picked returning *;
end $function$
