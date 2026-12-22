# Zen Budismo Goiás

Projeto institucional do Instituto Zen-Budista de Goiás (IZG), com site próprio, loja virtual, apoio à Sangha e futuro painel administrativo.

## Base técnica
- Node.js 24, Next.js, React, TypeScript.
- Tailwind CSS e Lucide.
- Supabase/PostgreSQL, Supabase Auth e Zod.
- Render (conta institucional).

## Desenvolvimento local
Execute npm ci e npm run dev. Abra http://localhost:3000. As páginas de apresentação funcionam sem banco conectado. Copie .env.example para .env.local apenas quando conectar o Supabase institucional. Nunca versione credenciais reais.

Validação: npm run lint, npm run typecheck, npm run build.
Produção: npm start.

No Render, usar serviço Node.js, build npm ci --include=dev && npm run build, start npm start e health check /api/health. O domínio definitivo será configurado após liberação do Registro.br. A indexação permanece desabilitada até revisão.

## Estado da entrega
Navegação e visual iniciais, páginas preliminares e configuração de acesso ao Supabase sem credenciais. Loja e doações ainda não processam transações. Nenhuma migração aplicada ou serviço Render criado nesta fase.

Veja [a arquitetura](docs/arquitetura.md) para os próximos módulos e plano de dados.

## WhatsApp, Dāna e pagamentos
Botão de WhatsApp compartilhado no layout, com número institucional confirmado. A página Dāna inclui o conteúdo e os dados de contribuição fornecidos pela comunidade, com Pix copiável e contato para boletos e contribuição mensal.
O SDK Mercado Pago já foi instalado e há um adaptador interno Checkout Pro pela API de Orders, restrito a teste. Não foi conectado a uma conta, não há checkout público nem webhook ativo. Configure chaves privadas somente quando o ambiente institucional de teste estiver preparado.

Os dados de contato e contribuição são configurados em variáveis IZG_* no ambiente, e não registrados no código público. O botão global de WhatsApp é exibido quando IZG_WHATSAPP_NUMBER está configurado no formato internacional, com 55 + DDD + número.

## Portal e gestão inicial
Rotas /entrar, /associados e /admin. O acesso depende de Supabase institucional configurado e confirmação de e-mail. A administração exige cadastro explícito na tabela izg_admins, feito por responsável autorizado; ninguém ganha acesso administrativo por registrar sua conta. A migração contém tabelas e RLS do catálogo, estoque e perfil de associados. Ainda faltam configurar credenciais no Render, administrador inicial, fluxo de recuperação de senha, validação de associação, testes com contas de teste e checkout.
