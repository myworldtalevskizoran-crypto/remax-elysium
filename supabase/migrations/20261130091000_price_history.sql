create table private.listing_prices(
 id bigint generated always as identity primary key, property_id uuid not null references public.properties(id) on delete cascade,
 old_price numeric(14,2) not null,new_price numeric(14,2) not null,changed_at timestamptz not null default now()
);
alter table private.listing_prices enable row level security;
create index listing_prices_latest on private.listing_prices(property_id,changed_at desc,id desc);
create function private.record_listing_price() returns trigger language plpgsql security definer set search_path='' as $$
begin insert into private.listing_prices(property_id,old_price,new_price) values(new.id,old.price,new.price);return null; end $$;
revoke all on function private.record_listing_price() from public,anon,authenticated;
create trigger track_listing_price after update of price on public.properties for each row when (old.price is distinct from new.price) execute function private.record_listing_price();
create function public.reduced_references(days integer,items integer) returns table(reference text)
language sql stable security definer set search_path='' as $$
 select p.reference from public.properties p cross join lateral (select old_price,new_price,changed_at from private.listing_prices
 where property_id=p.id order by changed_at desc,id desc limit 1) h
 where p.published and p.status='available' and p.price=h.new_price and h.new_price<h.old_price
 and h.changed_at>=now()-make_interval(days=>least(90,greatest(1,days))) order by h.changed_at desc,p.reference limit greatest(1,least(100,items));
$$;
revoke all on function public.reduced_references(integer,integer) from public;
grant execute on function public.reduced_references(integer,integer) to anon,authenticated,service_role;
