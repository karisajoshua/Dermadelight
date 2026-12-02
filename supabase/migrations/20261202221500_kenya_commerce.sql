-- Derma Delight only. Checkout remains closed until configured by the project owner.
begin;
update public.products set name='Exfoliating Face Scrub', size='100 ml', description='A facial scrub for an exfoliation routine.', image_path='products/adults/facial-care/facial-exfoliating-scrub.webp' where id='facial-exfoliating-scrub';
update public.products set name='Sunscreen Face Cream SPF 50+', size='50 ml', description='A facial sunscreen. Follow the directions on the packaging.', image_path='products/adults/facial-care/sunscreen-spf50.webp' where id='sunscreen-spf50';
update public.products set name='Micellar Cleansing Water', size='250 ml', description='Micellar cleansing water for a facial cleansing routine.', image_path='products/adults/facial-care/micellar-cleansing-water.webp' where id='micellar-cleansing-water';
update public.products set name='Kids Moisturising Body Lotion', size='200 ml', description='A body lotion for kids’ daily care.', image_path='products/kids/kids-moisturising-body-lotion.webp' where id='kids-lotion';
update public.products set name='Kids Gentle Hair & Body Wash', size='300 ml', description='A wash for kids’ hair and body.', image_path='products/kids/kids-gentle-hair-body-wash.webp' where id='kids-shampoo';
update public.products set name='Kids Nourishing Hair Cream', size='250 g', description='A hair cream for kids’ haircare routines.', image_path='products/kids/kids-nourishing-hair-cream.webp' where id='kids-cream';
update public.products set name='Beard Oil', size='50 ml', description='A beard oil for everyday grooming.', image_path='products/beard-care/beard-oil.webp' where id='beard-oil';
update public.products set name='Beard Wash', size='250 ml', description='A cleanser for beard care routines.', image_path='products/beard-care/beard-wash.webp' where id='beard-wash';
update public.products set name='Beard Balm', size='100 g', description='A balm for styling and grooming facial hair.', image_path='products/beard-care/beard-balm.webp' where id='beard-balm';
update public.products set name='Beard Conditioner Spray', size='150 ml', description='A spray conditioner for beard care routines.', image_path='products/beard-care/beard-conditioner-spray.webp' where id='beard-moisturiser';
alter table public.products add column stock_quantity integer not null default 0 check (stock_quantity between 0 and 1000000);
alter table public.products add constraint products_price_finite check (price_kes is null or price_kes between 0 and 9999999999.99);
create table public.store_admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.store_admins enable row level security;
revoke all on public.store_admins from public, anon, authenticated;
grant select, insert, delete on public.store_admins to service_role;

create function public.is_store_admin() returns boolean language sql stable security definer
set search_path = '' as $$
  select exists (select 1 from public.store_admins a where a.user_id = auth.uid())
$$;
revoke all on function public.is_store_admin() from public, anon;
grant execute on function public.is_store_admin() to authenticated;

grant insert (id,name,collection,size,description,image_path,price_kes,is_active,sort_order,stock_quantity)
  on public.products to authenticated;
grant update (name,collection,size,description,image_path,price_kes,is_active,sort_order,stock_quantity)
  on public.products to authenticated;
create policy "Store admin reads all products" on public.products for select to authenticated using ((select public.is_store_admin()));
create policy "Store admin inserts products" on public.products for insert to authenticated with check ((select public.is_store_admin()));
create policy "Store admin updates products" on public.products for update to authenticated
  using ((select public.is_store_admin())) with check ((select public.is_store_admin()));

create table public.store_settings (
  singleton boolean primary key default true check (singleton),
  checkout_enabled boolean not null default false
);
insert into public.store_settings default values;
alter table public.store_settings enable row level security;
revoke all on public.store_settings from public, anon, authenticated;
grant select on public.store_settings to anon, authenticated;
grant select, update on public.store_settings to service_role;
create policy "Read storefront availability" on public.store_settings for select to anon, authenticated using (true);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references auth.users(id) on delete set null,
  request_key uuid not null,
  status text not null default 'submitted' check (status in ('submitted','confirmed','paid','processing','completed','cancelled')),
  customer_name text not null check (char_length(customer_name) between 2 and 120),
  phone text not null check (phone ~ '^\+?[0-9 ()-]{7,24}$'),
  fulfillment text not null check (fulfillment in ('pickup','delivery')),
  address text check (char_length(address) between 4 and 300),
  check ((fulfillment='pickup' and address is null) or (fulfillment='delivery' and address is not null)),
  subtotal_kes numeric(14,2) not null check (subtotal_kes > 0),
  delivery_kes numeric(12,2) check (delivery_kes >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (customer_id, request_key)
);
create index orders_customer_created on public.orders(customer_id, created_at desc);
create table public.order_items (
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null references public.products(id),
  product_name text not null,
  quantity integer not null check (quantity between 1 and 20),
  unit_price_kes numeric(12,2) not null check (unit_price_kes > 0),
  primary key (order_id, product_id)
);
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
revoke all on public.orders, public.order_items from public, anon, authenticated;
grant select on public.orders, public.order_items to authenticated;
grant select on public.orders, public.order_items to service_role;
create policy "Read own or admin orders" on public.orders for select to authenticated
  using (customer_id=(select auth.uid()) or (select public.is_store_admin()));
create policy "Read visible order items" on public.order_items for select to authenticated using
  (exists (select 1 from public.orders o where o.id=order_id));

create function public.place_store_order(
  p_request_key uuid, p_items jsonb, p_name text, p_phone text, p_fulfillment text, p_address text
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  buyer uuid := auth.uid();
  existing_id uuid;
  order_id_new uuid;
  subtotal numeric(14,2);
  product_count integer;
begin
  if buyer is null then raise exception 'Sign in before placing an order.'; end if;
  if p_request_key is null then raise exception 'Missing checkout reference.'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(buyer::text, 0));
  select id into existing_id from public.orders where customer_id=buyer and request_key=p_request_key;
  if existing_id is not null then return existing_id; end if;
  if not exists (select 1 from public.store_settings where singleton and checkout_enabled) then
    raise exception 'Checkout is not open yet.';
  end if;
  if (select count(*) from public.orders where customer_id=buyer and status in ('submitted','confirmed')) >= 3 then
    raise exception 'You already have three open orders. Cancel one or contact the store.';
  end if;
  if p_items is null or jsonb_typeof(p_items) is distinct from 'array' then raise exception 'Invalid bag.'; end if;
  if jsonb_array_length(p_items) not between 1 and 20 then raise exception 'Invalid bag size.'; end if;
  if exists (select 1 from jsonb_array_elements(p_items) a(item) where jsonb_typeof(item) <> 'object'
    or coalesce(item->>'product_id','') !~ '^[a-z0-9-]{1,120}$'
    or jsonb_typeof(item->'quantity') is distinct from 'number'
    or coalesce(item->>'quantity','') !~ '^([1-9]|1[0-9]|20)$')
    or (select count(distinct item->>'product_id') from jsonb_array_elements(p_items) a(item)) <> jsonb_array_length(p_items)
    then raise exception 'Invalid item or quantity.'; end if;
  if p_name is null or length(btrim(p_name)) not between 2 and 120 or p_phone is null
      or btrim(p_phone) !~ '^\+?[0-9 ()-]{7,24}$' or length(regexp_replace(p_phone,'[^0-9]','','g')) not between 7 and 15
      or p_fulfillment is null or p_fulfillment not in ('pickup','delivery')
      or (p_fulfillment='delivery' and (p_address is null or length(btrim(p_address)) not between 4 and 300))
    then raise exception 'Check your contact and delivery details.'; end if;
  perform p.id from public.products p
    join jsonb_to_recordset(p_items) i(product_id text, quantity integer) on i.product_id=p.id
    order by p.id for update of p;
  select count(*),sum(p.price_kes*i.quantity) into product_count,subtotal
    from public.products p join jsonb_to_recordset(p_items) i(product_id text, quantity integer) on i.product_id=p.id
    where p.is_active and p.price_kes>0 and p.stock_quantity>=i.quantity;
  if product_count<>jsonb_array_length(p_items) then raise exception 'A product is unavailable or short on stock.'; end if;
  insert into public.orders(customer_id,request_key,customer_name,phone,fulfillment,address,subtotal_kes,delivery_kes)
  values (buyer,p_request_key,btrim(p_name),btrim(p_phone),p_fulfillment,
    case when p_fulfillment='delivery' then btrim(p_address) end,subtotal,
    case when p_fulfillment='pickup' then 0 end)
  returning id into order_id_new;
  insert into public.order_items(order_id,product_id,product_name,quantity,unit_price_kes)
    select order_id_new,p.id,p.name,i.quantity,p.price_kes from public.products p
    join jsonb_to_recordset(p_items) i(product_id text, quantity integer) on i.product_id=p.id;
  update public.products p set stock_quantity=p.stock_quantity-i.quantity
    from jsonb_to_recordset(p_items) i(product_id text, quantity integer) where p.id=i.product_id;
  return order_id_new;
end
$$;

create function public.transition_store_order(p_order_id uuid,p_status text,p_delivery_kes numeric default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  staff boolean := public.is_store_admin();
  order_row public.orders%rowtype;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  select * into order_row from public.orders
    where id=p_order_id and (staff or customer_id=auth.uid()) for update;
  if not found then raise exception 'Order not found.'; end if;
  if p_status='cancelled' and order_row.status in ('submitted','confirmed') then
    perform p.id from public.products p join public.order_items i on i.product_id=p.id
      where i.order_id=p_order_id order by p.id for update of p;
    update public.products p set stock_quantity=p.stock_quantity+i.quantity
      from public.order_items i where i.order_id=p_order_id and i.product_id=p.id;
  elsif staff and order_row.status='submitted' and p_status='confirmed' then
    if order_row.fulfillment='delivery' and
      (p_delivery_kes is null or p_delivery_kes not between 0 and 100000 or p_delivery_kes<>round(p_delivery_kes,2))
      then raise exception 'Enter a confirmed delivery charge.'; end if;
    update public.orders set delivery_kes=case when fulfillment='pickup' then 0 else p_delivery_kes end
      where id=p_order_id;
  elsif staff and ((order_row.status='confirmed' and p_status='paid')
    or (order_row.status='paid' and p_status='processing')
    or (order_row.status='processing' and p_status='completed')) then
    null;
  else
    raise exception 'That order status change is not allowed.';
  end if;
  update public.orders set status=p_status,updated_at=now() where id=p_order_id;
end
$$;
revoke all on function public.place_store_order(uuid,jsonb,text,text,text,text) from public, anon;
revoke all on function public.transition_store_order(uuid,text,numeric) from public, anon;
grant execute on function public.place_store_order(uuid,jsonb,text,text,text,text) to authenticated;
grant execute on function public.transition_store_order(uuid,text,numeric) to authenticated;
commit;
