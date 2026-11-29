begin;
-- Indexable / filterable projection. Invoker privileges preserve all underlying RLS.
create view public.property_search with(security_invoker=true) as
select p.id,p.reference,p.slug,p.title,p.description,p.transaction,p.status,p.published,
  p.price,p.currency,p.bedrooms,p.bathrooms,p.internal_area,p.external_area,p.total_area,
  p.condition,p.furnishing,p.available_from,p.availability_verified_at,
  p.featured,p.exclusive,p.investment,p.map_mode,p.public_latitude,p.public_longitude,
  p.video_url,p.virtual_tour_url,p.seo_title,p.seo_description,p.social_image_path,
  p.created_at,p.updated_at,p.published_at,
  l.name as location_name,l.slug as location_slug,t.name as type_name,t.slug as type_slug,t.commercial,
  coalesce((select array_agg(f.slug order by f.slug) from public.property_features pf join public.features f on f.id=pf.feature_id where pf.property_id=p.id),'{}'::text[]) as feature_slugs,
  coalesce((select array_agg(f.name order by f.name) from public.property_features pf join public.features f on f.id=pf.feature_id where pf.property_id=p.id),'{}'::text[]) as feature_names,
  (select ph.storage_path from public.property_photos ph where ph.property_id=p.id order by ph.is_main desc,ph.sort_order,ph.created_at limit 1) as main_photo_path,
  (select ph.alt_text from public.property_photos ph where ph.property_id=p.id order by ph.is_main desc,ph.sort_order,ph.created_at limit 1) as main_photo_alt
from public.properties p join public.locations l on l.id=p.location_id join public.property_types t on t.id=p.property_type_id;
grant select on public.property_search to anon,authenticated,service_role;
commit;
