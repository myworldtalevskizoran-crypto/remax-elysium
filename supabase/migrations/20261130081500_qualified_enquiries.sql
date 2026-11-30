alter table public.enquiries add column lead_details jsonb not null default '{}';
create function public.submit_qualified_enquiry(
  submission_id uuid, intent public.enquiry_type, contact_name text, contact_email text,
  contact_phone text, enquiry_message text, listing_id uuid, server_token text, rate_bucket text, lead_details jsonb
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
  if contact_phone is null or contact_phone !~ '^\+[1-9][0-9]{7,14}$' or coalesce(lead_details->>'purpose','') not in
    ('buy','rent','sell','let','commercial','investment','valuation','viewing','property','general','career')
    or length(lead_details::text)>3500 then raise exception 'Invalid lead details'; end if;
  insert into public.enquiries(id,type,full_name,email,phone,message,property_id,source,privacy_notice_version,privacy_acknowledged_at,
    assigned_agent_id,marketing_consent,preferred_contact,lead_details)
  values(submission_id,intent,contact_name,contact_email,contact_phone,enquiry_message,listing_id,'website-contact','contact-v2',now(),
    (select assigned_agent_id from public.properties where id=listing_id),coalesce((lead_details->>'marketing')::boolean,false),
    nullif(lead_details->>'contactMethod',''),lead_details)
  on conflict(id) do nothing;
  if found then
    if lead_details->>'purpose' in ('sell','let','valuation') then
      insert into public.owner_submissions(enquiry_id,description) values(submission_id,enquiry_message);
    end if;
    insert into public.notification_outbox(enquiry_id) values(submission_id);
  end if;
  return 'received';
end;
$$;
revoke all on function public.submit_qualified_enquiry(uuid,public.enquiry_type,text,text,text,text,uuid,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.submit_qualified_enquiry(uuid,public.enquiry_type,text,text,text,text,uuid,text,text,jsonb) to anon,service_role;
