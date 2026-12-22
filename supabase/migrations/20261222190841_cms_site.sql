begin;
create table public.site_content (
  key text primary key check (key = 'site'),
  content jsonb not null check (jsonb_typeof(content) = 'object' and octet_length(content::text) <= 150000),
  updated_at timestamptz not null default now()
);
create table public.site_media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique check (path ~ '^[a-f0-9-]{36}\.webp$'),
  kind text not null check (kind in ('gallery','logo')),
  alt text not null check (char_length(trim(alt)) between 1 and 200),
  caption text not null default '' check (char_length(caption) <= 300),
  width integer not null check (width between 1 and 2400),
  height integer not null check (height between 1 and 2400),
  position integer not null default 0 check (position between 0 and 10000),
  created_at timestamptz not null default now()
);
alter table public.site_content enable row level security;
alter table public.site_media enable row level security;
revoke all on public.site_content, public.site_media from anon,authenticated;
grant select on public.site_content,public.site_media to anon,authenticated;
grant insert,update on public.site_content to authenticated;
grant insert,update,delete on public.site_media to authenticated;
create policy "public reads site content" on public.site_content for select to anon,authenticated using (true);
create policy "public reads approved site media" on public.site_media for select to anon,authenticated using (true);
create policy "admin edits site content" on public.site_content for all to authenticated
  using (exists(select 1 from public.izg_admins where user_id=(select auth.uid())))
  with check (exists(select 1 from public.izg_admins where user_id=(select auth.uid())));
create policy "admin edits site media" on public.site_media for all to authenticated
  using (exists(select 1 from public.izg_admins where user_id=(select auth.uid())))
  with check (exists(select 1 from public.izg_admins where user_id=(select auth.uid())));
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('izg-site-media','izg-site-media',true,4194304,array['image/webp']);
create policy "site media admin select" on storage.objects for select to authenticated
 using (bucket_id='izg-site-media' and exists(select 1 from public.izg_admins where user_id=(select auth.uid())));
create policy "site media admin insert" on storage.objects for insert to authenticated
 with check (bucket_id='izg-site-media' and name ~ '^[a-f0-9-]{36}\.webp$' and exists(select 1 from public.izg_admins where user_id=(select auth.uid())));
create policy "site media admin delete" on storage.objects for delete to authenticated
 using (bucket_id='izg-site-media' and exists(select 1 from public.izg_admins where user_id=(select auth.uid())));
commit;
