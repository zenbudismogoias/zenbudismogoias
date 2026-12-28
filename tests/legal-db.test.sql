-- Executar APENAS em banco de homologação isolado e vazio de publicações.
-- Todos os dados são fictícios e a transação é revertida.
begin;
do $$begin
 if exists(select 1 from public.legal_current) then raise exception 'Ambiente deve estar sem publicações'; end if;
end$$;
insert into auth.users(id,email,email_confirmed_at) values
 ('11111111-1111-4111-8111-111111111111','fixture-izg-a@example.invalid',now()),
 ('22222222-2222-4222-8222-222222222222','fixture-izg-b@example.invalid',now());
insert into public.legal_documents(id,kind,version,body,effective_on,changes,approved_at,approval_reference) values
 ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','uso','fixture-1','Texto sintético para teste transacional de uso.',current_date,'Teste',now(),'FIXTURE'),
 ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','privacidade','fixture-1','Texto sintético para teste transacional de privacidade.',current_date,'Teste',now(),'FIXTURE'),
 ('cccccccc-cccc-4ccc-8ccc-cccccccccccc','vinculo','fixture-1','Texto sintético para teste transacional de vínculo.',current_date,'Teste',now(),'FIXTURE'),
 ('dddddddd-dddd-4ddd-8ddd-dddddddddddd','uso','fixture-2','Texto sintético atualizado para teste de versão.',current_date,'Teste',now(),'FIXTURE');
insert into public.legal_current(kind,document_id) values ('uso','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'),('privacidade','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'),('vinculo','cccccccc-cccc-4ccc-8ccc-cccccccccccc');
set local role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',true);
do $$begin
 if public.legal_ready() then raise exception 'Aceite retroativo'; end if;
 begin
  insert into public.member_profiles(user_id,full_name) values(auth.uid(),'Pessoa fictícia');
  raise exception 'Perfil indevidamente criado';
 exception when insufficient_privilege then null; end;
 if not public.legal_record('vinculo','cccccccc-cccc-4ccc-8ccc-cccccccccccc','refuse','33333333-3333-4333-8333-333333333333') then raise exception 'Recusa não registrada'; end if;
 if public.legal_ready() then raise exception 'Recusa ativou conta'; end if;
 if not public.legal_onboard('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','cccccccc-cccc-4ccc-8ccc-cccccccccccc','44444444-4444-4444-8444-444444444444',true) then raise exception 'Ingresso falhou'; end if;
 if not public.legal_ready() then raise exception 'Ingresso não ativou'; end if;
 perform public.legal_onboard('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','cccccccc-cccc-4ccc-8ccc-cccccccccccc','44444444-4444-4444-8444-444444444444',true);
 if (select count(*) from public.legal_events)<>5 then raise exception 'Duplicação'; end if;
 insert into public.member_profiles(user_id,full_name) values(auth.uid(),'Pessoa fictícia');
 if (select count(*) from public.member_profiles)<>1 then raise exception 'Perfil não acessível'; end if;
 insert into public.privacy_requests(user_id,kind) values(auth.uid(),'acesso');
end$$;
reset role;
update public.legal_current set document_id='dddddddd-dddd-4ddd-8ddd-dddddddddddd' where kind='uso';
set local role authenticated;
do $$begin
 if public.legal_ready() then raise exception 'Versão antiga indevidamente aceita'; end if;
 if public.legal_record('uso','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa','accept','55555555-5555-4555-8555-555555555555') then raise exception 'Versão antiga registrada'; end if;
 perform public.legal_onboard('dddddddd-dddd-4ddd-8ddd-dddddddddddd','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb','cccccccc-cccc-4ccc-8ccc-cccccccccccc','66666666-6666-4666-8666-666666666666',true);
 if not public.legal_ready() then raise exception 'Versão nova não aceitou'; end if;
 perform public.legal_record('vinculo','cccccccc-cccc-4ccc-8ccc-cccccccccccc','revoke','77777777-7777-4777-8777-777777777777');
 if public.legal_ready() or (select count(*) from public.member_profiles)<>0 then raise exception 'Revogação não bloqueou'; end if;
 if (select count(*) from public.privacy_requests)<>1 then raise exception 'Revogação bloqueou direitos'; end if;
end$$;
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',true);
do $$begin
 if (select count(*) from public.legal_events)<>0 or (select count(*) from public.privacy_requests)<>0 then raise exception 'RLS cruzado'; end if;
 begin
  perform public.privacy_review_list();
  raise exception 'Sem função de revisão';
 exception when raise_exception then
  if sqlerrm<>'Sem autorização' then raise; end if;
 end;
end$$;
reset role;
select 'OK: ingresso, recusa, versões, idempotência, revogação e isolamento' as result;
rollback;
