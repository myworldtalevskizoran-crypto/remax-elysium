-- Preserve administrator-entered settings if this key already exists.
insert into public.website_settings(key,value) values('office_contact',jsonb_build_object(
  'phone','+356 7760 1936','whatsapp','+356 7775 6076','email','zoran@remax.com.mt',
  'address','84 Triq Sir Patrick Stuart','mapsUrl','https://maps.app.goo.gl/iScpxJtE6Gk6qx9a6?g_st=ac'
)) on conflict(key) do nothing;
