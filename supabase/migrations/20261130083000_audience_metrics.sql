alter table public.property_daily_metrics add column phone_clicks integer not null default 0;
create function public.record_listing_event(listing uuid,kind text,daily_visitor text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if kind not in ('view','whatsapp','phone') or daily_visitor !~ '^[a-f0-9]{64}$' or daily_visitor is null then return false; end if;
 if not exists(select 1 from public.properties where id=listing and published and status='available') then return false; end if;
 if not public.consume_rate_limit('catalog:'||current_date||':'||listing||':'||kind||':'||daily_visitor,1,86400) then return false; end if;
 insert into public.property_daily_metrics(property_id,day,views,whatsapp_clicks,phone_clicks)
 values(listing,current_date,(kind='view')::int,(kind='whatsapp')::int,(kind='phone')::int)
 on conflict(property_id,day) do update set views=public.property_daily_metrics.views+excluded.views,
 whatsapp_clicks=public.property_daily_metrics.whatsapp_clicks+excluded.whatsapp_clicks,
 phone_clicks=public.property_daily_metrics.phone_clicks+excluded.phone_clicks;
 return true;
end $$;
revoke all on function public.record_listing_event(uuid,text,text) from public, anon, authenticated;
grant execute on function public.record_listing_event(uuid,text,text) to service_role;

create function public.popular_references(days integer,items integer)
returns table(reference text) language sql stable security definer set search_path='' as $$
 select p.reference from public.property_daily_metrics m join public.properties p on p.id=m.property_id
 where p.published and p.status='available' and m.day>=current_date-(least(30,greatest(1,days))-1)
 group by p.id,p.reference having sum(m.views)>0 order by sum(m.views) desc,p.reference limit least(greatest(1,items),100);
$$;
revoke all on function public.popular_references(integer,integer) from public;
grant execute on function public.popular_references(integer,integer) to anon,authenticated,service_role;

create function public.listing_analytics()
returns table(reference text,total_views bigint,week_views bigint,month_views bigint,whatsapp_clicks bigint,phone_clicks bigint,enquiries bigint)
language sql stable security definer set search_path='' as $$
 select p.reference,coalesce(m.views,0),coalesce(m.weekly,0),coalesce(m.monthly,0),coalesce(m.whatsapp,0),coalesce(m.phone,0),
 (select count(*) from public.enquiries e where e.property_id=p.id)
 from public.properties p left join lateral (select sum(views) views,sum(views) filter(where day>=current_date-6) as weekly,sum(views) filter(where day>=current_date-29) as monthly,
 sum(whatsapp_clicks) whatsapp,sum(phone_clicks) phone from public.property_daily_metrics where property_id=p.id) m on true
 where (select private.is_admin()) order by coalesce(m.monthly,0) desc,p.reference;
$$;
revoke all on function public.listing_analytics() from public,anon;
grant execute on function public.listing_analytics() to authenticated;
