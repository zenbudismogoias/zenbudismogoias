# Arquitetura do IZG

## Isolamento
- GitHub: zenbudismogoias/zenbudismogoias.
- Supabase: projeto institucional zenbudismogoias.
- Render: workspace da conta institucional.
- Não reutilizar credenciais, tabelas, buckets ou serviços do Impnex.

## Camadas
- Next.js App Router, React e TypeScript: interface e rotas de servidor.
- Tailwind CSS, tokens CSS e Lucide: design responsivo e acessível.
- Supabase/PostgreSQL: dados, autenticação e armazenamento; Zod para validação.
- Render: serviço Node.js, deploy GitHub, health check /api/health.
- Pagamentos: gateway a definir; não armazenar dados de cartões.

## Módulos planejados
- Institucional: páginas, calendário, informações, contato.
- Catálogo: categorias, produtos, variantes, imagens, preços.
- Carrinho: itens, quantidades, cálculo no servidor.
- Pedidos: itens, estados, endereço e entrega.
- Pagamentos: criação no servidor, webhook autenticado e idempotente.
- Estoque: reservas e movimentações transacionais.
- Administração: login, papéis, CRUD e auditoria.
- Contribuições: divulgação e integração financeira após escolha.

## Dados (proposta, não aplicada)
- categories, products, product_variants, product_images: publicação controlada, preço em centavos BRL, SKU único.
- profiles, roles: vínculo com Supabase Auth; papéis administrados no servidor.
- orders, order_items: snapshots de descrição/preço, status, timestamps.
- payments, payment_events: identificador do gateway e idempotência.
- inventory_movements: movimentações rastreáveis.
- events, pages: conteúdo institucional.
- RLS habilitada antes de exposição. Pedidos visíveis somente a titular e equipe autorizada. Admin não depende de flag editável pelo usuário.
- Minimizar dados pessoais e definir retenção antes de produção; sem cartões ou chaves privilegiadas em tabelas públicas.

## Fases
1. Base técnica, navegação e design inicial.
2. Identidade visual e conteúdo reais, catálogo e painel de produtos.
3. Migrações versionadas, autenticação, RLS e testes de acesso.
4. Checkout, frete, pagamentos, estoque e segurança.
5. Prévia Render, revisão institucional, domínio definitivo e indexação.

A base não está pronta para vender ou receber pagamentos. Não há catálogo fictício, credenciais ou transações ativas.

## Mercado Pago
- SDK oficial Node.js instalado; Checkout Pro pela API de Orders, usando preço calculado no servidor e chave de idempotência por tentativa.
- Módulo privado de criação e consulta de order de teste; bloqueio por padrão, sem rota pública de cobrança.
- Conta e credenciais de teste do IZG devem ser configuradas por variáveis de ambiente privadas; nenhuma chave no GitHub.
- Próximos passos: persistência e autenticação dos pedidos, retorno do checkout, validação da assinatura do webhook, conciliação com consulta à API, testes de sandbox, revisão de segurança e ativação de produção.
- A compra na loja e doações são fluxos distintos; o adaptador não cria doações ou cobranças recorrentes automaticamente.
