# Operação da loja IZG (homologação)

## Painel administrativo
- Login normal, com distinção da função por `izg_admins` (UUID associado à conta previamente verificada, não por e-mail enviado pelo navegador). Usuário comum acessa seu cadastro e pedidos; administrador vai para `/admin`.
- `/admin`: categorias, cadastro e edição do produto/foto, variações, preços e SKUs, entradas e saídas auditadas do estoque, publicação. Um produto em rascunho não aparece na loja pública.
- `/admin/financeiro`: vendas confirmadas, unidades por produto, receitas brutas, líquido informado pelo Mercado Pago, deduções, despesas registradas, saldo de teste, pedidos em revisão, estoque reservado e situação da retirada. Totais agregados no banco; as tabelas recentes são limitadas.

## Compra
- Cada produto publicado e disponível recebe uma ação Comprar, escolha de variante e quantidade. A API valida o usuário, origem, disponibilidade e preço no servidor e cria um pedido imutável sob lock. Só é permitida a retirada no templo nesta fase.
- O Mercado Pago Checkout Pro de teste recebe o total calculado no banco. O site nunca coleta número do cartão, CVV ou validade. A URL de pagamento é aberta no provedor. O retorno do navegador não comprova pagamento.
- Webhook assinado, consulta de pagamento autenticada, validação de referência, moeda, ambiente e valor, idempotência e transação de estoque. Pagamentos divergentes, estornos ou contestações vão para conferência manual. Não há estorno ou reconciliação bancária automática. A mesma referência não cria novamente uma preferência; se a chamada for incerta, o pedido fica para conferência.
- Estoque reservado enquanto o pedido espera pagamento; soma das reservas nunca supera o físico. A confirmação reduz ambos em uma transação. O administrador pode liberar uma reserva expirada de teste após conferir no provedor. Um pagamento tardio em reserva cancelada entra em revisão, sem liberar venda ou reduzir estoque novamente.
- A compra é limitada inicialmente a uma variante por pedido, sem carrinho multitem, frete, cupons, emissão fiscal ou entrega. O saldo mostrado não é lucro contábil. O módulo precisa de validação real de sandbox, de taxas, de cancelamentos, de conciliação e segurança antes de produção.

## Configuração
1. Aprovar e instalar a migração `20261228190000_shop_orders.sql` exclusivamente no Supabase de homologação do IZG. Nenhuma alteração de produção.
2. Criar e confirmar a conta individual de Sarah via Auth, identificar o UUID verificado e conceder acesso na tabela `izg_admins` via administrador autorizado. Nunca criar admin automaticamente a partir de cadastro público. Ativar MFA antes de uso real.
3. Local: `IZG_DEMO_CATALOG_ENABLED=true`, `npm run dev -- --port 3001`. Mostra os itens e simula quantidade e total sem criar pedido. Para apresentação, o mesmo flag pode ser ativado somente na prévia Render do IZG, com URL e Supabase de homologação verificados. Desative o flag para testar o catálogo cadastrado no banco; nunca ative pagamentos reais durante a apresentação.
4. Na homologação, só após autorização de pagamentos, configurar HTTPS, `IZG_STORE_ENV=homologacao`, `MERCADO_PAGO_TEST_ENABLED=true`, token TEST e segredo do webhook, chave privada do Supabase de homologação. Não colocar segredos no Git, não ativar no ambiente de produção. Confirmar compatibilidade do sandbox Checkout Pro e assinatura de webhook. A integração atual bloqueia qualquer URL Supabase diferente da homologação do IZG e qualquer token sem prefixo TEST-.
5. Validar ponta a ponta: autorização de admin e cliente, acesso cruzado negado, dois compradores disputando última unidade, preços adulterados, repetição de pedido/notificação, pagamento recusado e aprovado, expiração, alteração de preços sem alterar histórico, atraso/estorno. Nenhum pagamento real até aprovação institucional e revisão da integração.
