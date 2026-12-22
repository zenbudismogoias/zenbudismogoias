begin;
create schema if not exists izg_private;
revoke all on schema izg_private from public, anon, authenticated;

create table public.izg_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.member_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) between 2 and 150),
  phone text check (char_length(phone) <= 30),
  membership_status text not null default 'pending' check (membership_status in ('pending','active','inactive')),
  created_at timestamptz not null default now()
);
create table public.shop_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(trim(name)) between 1 and 100),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.shop_products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.shop_categories(id) on delete restrict,
  name text not null check (char_length(trim(name)) between 1 and 150),
  description text not null default '' check (char_length(description) <= 5000),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.shop_products(category_id);
create index on public.shop_products(published,created_at desc);
create table public.shop_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.shop_products(id) on delete restrict,
  sku text not null unique check (char_length(trim(sku)) between 1 and 60),
  name text not null default 'Padrão' check (char_length(trim(name)) between 1 and 100),
  price_cents integer not null check (price_cents > 0),
  weight_grams integer check (weight_grams >= 0),
  active boolean not null default true,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  created_at timestamptz not null default now()
);
create index on public.shop_variants(product_id);
create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.shop_variants(id) on delete restrict,
  delta integer not null check (delta <> 0 and delta between -1000000 and 1000000),
  reason text not null check (char_length(trim(reason)) between 2 and 250),
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.stock_movements(variant_id,created_at desc);
create index on public.stock_movements(created_by);

alter table public.izg_admins enable row level security;
alter table public.member_profiles enable row level security;
alter table public.shop_categories enable row level security;
alter table public.shop_products enable row level security;
alter table public.shop_variants enable row level security;
alter table public.stock_movements enable row level security;
revoke all on public.izg_admins,public.member_profiles,public.shop_categories,public.shop_products,public.shop_variants,public.stock_movements from anon,authenticated;
grant select on public.izg_admins to authenticated;
grant select on public.member_profiles to authenticated;
grant insert(user_id,full_name,phone) on public.member_profiles to authenticated;
grant update(full_name,phone) on public.member_profiles to authenticated;
grant select on public.shop_categories,public.shop_products,public.shop_variants to anon,authenticated;
grant insert(name,active),update(name,active) on public.shop_categories to authenticated;
grant insert(category_id,name,description,published),update(category_id,name,description,published) on public.shop_products to authenticated;
grant insert(product_id,sku,name,price_cents,weight_grams,active),update(product_id,sku,name,price_cents,weight_grams,active) on public.shop_variants to authenticated;
grant select on public.stock_movements to authenticated;
grant insert(variant_id,delta,reason) on public.stock_movements to authenticated;

create policy "admin checks own membership" on public.izg_admins for select to authenticated using (user_id = (select auth.uid()));
create policy "member reads own profile" on public.member_profiles for select to authenticated using (user_id = (select auth.uid()));
create policy "member creates own profile" on public.member_profiles for insert to authenticated with check (user_id = (select auth.uid()) and membership_status='pending');
create policy "member edits own profile" on public.member_profiles for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
create policy "admin reads members" on public.member_profiles for select to authenticated using (exists(select 1 from public.izg_admins where user_id = (select auth.uid())));

create policy "public active categories" on public.shop_categories for select to anon,authenticated using (active);
create policy "public published products" on public.shop_products for select to anon,authenticated using (published and (category_id is null or exists(select 1 from public.shop_categories where id=category_id and active)));
create policy "public active variants" on public.shop_variants for select to anon,authenticated using (active and exists(select 1 from public.shop_products p where p.id=product_id and p.published));
create policy "admin manages categories" on public.shop_categories for all to authenticated using (exists(select 1 from public.izg_admins where user_id=(select auth.uid()))) with check (exists(select 1 from public.izg_admins where user_id=(select auth.uid())));
create policy "admin manages products" on public.shop_products for all to authenticated using (exists(select 1 from public.izg_admins where user_id=(select auth.uid()))) with check (exists(select 1 from public.izg_admins where user_id=(select auth.uid())));
create policy "admin manages variants" on public.shop_variants for all to authenticated using (exists(select 1 from public.izg_admins where user_id=(select auth.uid()))) with check (exists(select 1 from public.izg_admins where user_id=(select auth.uid())));
create policy "admin reads movements" on public.stock_movements for select to authenticated using (exists(select 1 from public.izg_admins where user_id=(select auth.uid())));
create policy "admin inserts movements" on public.stock_movements for insert to authenticated with check (created_by=(select auth.uid()) and exists(select 1 from public.izg_admins where user_id=(select auth.uid())));

-- Internal trigger: only the audited movement can change stock. Atomic update
-- locks the variant and refuses overselling even with concurrent adjustments.
create function izg_private.apply_stock_movement() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null or new.created_by is distinct from auth.uid() or not exists(select 1 from public.izg_admins where user_id=auth.uid()) then
    raise exception 'Not authorized';
  end if;
  update public.shop_variants
     set stock_quantity=stock_quantity+new.delta
   where id=new.variant_id and stock_quantity+new.delta >= 0;
  if not found then raise exception 'Saldo insuficiente ou variante inválida'; end if;
  return new;
end;
$$;
revoke all on function izg_private.apply_stock_movement() from public,anon,authenticated;
create trigger apply_stock after insert on public.stock_movements for each row execute function izg_private.apply_stock_movement();
commit;
