begin;
-- Empty by default, including when this migration is installed in production.
create table izg_private.test_access (
 email text primary key check(email=lower(email)),
 enabled boolean not null default false
);
alter table izg_private.test_access enable row level security;
revoke all on izg_private.test_access from public,anon,authenticated,service_role;
create function izg_private.internal_test_user(p_user uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from auth.users u join izg_private.test_access t on t.email=lower(u.email)
 where u.id=p_user and t.enabled and u.email_confirmed_at is not null
 and u.confirmation_sent_at is not null and u.email_confirmed_at>=u.confirmation_sent_at);
$$;
revoke all on function izg_private.internal_test_user(uuid) from public,anon,authenticated;
create or replace function public.legal_ready() returns boolean
language sql stable security definer set search_path='' as $$
 select izg_private.legal_ready_subject(auth.uid()) or izg_private.internal_test_user(auth.uid());
$$;
create or replace function izg_private.profile_subject_ready(p_user uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select (p_user=auth.uid() or exists(select 1 from public.izg_admins where user_id=auth.uid()))
 and (izg_private.legal_ready_subject(p_user) or izg_private.internal_test_user(p_user))
$$;
-- Self-bootstrap is restricted to a verified, server-side allowlisted identity.
-- Never trusts user_metadata or an email supplied by the client.
create function public.bootstrap_test_admin() returns boolean
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null or not izg_private.internal_test_user(u) then return false; end if;
 insert into public.izg_admins(user_id) values(u) on conflict do nothing;
 insert into public.privacy_reviewers(user_id) values(u) on conflict do nothing;
 return true;
end $$;
revoke all on function public.bootstrap_test_admin() from public,anon,authenticated;
grant execute on function public.bootstrap_test_admin() to authenticated;
commit;
