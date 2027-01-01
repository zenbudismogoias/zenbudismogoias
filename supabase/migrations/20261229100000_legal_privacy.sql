begin;
-- No approval or publication is performed by this migration.
create table public.legal_documents (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('uso','privacidade','servico','vinculo')),
 version text not null check(length(version) between 1 and 50),
 body text not null check(length(body) between 20 and 100000),
 effective_on date not null,
 changes text not null check(length(changes) between 1 and 5000),
 approved_at timestamptz not null,
 approval_reference text not null check(length(approval_reference)>0),
 unique(kind,version), unique(kind,id),
 check(body not ilike '%[PENDENTE:%' and body not ilike '%sem vigência%' and body not ilike '%minuta%')
);
create table public.legal_current (
 kind text primary key,
 document_id uuid not null,
 foreign key(kind,document_id) references public.legal_documents(kind,id)
);
create table public.legal_events (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete restrict,
 document_id uuid not null references public.legal_documents(id) on delete restrict,
 action text not null check(action in ('accept','acknowledge','consent','refuse','revoke','adult_declaration')),
 purpose text not null check(purpose in ('uso','privacidade','vinculo','servico')),
 request_id uuid not null,
 created_at timestamptz not null default clock_timestamp(),
 unique(user_id,document_id,action,request_id)
);
create index legal_events_subject_idx on public.legal_events(user_id,purpose,created_at desc,id desc);
create index legal_events_document_idx on public.legal_events(document_id);
create table public.privacy_requests (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete restrict,
 kind text not null check(kind in ('confirmacao','acesso','correcao','compartilhamento','portabilidade','bloqueio','anonimizacao','eliminacao','revogacao','revisao','encerramento')),
 status text not null default 'recebido' check(status in ('recebido','verificacao','em_analise','respondido')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 verified_at timestamptz,
 response text check(length(response)<=3000),
 retention_reason text check(length(retention_reason)<=2000),
 check(status<>'respondido' or (verified_at is not null and response is not null and length(trim(response))>0)),
 check(response is null or verified_at is not null)
);
create index privacy_requests_subject_idx on public.privacy_requests(user_id,created_at desc);
create table public.privacy_reviewers(user_id uuid primary key references auth.users(id) on delete cascade);
create table public.privacy_audit(
 id uuid primary key default gen_random_uuid(), request_id uuid not null references public.privacy_requests(id),
 reviewer_id uuid not null references auth.users(id), action text not null check(action in ('consultar','atualizar')),
 created_at timestamptz not null default now()
);
alter table public.legal_documents enable row level security;
alter table public.legal_current enable row level security;
alter table public.legal_events enable row level security;
alter table public.privacy_requests enable row level security;
alter table public.privacy_reviewers enable row level security;
alter table public.privacy_audit enable row level security;
revoke all on public.legal_documents,public.legal_current,public.legal_events,public.privacy_requests,public.privacy_reviewers,public.privacy_audit from public,anon,authenticated;
grant select(id,kind,version,body,effective_on,changes) on public.legal_documents to anon,authenticated;
grant select on public.legal_current to anon,authenticated;
grant select on public.legal_events,public.privacy_requests,public.privacy_reviewers to authenticated;
grant insert(user_id,kind) on public.privacy_requests to authenticated;
create policy current_public on public.legal_current for select to anon,authenticated using(true);
create policy approved_public on public.legal_documents for select to anon,authenticated using(effective_on<=current_date);
create policy own_evidence on public.legal_events for select to authenticated using(user_id=(select auth.uid()));
create policy own_privacy_request on public.privacy_requests for select to authenticated using(user_id=(select auth.uid()));
create policy create_privacy_request on public.privacy_requests for insert to authenticated with check(user_id=(select auth.uid()));
create policy reviewer_own on public.privacy_reviewers for select to authenticated using(user_id=(select auth.uid()));

-- Published versions and evidence must not be edited in place. Retention is an
-- approved DBA procedure, not an app permission.
create function izg_private.prevent_legal_change() returns trigger language plpgsql set search_path='' as $$
begin raise exception 'Registro imutável: crie nova versão ou evento'; end $$;
create trigger immutable_document before update or delete on public.legal_documents for each row execute function izg_private.prevent_legal_change();
create trigger immutable_evidence before update or delete on public.legal_events for each row execute function izg_private.prevent_legal_change();

create function izg_private.legal_ready_subject(p_user uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select p_user is not null and (
 select count(*)=3 and coalesce(bool_and(coalesce((
 select e.action from public.legal_events e
 where e.user_id=p_user and e.document_id=d.id and e.purpose=d.kind and e.action<>'adult_declaration'
 order by e.created_at desc,e.id desc limit 1
 )=case d.kind when 'uso' then 'accept' when 'privacidade' then 'acknowledge' else 'consent' end,false)),false)
 from public.legal_current c join public.legal_documents d on d.id=c.document_id
 where d.kind in ('uso','privacidade','vinculo') and d.effective_on<=current_date
 ) and exists(select 1 from public.legal_events e join public.legal_current c on c.document_id=e.document_id and c.kind='uso' where e.user_id=p_user and e.action='adult_declaration');
$$;
revoke all on function izg_private.legal_ready_subject(uuid) from public,anon,authenticated;
create function public.legal_ready() returns boolean language sql stable security definer set search_path='' as $$
 select izg_private.legal_ready_subject(auth.uid());
$$;
revoke all on function public.legal_ready() from public,anon,authenticated;
grant execute on function public.legal_ready() to authenticated;
-- Serialize per-user changes and lock current version rows to avoid recording
-- a version different from the exact document shown.
create function public.legal_record(p_kind text,p_document uuid,p_action text,p_request uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); active_doc uuid; accepted_doc uuid;
begin
 if u is null or p_request is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null) then return false; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(u::text,0));
 if p_action='revoke' and p_kind='vinculo' then
   select e.document_id into accepted_doc from public.legal_events e where e.user_id=u and e.purpose='vinculo' and e.action='consent' order by e.created_at desc,e.id desc limit 1;
   if accepted_doc is null or accepted_doc<>p_document then return false; end if;
 else
   select c.document_id into active_doc from public.legal_current c join public.legal_documents d on d.id=c.document_id where c.kind=p_kind and d.effective_on<=current_date for share of c;
   if active_doc is null or active_doc<>p_document then return false; end if;
 end if;
 if not ((p_kind='uso' and p_action in ('accept','refuse')) or
 (p_kind='privacidade' and p_action='acknowledge') or
 (p_kind='vinculo' and p_action in ('consent','refuse','revoke')) or
 (p_kind='servico' and p_action in ('accept','refuse') and izg_private.legal_ready_subject(u))) then return false; end if;
 insert into public.legal_events(user_id,document_id,action,purpose,request_id)
 values(u,p_document,p_action,p_kind,p_request) on conflict do nothing;
 return true;
end $$;
revoke all on function public.legal_record(text,uuid,text,uuid) from public,anon,authenticated;
grant execute on function public.legal_record(text,uuid,text,uuid) to authenticated;
create function public.legal_onboard(p_uso uuid,p_privacidade uuid,p_vinculo uuid,p_request uuid,p_adult boolean)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if p_adult is distinct from true then raise exception 'Declaração obrigatória'; end if;
 if not public.legal_record('uso',p_uso,'accept',p_request)
 then raise exception 'Versões ou autorização inválidas'; end if;
 if not public.legal_record('privacidade',p_privacidade,'acknowledge',p_request) then raise exception 'Versões ou autorização inválidas'; end if;
 if not public.legal_record('vinculo',p_vinculo,'consent',p_request) then raise exception 'Versões ou autorização inválidas'; end if;
 insert into public.legal_events(user_id,document_id,action,purpose,request_id) values(auth.uid(),p_uso,'adult_declaration','uso',p_request) on conflict do nothing;
 if not izg_private.legal_ready_subject(auth.uid()) then raise exception 'Versões ou autorização inválidas'; end if;
 return true;
end $$;
revoke all on function public.legal_onboard(uuid,uuid,uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.legal_onboard(uuid,uuid,uuid,uuid,boolean) to authenticated;

-- Fail closed even when someone calls Supabase directly instead of the app.
create policy legal_gate_admin on public.izg_admins as restrictive for select to authenticated using((select public.legal_ready()));
create policy legal_gate_profile on public.member_profiles as restrictive for all to authenticated using((select public.legal_ready())) with check((select public.legal_ready()));
-- Suppress access to withdrawn subjects for routine administrative profile reads.
create function izg_private.profile_subject_ready(p_user uuid) returns boolean language sql stable security definer set search_path='' as $$
 select (p_user=auth.uid() or exists(select 1 from public.izg_admins where user_id=auth.uid())) and izg_private.legal_ready_subject(p_user)
$$;
revoke all on function izg_private.profile_subject_ready(uuid) from public,anon,authenticated;
grant execute on function izg_private.profile_subject_ready(uuid) to authenticated;
create policy profile_subject_gate on public.member_profiles as restrictive for select to authenticated using(izg_private.profile_subject_ready(user_id));
create policy legal_gate_order on public.shop_orders as restrictive for all to authenticated using((select public.legal_ready())) with check((select public.legal_ready()));

-- Privacy access deliberately independent of general onboarding.
create function public.privacy_review_list() returns setof public.privacy_requests
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.privacy_reviewers where user_id=auth.uid()) then raise exception 'Sem autorização'; end if;
 insert into public.privacy_audit(request_id,reviewer_id,action)
 select id,auth.uid(),'consultar' from public.privacy_requests
 order by created_at desc limit 100;
 return query select * from public.privacy_requests order by created_at desc limit 100;
end $$;
revoke all on function public.privacy_review_list() from public,anon,authenticated;
grant execute on function public.privacy_review_list() to authenticated;
create function public.privacy_review_update(p_id uuid,p_status text,p_verified boolean,p_response text,p_retention text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.privacy_reviewers where user_id=auth.uid()) then raise exception 'Sem autorização'; end if;
 update public.privacy_requests set status=p_status,verified_at=case when p_verified then coalesce(verified_at,now()) else verified_at end,
 response=nullif(trim(p_response),''),retention_reason=nullif(trim(p_retention),''),updated_at=now() where id=p_id;
 if not found then return false; end if;
 insert into public.privacy_audit(request_id,reviewer_id,action) values(p_id,auth.uid(),'atualizar');
 return true;
end $$;
revoke all on function public.privacy_review_update(uuid,text,boolean,text,text) from public,anon,authenticated;
grant execute on function public.privacy_review_update(uuid,text,boolean,text,text) to authenticated;
commit;
