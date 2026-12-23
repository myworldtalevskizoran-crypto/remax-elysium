-- Review is independent of the CRM workflow status and notification delivery.
alter table public.enquiries add column reviewed_at timestamptz;
create index enquiries_unreviewed_website_date
  on public.enquiries (created_at desc)
  where source = 'website-contact' and status = 'new' and reviewed_at is null;
comment on column public.enquiries.reviewed_at is 'Time an authorised administrator explicitly marked this enquiry as reviewed; NULL means not yet reviewed.';
