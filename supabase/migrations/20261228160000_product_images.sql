begin;
-- Customer-facing product photographs. Only administrators manage images.
create table public.shop_product_images (
  product_id uuid primary key references public.shop_products(id) on delete cascade,
  path text not null unique check (path ~ '^[a-f0-9-]{36}\.webp$'),
  alt text not null check (char_length(trim(alt)) between 1 and 200),
  width integer not null check (width between 1 and 1800),
  height integer not null check (height between 1 and 1800)
);
alter table public.shop_product_images enable row level security;
revoke all on public.shop_product_images from anon,authenticated;
grant select on public.shop_product_images to anon,authenticated;
grant insert,update,delete on public.shop_product_images to authenticated;
create policy "public images of published products" on public.shop_product_images for select to anon,authenticated
using (exists(select 1 from public.shop_products p where p.id=product_id and p.published));
create policy "admins manage product images" on public.shop_product_images for all to authenticated
using (exists(select 1 from public.izg_admins where user_id=(select auth.uid())))
with check (exists(select 1 from public.izg_admins where user_id=(select auth.uid())));
commit;
