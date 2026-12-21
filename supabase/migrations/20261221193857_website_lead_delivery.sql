-- Durable, source-specific website-to-Lead-System outbox. No historical backfill.
create table public.website_lead_delivery (
  enquiry_id uuid primary key references public.enquiries(id) on delete cascade,
  payload jsonb not null,
  status text not null default 'pending' check(status in ('pending','sent','failed')),
  attempts integer not null default 0 check(attempts >= 0),
  next_attempt_at timestamptz not null default now(),
  reference text,
  last_error text,
  created_at timestamptz not null default now()
);
create index website_lead_delivery_due on public.website_lead_delivery(next_attempt_at) where status <> 'sent';
alter table public.website_lead_delivery enable row level security;
revoke all on public.website_lead_delivery from public, anon, authenticated;
grant select on public.website_lead_delivery to authenticated;
grant select,insert,update,delete on public.website_lead_delivery to service_role;
create policy admin_read_website_delivery on public.website_lead_delivery for select to authenticated using ((select private.is_admin()));

-- Only the production server calls this wrapper using its existing service-role client.
-- Preserve the existing rate limiting, listing validation, CRM, email queue and acknowledgement.
create function public.submit_website_enquiry_for_distribution(
  submission_id uuid, intent public.enquiry_type, contact_name text, contact_email text,
  contact_phone text, enquiry_message text, listing_id uuid, server_token text, rate_bucket text, lead_details jsonb
) returns text language plpgsql security invoker set search_path = '' as $$
declare result text;
begin
  result := public.submit_qualified_enquiry(submission_id,intent,contact_name,contact_email,contact_phone,enquiry_message,listing_id,server_token,rate_bucket,lead_details);
  if result <> 'received' then return result; end if;
  insert into public.website_lead_delivery(enquiry_id,payload)
  select e.id, jsonb_strip_nulls(jsonb_build_object(
    'lead_type',case e.lead_details->>'purpose'
      when 'buy' then 'BUYER' when 'sell' then 'SELLER' when 'valuation' then 'SELLER'
      when 'rent' then 'LETTING' when 'let' then 'LANDLORD'
      when 'investment' then 'BUYER' when 'career' then 'OTHER'
      else case when e.lead_details->>'purpose' in ('viewing','property','commercial')
        then case p.transaction::text when 'to-rent' then 'LETTING' when 'for-sale' then 'BUYER' end end
      end,
    'description',left(concat_ws(E'\n',
      e.message, 'Website enquiry: ' || coalesce(e.lead_details->>'purpose',e.type::text),
      case when p.reference is not null then 'Listing reference: ' || p.reference end,
      case when p.title is not null then 'Listing: ' || p.title end,
      case when nullif(e.lead_details->>'location','') is not null then 'Preferred locations: ' || (e.lead_details->>'location') end,
      case when nullif(e.lead_details->>'type','') is not null then 'Property type: ' || (e.lead_details->>'type') end,
      case when nullif(e.lead_details->>'budget','') is not null then 'Budget: EUR ' || (e.lead_details->>'budget') end,
      case when nullif(e.lead_details->>'bedrooms','') is not null then (e.lead_details->>'bedrooms') || ' bedrooms' end,
      case when nullif(e.lead_details->>'moving','') is not null then 'Moving date: ' || (e.lead_details->>'moving') end,
      case when nullif(e.preferred_contact,'') is not null then 'Contact preference: ' || e.preferred_contact end,
      case when nullif(e.lead_details->>'programme','') is not null then 'Programme: ' || (e.lead_details->>'programme') end,
      'Website reference: ' || e.id::text
    ),8000),
    'client_name',e.full_name,'client_email',e.email,'client_phone',e.phone,
    'budget',case when (e.lead_details->>'budget') ~ '^[0-9]{1,12}(\.[0-9]{1,2})?$' then e.lead_details->>'budget' end
  ))
  from public.enquiries e left join public.properties p on p.id=e.property_id
  where e.id=submission_id and e.source='website-contact'
  on conflict(enquiry_id) do nothing;
  return result;
end;
$$;
revoke all on function public.submit_website_enquiry_for_distribution(uuid,public.enquiry_type,text,text,text,text,uuid,text,text,jsonb) from public,anon,authenticated;
grant execute on function public.submit_website_enquiry_for_distribution(uuid,public.enquiry_type,text,text,text,text,uuid,text,text,jsonb) to service_role;
