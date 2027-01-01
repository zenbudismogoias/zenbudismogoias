# Zen Budismo Goiás

Projeto institucional do Instituto Zen-Budista de Goiás (IZG), com site próprio, loja virtual, apoio à Sangha e futuro painel administrativo.

## Base técnica
- Node.js 24, Next.js, React, TypeScript.
- Tailwind CSS e Lucide.
- Supabase/PostgreSQL, Supabase Auth e Zod.
- Render (conta institucional).

## Desenvolvimento local
No Windows, abra a pasta `C:\projetos\zenbudismogoias` em uma janela separada do VS Code. No menu Terminal > New Terminal, execute um comando por vez:

```powershell
node --version
npm.cmd ci
npm.cmd run dev:local
```

Use Node.js 24. Abra **http://127.0.0.1:3001** (porta diferente da usada por outros projetos). Mantenha o terminal do servidor aberto; `Ctrl+C` encerra o servidor. Se a porta 3001 estiver em uso, feche o servidor anterior ou execute `npm.cmd run dev -- --hostname 127.0.0.1 --port 3002`. O `.cmd` funciona mesmo quando o PowerShell bloqueia os scripts `.ps1`. As páginas públicas funcionam sem banco conectado; a administração exige Supabase de homologação, conta verificada e acesso de administrador. Copie `.env.example` para `.env.local` para configurar o banco de teste. Nunca versione credenciais reais.

Validação: npm run lint, npm run typecheck, npm run build.
Produção: npm start.

No Render, usar serviço Node.js, build npm ci --include=dev && npm run build, start npm start e health check /api/health. O domínio definitivo será configurado após liberação do Registro.br. A indexação permanece desabilitada até revisão.

## Estado da entrega
Site e editor de conteúdo, catálogo, painel de produtos/estoque e estrutura de pedidos e financeiro em desenvolvimento. As migrações de catálogo, CMS, fotos e pedidos foram aplicadas em homologação; produção tem fluxo separado. Os 12 produtos de referência são rascunhos, nenhuma venda foi realizada. Checkout externo é exclusivamente teste e desabilitado por padrão.

Veja [a arquitetura](docs/arquitetura.md) para os próximos módulos e plano de dados.

## WhatsApp, Dāna e pagamentos
Botão de WhatsApp compartilhado no layout, com número institucional confirmado. A página Dāna inclui o conteúdo e os dados de contribuição fornecidos pela comunidade, com Pix copiável e contato para boletos e contribuição mensal.
O SDK Mercado Pago já foi instalado e há um adaptador interno Checkout Pro pela API de Orders, restrito a teste. Há uma API de checkout de teste e webhook preparado, mas não conectado a credenciais reais nem validado ponta a ponta. Configure chaves privadas somente quando o ambiente institucional de teste estiver preparado.

Os dados de contato e contribuição são configurados em variáveis IZG_* no ambiente, e não registrados no código público. O botão global de WhatsApp é exibido quando IZG_WHATSAPP_NUMBER está configurado no formato internacional, com 55 + DDD + número.

## Portal e gestão inicial
Rotas /entrar, /associados e /admin. O acesso depende de Supabase institucional configurado e confirmação de e-mail. A administração exige cadastro explícito na tabela izg_admins, feito por responsável autorizado; ninguém ganha acesso administrativo por registrar sua conta. A migração contém tabelas e RLS do catálogo, estoque e perfil de associados. Ainda faltam configurar credenciais no Render, administrador inicial, fluxo de recuperação de senha, validação de associação, testes com contas de teste e checkout.

## Editor do site
Acesse `/admin/conteudo` com uma conta administrativa verificada. Edite identidade, menu, história, textos de Dāna, loja, associados, agenda, localização, rodapé, título do navegador, mensagens do WhatsApp e imagens. Escolha fotos específicas de abertura, entrada e símbolo; gerencie visibilidade, ordem e legendas. O conteúdo é armazenado no Supabase, não no código. Alterações salvas ficam visíveis no ambiente correspondente sem novo deploy. Credenciais, informações bancárias, segurança e processamento de pagamento continuam controlados fora do editor.

### Primeiro acesso em homologação
- No Supabase de homologação, em Authentication → URL Configuration, permitir os dois callbacks locais exatos: `http://127.0.0.1:3001/auth/confirm` e `http://127.0.0.1:3001/auth/confirm?flow=recovery`. Não alterar os redirecionamentos de produção.
- No ambiente local, configurar URL e chave **publishable** do projeto de homologação, `NEXT_PUBLIC_SITE_URL=http://127.0.0.1:3001` e `IZG_ADMIN_SETUP_EMAIL=zenbudismogoiania@gmail.com` (cadastros públicos fechados). A autorização de administrador é concedida separadamente no banco após confirmação do e-mail, nunca por metadados do cadastro. O formulário restrito não substitui a configuração de políticas de cadastro do próprio Supabase Auth.
- Entrar em `/entrar`, criar o cadastro e confirmar pelo mesmo navegador. Em `/entrar?modo=recuperar`, solicitar recuperação de senha. Em produção, configure envio SMTP institucional, proteção contra abuso e MFA para administração antes da abertura.
- `/admin/dana`: configurar chave Pix, código Pix sem valor fixo e imagem oficial correspondente, transferência e sugestões de valores. A configuração armazena apenas dados públicos, nunca token de API. O QR Code deve ser conferido no banco; o sistema valida o código estático do CNPJ e seu CRC, mas não decodifica a imagem enviada. Não habilite cobrança em ambiente de teste.
- Carrinho local permite vários produtos, revisão, ajuste e remoção; o checkout de teste do provedor permanece limitado a um SKU por pedido até a implementação transacional de carrinho no backend. Nenhum pedido é registrado na simulação local.

### Abrir pelo F5 (VS Code)
1. Abra a pasta do IZG no VS Code (não a pasta de outro projeto).
2. Execute `node scripts/configure-local.mjs <chave-publishable-da-homologacao>` uma vez; o arquivo `.env.development.local` é ignorado pelo Git, e o script desativa credenciais de pagamento e cadastro público no desenvolvimento.
3. Encerre o servidor local anterior com Ctrl+C. Selecione **IZG — Iniciar site local (3001)** no painel Run and Debug (Ctrl+Shift+D) e pressione F5. O site abre no navegador padrão quando o servidor estiver pronto.
4. Encerre a sessão de debug com Shift+F5. A porta 3001 e o Supabase de homologação são exclusivos desta configuração. Não use credenciais de produção.

### Privacidade e ingresso
As minutas e inventário ficam em `docs/lgpd/`. A migração de privacidade deixa todos os documentos sem publicação até aprovação formal. Consulte `docs/lgpd/entrega.md` para telas, testes e pendências. Não use dados reais no ambiente de homologação. GitHub Actions fica desabilitado por padrão: execute testes localmente para preservar a regra de custo zero.
