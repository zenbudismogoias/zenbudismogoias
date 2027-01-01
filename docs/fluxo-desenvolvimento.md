# Fluxo de desenvolvimento IZG

- Trabalhar localmente em develop ou em branches de funcionalidade que partem de develop.
- Validar lint, TypeScript e build com `npm run check`.
- O GitHub Actions também executa `npm run test:smoke` após o build em ambiente isolado. Os testes iniciam um servidor Next.js local, sem banco ou pagamento real, e verificam páginas públicas, navegação, acesso restrito e health check.
- Para executar localmente, use uma cópia sem credenciais reais: configure as mesmas variáveis de teste do workflow, execute `npm run check` e depois `npm run test:smoke`. Não utilize o banco de produção nos testes.
- Enviar alterações para develop e validar em homologação, com dados de teste.
- Abrir pull request de develop para main somente após homologação e autorização de Sarah/IZG.
- A verificação obrigatória a selecionar na proteção de main é **Lint, TypeScript e build** (inclui o passo de testes HTTP). Não fazer merge quando ela falhar.
- Render: `zenbudismogoias-previa` acompanha develop; `zenbudismogoias-prod` acompanha main. Ambos têm auto-deploy desligado. Deploy manual de produção após aprovação.
- Supabase: `zenbudismogoias` é homologação; `zenbudismogoias-prod` é produção. Aplicar migrations versionadas, primeiro em homologação, só depois em produção.
- Não ativar pagamentos reais ou usar dados de associados na homologação.
- Os smoke tests não substituem testes de autenticação real, RLS, estoque, navegador e transações de pagamento em sandbox. Acrescentar estes testes antes de ativar os respectivos recursos.
