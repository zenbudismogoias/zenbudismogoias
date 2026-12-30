-- Apply only in homologation before production approval. No payment or user data seed.
begin;
create function public.izg_admin_mfa_valid(max_age_seconds integer default 43200) returns boolean
language sql stable security invoker set search_path='' as $$
 select auth.uid() is not null and coalesce(auth.jwt()->>'aal','')='aal2'
 and exists(select 1 from jsonb_array_elements(case when jsonb_typeof(auth.jwt()->'amr')='array' then auth.jwt()->'amr' else '[]'::jsonb end) m
 where m->>'method' in ('totp','mfa/totp') and case when jsonb_typeof(m->'timestamp')='number' then (m->>'timestamp')::numeric between extract(epoch from now())-least(greatest(max_age_seconds,0),43200) and extract(epoch from now())+30 else false end)
$$;
revoke all on function public.izg_admin_mfa_valid(integer) from public,anon,authenticated;
grant execute on function public.izg_admin_mfa_valid(integer) to authenticated;
-- Preserve the self-role lookup so staff can enroll and authenticate before MFA.
alter policy "admin manages categories" on public.shop_categories using (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid())) with check (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
alter policy "admin manages products" on public.shop_products using (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid())) with check (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
alter policy "admin manages variants" on public.shop_variants using (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid())) with check (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
alter policy "admins manage product images" on public.shop_product_images using (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid())) with check (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
alter policy "admin edits site content" on public.site_content using (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid())) with check (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
alter policy "admin edits site media" on public.site_media using (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid())) with check (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
alter policy "admin reads members" on public.member_profiles using (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
alter policy "admin reads movements" on public.stock_movements using (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
alter policy "admin reads expenses" on public.shop_expenses using (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
alter policy "admin reads payment events" on public.shop_payment_events using (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
alter policy "admin inserts movements" on public.stock_movements with check (created_by=(select auth.uid()) and exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
alter policy "admin records expenses" on public.shop_expenses with check (created_by=(select auth.uid()) and exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
alter policy "customer or admin reads order" on public.shop_orders using (buyer_id=(select auth.uid()) or (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid())));
alter policy "admin updates fulfillment" on public.shop_orders using (status='paid' and exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid())) with check (status='paid' and exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
alter policy "site media admin select" on storage.objects using (bucket_id='izg-site-media' and exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
alter policy "site media admin insert" on storage.objects with check (bucket_id='izg-site-media' and name ~ '^[a-f0-9-]{36}\.webp$' and exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
alter policy "site media admin delete" on storage.objects using (bucket_id='izg-site-media' and exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
create or replace function public.privacy_review_list() returns setof public.privacy_requests
language plpgsql security definer set search_path='' as $$
begin
 if not public.izg_admin_mfa_valid() or not exists(select 1 from public.privacy_reviewers where user_id=auth.uid()) then raise exception 'Sem autorização'; end if;
 insert into public.privacy_audit(request_id,reviewer_id,action)
 select id,auth.uid(),'consultar' from public.privacy_requests
 order by created_at desc limit 100;
 return query select * from public.privacy_requests order by created_at desc limit 100;
end $$;
revoke all on function public.privacy_review_list() from public,anon,authenticated;
grant execute on function public.privacy_review_list() to authenticated;
create or replace function public.privacy_review_update(p_id uuid,p_status text,p_verified boolean,p_response text,p_retention text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not public.izg_admin_mfa_valid() or not exists(select 1 from public.privacy_reviewers where user_id=auth.uid()) then raise exception 'Sem autorização'; end if;
 update public.privacy_requests set status=p_status,verified_at=case when p_verified then coalesce(verified_at,now()) else verified_at end,
 response=nullif(trim(p_response),''),retention_reason=nullif(trim(p_retention),''),updated_at=now() where id=p_id;
 if not found then return false; end if;
 insert into public.privacy_audit(request_id,reviewer_id,action) values(p_id,auth.uid(),'atualizar');
 return true;
end $$;
revoke all on function public.privacy_review_update(uuid,text,boolean,text,text) from public,anon,authenticated;
grant execute on function public.privacy_review_update(uuid,text,boolean,text,text) to authenticated;

-- Append-only audit, accessible to verified admins, not writable by client roles.
create table public.izg_admin_audit(
 id bigint generated always as identity primary key,
 actor_id uuid,
 resource text not null,
 action text not null,
 occurred_at timestamptz not null default now()
);
alter table public.izg_admin_audit enable row level security;
revoke all on public.izg_admin_audit from public,anon,authenticated;
grant select on public.izg_admin_audit to authenticated;
create policy admin_audit_read on public.izg_admin_audit for select to authenticated using (exists(select 1 from public.izg_admins where user_id=(select auth.uid())) and (select public.izg_admin_mfa_valid()));
-- This private trigger does not record payment data, passwords or personal content.
create function izg_private.audit_site_edit() returns trigger language plpgsql security definer set search_path='' as $$
declare financial boolean:=false; event_name text;
begin
 if TG_TABLE_NAME='site_content' then
  if TG_OP='INSERT' then financial:=coalesce(new.content->'donations','{}'::jsonb)<>'{}'::jsonb;
  elsif TG_OP='UPDATE' then financial:=(new.content->'donations') is distinct from (old.content->'donations');
  elsif TG_OP='DELETE' then financial:=true; end if;
  if financial and auth.uid() is not null and not public.izg_admin_mfa_valid(300) then raise exception 'Confirmação de segurança recente necessária' using errcode='42501'; end if;
 end if;
 event_name:=case when financial then 'contribuicoes' else lower(TG_OP) end;
 insert into public.izg_admin_audit(actor_id,resource,action) values(auth.uid(),TG_TABLE_NAME,event_name);
 if TG_OP='DELETE' then return old; end if;
 return new;
end $$;
revoke all on function izg_private.audit_site_edit() from public,anon,authenticated;
create trigger audit_site_content after insert or update or delete on public.site_content for each row execute function izg_private.audit_site_edit();
create trigger audit_site_media after insert or update or delete on public.site_media for each row execute function izg_private.audit_site_edit();
commit;
