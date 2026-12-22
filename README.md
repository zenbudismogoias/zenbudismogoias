# Zen Budismo Goiás

Projeto de desenvolvimento próprio do site do Instituto Zen-Budista de Goiás (IZG), com área institucional e loja virtual.

## Escopo inicial

- Apresentação do Instituto e do templo
- Programação de práticas e atividades
- Loja virtual: catálogo, carrinho, checkout e acompanhamento de pedidos
- Painel administrativo: produtos, estoque e pedidos
- Página de contribuição voluntária à Sangha

## Arquitetura proposta

- Aplicação web: Next.js e TypeScript
- Banco de dados e autenticação: PostgreSQL/Supabase
- Hospedagem: Render
- Pagamentos e frete: a definir após testes e validação institucional

## Ambientes

O desenvolvimento começa em ambiente de testes. A publicação no domínio `zenbudismogoias.org.br` dependerá do registro do domínio, das configurações de produção e da revisão de segurança.

Não inclua chaves de API, credenciais, dados de clientes ou dados financeiros no repositório. Use variáveis de ambiente e mantenha as configurações de produção separadas.
