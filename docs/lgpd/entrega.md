# Entrega e uso em desenvolvimento — 28/12/2026

- Páginas: /legal/uso, /legal/privacidade, /legal/servico, /legal/vinculo e download TXT da versão vigente; links no rodapé, ingresso e conta.
- /entrar: resumo, caixas desmarcadas, verificação prévia de versões; confirmação após e-mail em /ingresso (aceite, ciência, consentimento específico e maioridade). Recusar dá acesso ao canal de privacidade e opção de sair; mudança de versão bloqueia ingresso até novo aceite.
- /privacidade pública; /privacidade/meus-dados: pedido, protocolo, histórico, download do texto registrado, revogar, solicitar encerramento. /admin/privacidade: revisão por função independente, consulta auditada, verificação e resposta.
- Checkout de teste: documento de serviço antes de pagar, versão validada no servidor, sem campo cartão, payload estrito; não habilita produção.
- Mapa: link externo em vez de iframe automático. Não instala analytics nem captura de sessão.
- Migração supabase/migrations/20261229100000_legal_privacy.sql; sem publicação e sem usuários reais. Aplicada somente em homologação IZG. Não aplicar à produção antes de aprovação.
- Minutas em docs/lgpd; modo dev exibe claramente sem vigência; demais ambientes mostram aviso até publicação aprovada.
- Testes locais npm run check + npm run test:smoke: 27 testes aprovados, lint, TypeScript, build OK. tests/legal-db.test.sql executado em homologação numa transação reversível: recusa, versão antiga, novo aceite, idempotência, revogação, isolamento por conta e bloqueio antes de aceite. Nenhum usuário, documento ou evento fictício permaneceu. Não foi feito teste E2E com e-mail, checkout ativo ou leitor de tela; card marker testado somente checkout desabilitado.
- Próximos passos: ver inventário-e-pendencias.md e incidentes.md. Não publicar ou testar com dados reais até revisão jurídica e requisitos técnicos.
- Regra financeira: GitHub Actions sem gatilhos automáticos em develop; job manual condicionado a repositório público, runner padrão e variável IZG_FREE_CI_APPROVED=true, que deve permanecer ausente. Sem cache/artefatos adicionados, até 10 min caso futuramente autorizado. Testes locais sem gasto de minutos. Verificar orçamento $0 com bloqueio de uso nas configurações de cobrança, inclusive outros workflows/branches (não verificado a partir deste acesso); não abrir PR ou executar Actions antes dessa confirmação. Runner padrão público é gratuito segundo https://docs.github.com/en/billing/concepts/product-billing/github-actions, mas não assumir que toda a conta é gratuita. Produção, branch main e Render não alterados.

Para validar localmente no VS Code:
1. Atualizar develop por git pull --ff-only. Encerrar execução anterior da porta 3001; usar F5 com configuração local ou npm.cmd run dev:local.
2. Abrir http://127.0.0.1:3001/legal/privacidade e demais páginas. Não cadastrar dados reais.
3. Executar npm.cmd run check e npm.cmd run test:smoke localmente (sem Actions).
4. Para opt-out da telemetria da CLI Next.js: no PowerShell, $env:NEXT_TELEMETRY_DISABLED="1" antes de executar comandos.

### Exceção temporária de desenvolvimento
Apenas a conta institucional previamente autorizada no Supabase de homologação pode ingressar sem documentos, após confirmação do e-mail. A migração cria a lista interna vazia; a autorização é configurada separadamente somente no banco de testes. Não há aceite retroativo nem abertura de cadastros públicos. Antes de testar com associados reais, desabilitar a exceção (`update izg_private.test_access set enabled=false;` no banco de homologação), revisar funções e aprovar documentos. A produção permanece sem exceção.
