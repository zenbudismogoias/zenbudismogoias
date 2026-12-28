# Fluxo de desenvolvimento IZG

- Trabalhar localmente em develop ou em branches de funcionalidade que partem de develop.
- Validar lint, TypeScript e build com npm run check.
- Enviar alterações para develop e validar em homologação, com dados de teste.
- Abrir pull request de develop para main somente após homologação e autorização de Sarah/IZG.
- Não executar deploy de produção a partir de develop. Não ativar pagamentos reais ou usar dados de associados na homologação.
- A configuração efetiva da proteção de main, a separação dos bancos e o Render de produção devem ser verificadas no painel de cada serviço.
