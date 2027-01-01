begin;
-- Orders are test-only until a separately reviewed production rollout.
-- Stock is reserved atomically; physical stock is reduced only on confirmed payment.
alter table public.shop_variants add column reserved_quantity integer not null default 0
  check (reserved_quantity >= 0 and reserved_quantity <= stock_quantity);
create table public.shop_orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references auth.users(id) on delete restrict,
  request_id uuid not null,
  status text not null default 'creating' check (status in ('creating','pending','paid','review','cancelled')),
  fulfillment_status text not null default 'awaiting' check (fulfillment_status in ('awaiting','ready','collected')),
  test_mode boolean not null default true check (test_mode),
  total_cents bigint not null check (total_cents between 1 and 100000000),
  provider_preference_id text unique,
  checkout_url text,
  provider_payment_id text unique,
  net_received_cents bigint check (net_received_cents >= 0),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now()+interval '30 minutes',
  unique(buyer_id,request_id)
);
create unique index shop_one_open_test_order on public.shop_orders(buyer_id) where status in ('creating','pending');
create index shop_orders_buyer_created on public.shop_orders(buyer_id,created_at desc);
create index shop_orders_status_created on public.shop_orders(status,created_at desc);
create table public.shop_order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.shop_orders(id) on delete restrict,
  variant_id uuid not null references public.shop_variants(id) on delete restrict,
  product_id uuid not null references public.shop_products(id) on delete restrict,
  product_name text not null,
  variant_name text not null,
  sku text not null,
  quantity integer not null check (quantity between 1 and 20),
  unit_price_cents integer not null check (unit_price_cents>0),
  unique(order_id,variant_id)
);
create index shop_order_items_variant on public.shop_order_items(variant_id);
create index shop_order_items_product on public.shop_order_items(product_id);
create table public.shop_payment_events (
  payment_id text not null,
  order_id uuid not null references public.shop_orders(id) on delete restrict,
  provider_status text not null,
  amount_cents bigint not null,
  provider_updated_at timestamptz not null,
  received_at timestamptz not null default now(),
  primary key(payment_id,provider_updated_at)
);
create index shop_payment_events_order on public.shop_payment_events(order_id);
-- Administrative expense log is separate from provider settlements and donations.
create table public.shop_expenses (
  id uuid primary key default gen_random_uuid(),
  description text not null check (length(trim(description)) between 1 and 250),
  amount_cents integer not null check (amount_cents>0),
  incurred_on date not null,
  created_by uuid not null default auth.uid() references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);
alter table public.shop_orders enable row level security;
alter table public.shop_order_items enable row level security;
alter table public.shop_payment_events enable row level security;
alter table public.shop_expenses enable row level security;
revoke all on public.shop_orders,public.shop_order_items,public.shop_payment_events,public.shop_expenses from public,anon,authenticated;
grant select on public.shop_orders,public.shop_order_items,public.shop_payment_events,public.shop_expenses to authenticated;
grant update(fulfillment_status) on public.shop_orders to authenticated;
grant insert(description,amount_cents,incurred_on) on public.shop_expenses to authenticated;
grant select,insert,update on public.shop_orders,public.shop_order_items,public.shop_payment_events to service_role;
grant select,update(reserved_quantity,stock_quantity) on public.shop_variants to service_role;
grant select on public.shop_products,public.shop_categories to service_role;
create policy "customer or admin reads order" on public.shop_orders for select to authenticated using(buyer_id=(select auth.uid()) or exists(select 1 from public.izg_admins where user_id=(select auth.uid())));
create policy "customer or admin reads order lines" on public.shop_order_items for select to authenticated using(exists(select 1 from public.shop_orders o where o.id=order_id));
create policy "admin reads payment events" on public.shop_payment_events for select to authenticated using(exists(select 1 from public.izg_admins where user_id=(select auth.uid())));
create policy "admin reads expenses" on public.shop_expenses for select to authenticated using(exists(select 1 from public.izg_admins where user_id=(select auth.uid())));
create policy "admin records expenses" on public.shop_expenses for insert to authenticated with check(created_by=(select auth.uid()) and exists(select 1 from public.izg_admins where user_id=(select auth.uid())));
create policy "admin updates fulfillment" on public.shop_orders for update to authenticated using(status='paid' and exists(select 1 from public.izg_admins where user_id=(select auth.uid()))) with check(status='paid' and exists(select 1 from public.izg_admins where user_id=(select auth.uid())));

-- Service-only invoker functions: no grants to browsers. Inputs are validated
-- in the API and SQL; prices/availability are authoritative under a row lock.
create function public.shop_reserve_test_order(p_buyer uuid,p_request uuid,p_variant uuid,p_quantity integer)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v record; oid uuid;
begin
  if p_quantity is null or p_quantity not between 1 and 20 then raise exception 'invalid quantity'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_buyer::text,0));
  select id into oid from public.shop_orders where buyer_id=p_buyer and request_id=p_request;
  if found then return jsonb_build_object('id',oid,'created',false); end if;
  if exists(select 1 from public.shop_orders where buyer_id=p_buyer and status in ('creating','pending','review')) then raise exception 'open order exists'; end if;
  select s.id,s.product_id,s.name,s.sku,s.price_cents,s.stock_quantity,s.reserved_quantity,p.name as product_name into v
    from public.shop_variants s join public.shop_products p on p.id=s.product_id
    left join public.shop_categories c on c.id=p.category_id
    where s.id=p_variant and s.active and p.published and (p.category_id is null or c.active)
    for update of s;
  if not found or v.stock_quantity-v.reserved_quantity<p_quantity then raise exception 'unavailable'; end if;
  insert into public.shop_orders(buyer_id,request_id,total_cents) values(p_buyer,p_request,v.price_cents::bigint*p_quantity) returning id into oid;
  insert into public.shop_order_items(order_id,product_id,variant_id,product_name,variant_name,sku,quantity,unit_price_cents)
    values(oid,v.product_id,v.id,v.product_name,v.name,v.sku,p_quantity,v.price_cents);
  update public.shop_variants set reserved_quantity=reserved_quantity+p_quantity where id=v.id;
  return jsonb_build_object('id',oid,'created',true);
end;$$;
revoke all on function public.shop_reserve_test_order(uuid,uuid,uuid,integer) from public,anon,authenticated;
grant execute on function public.shop_reserve_test_order(uuid,uuid,uuid,integer) to service_role;

create function public.shop_record_test_payment(p_order uuid,p_payment text,p_status text,p_amount bigint,p_net bigint,p_updated timestamptz)
returns void language plpgsql security invoker set search_path='' as $$
declare o record; i record;
begin
  select * into o from public.shop_orders where id=p_order for update;
  if not found then return; end if;
  if exists(select 1 from public.shop_payment_events where payment_id=p_payment and provider_updated_at>=p_updated) then return; end if;
  insert into public.shop_payment_events(payment_id,order_id,provider_status,amount_cents,provider_updated_at) values(p_payment,p_order,p_status,p_amount,p_updated) on conflict do nothing;
  if p_status='approved' and p_amount=o.total_cents and o.status in ('creating','pending') and o.paid_at is null then
    for i in select variant_id,quantity from public.shop_order_items where order_id=p_order order by variant_id loop
      update public.shop_variants set stock_quantity=stock_quantity-i.quantity,reserved_quantity=reserved_quantity-i.quantity where id=i.variant_id and reserved_quantity>=i.quantity;
      if not found then raise exception 'reservation missing'; end if;
    end loop;
    update public.shop_orders set status='paid',provider_payment_id=p_payment,paid_at=now(),net_received_cents=p_net where id=p_order;
  elsif p_status='approved' and o.status='paid' and o.provider_payment_id=p_payment and p_amount=o.total_cents then
    update public.shop_orders set net_received_cents=coalesce(p_net,net_received_cents) where id=p_order;
  elsif (p_status='approved' and (p_amount<>o.total_cents or o.status='cancelled' or (o.provider_payment_id is not null and o.provider_payment_id<>p_payment))) or p_status in ('refunded','charged_back','in_mediation') then
    update public.shop_orders set status='review' where id=p_order;
  end if;
end;$$;
revoke all on function public.shop_record_test_payment(uuid,text,text,bigint,bigint,timestamptz) from public,anon,authenticated;
grant execute on function public.shop_record_test_payment(uuid,text,text,bigint,bigint,timestamptz) to service_role;
create function public.shop_cancel_expired_test_order(p_order uuid)
returns void language plpgsql security invoker set search_path='' as $$
declare o record; i record;
begin
  select * into o from public.shop_orders where id=p_order for update;
  if not found or o.status not in ('creating','pending') or o.paid_at is not null or o.expires_at>now() then raise exception 'order cannot be cancelled'; end if;
  for i in select variant_id,quantity from public.shop_order_items where order_id=p_order order by variant_id loop
    update public.shop_variants set reserved_quantity=reserved_quantity-i.quantity where id=i.variant_id and reserved_quantity>=i.quantity;
    if not found then raise exception 'reservation missing'; end if;
  end loop;
  update public.shop_orders set status='cancelled',checkout_url=null where id=p_order;
end;$$;
revoke all on function public.shop_cancel_expired_test_order(uuid) from public,anon,authenticated;
grant execute on function public.shop_cancel_expired_test_order(uuid) to service_role;
create function public.shop_admin_summary()
returns jsonb language sql stable security invoker set search_path='' as $$
  select case when exists(select 1 from public.izg_admins where user_id=(select auth.uid())) then
  jsonb_build_object(
    'paid_orders',(select count(*) from public.shop_orders where status='paid'),
    'pending_orders',(select count(*) from public.shop_orders where status in ('creating','pending')),
    'review_orders',(select count(*) from public.shop_orders where status='review'),
    'gross_cents',(select coalesce(sum(total_cents),0) from public.shop_orders where status='paid'),
    'net_cents',(select coalesce(sum(net_received_cents),0) from public.shop_orders where status='paid'),
    'unreconciled',(select count(*) from public.shop_orders where status='paid' and net_received_cents is null),
    'deductions_cents',(select coalesce(sum(total_cents-net_received_cents),0) from public.shop_orders where status='paid' and net_received_cents is not null),
    'units_sold',(select coalesce(sum(i.quantity),0) from public.shop_order_items i join public.shop_orders o on o.id=i.order_id where o.status='paid'),
    'expenses_cents',(select coalesce(sum(amount_cents),0) from public.shop_expenses),
    'sales_by_product',(select coalesce(jsonb_agg(to_jsonb(t)),'[]'::jsonb) from (select i.product_id,max(i.product_name) as name,sum(i.quantity) as units,sum(i.quantity::bigint*i.unit_price_cents) as revenue_cents from public.shop_order_items i join public.shop_orders o on o.id=i.order_id where o.status='paid' group by i.product_id order by sum(i.quantity) desc) t)
  ) else null end;
$$;
revoke all on function public.shop_admin_summary() from public,anon,authenticated;
grant execute on function public.shop_admin_summary() to authenticated;
commit;
