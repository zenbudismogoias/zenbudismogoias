# Padrões de engenharia e produto — IZG

## Frontend
- Next.js App Router, React, TypeScript e Tailwind são adequados. Não adicionar frameworks redundantes.
- Skills já versionadas: frontend-design, web-design-guidelines, shadcn, vercel-react-best-practices, vercel-composition-patterns, izg-design-system e izg-cards.
- Usar tipografia, espaçamento, contraste, foco visível, navegação por teclado, estados vazios úteis e dispositivos pequenos como critérios de revisão. Fotos reais autorizadas, otimizadas, com descrição, sem distorção. Textos e galeria no CMS.
- Próximo passo: revisão visual desktop/mobile e testes de acessibilidade com Playwright/axe; adicionar dependências só quando necessário.

## Loja e Dāna
- Catálogo, categorias, variantes, SKU, preço em centavos, estoque por movimento auditável atômico; imagem de capa gerenciável. Aplicar a migração de imagens primeiro em homologação.
- Próximos módulos: carrinho, pedido, reserva de estoque com expiração, endereço/entrega, pagamento e status de pedido independentes, conciliação, cancelamento e devolução. O servidor calcula preços e disponibilidade. Não confiar em valores do navegador.
- Cora e Mercado Pago aguardam autorização institucional. Preferir checkout hospedado/tokenizado do provedor; nunca armazenar número de cartão ou CVV. Webhooks verificados, idempotentes e auditados; nenhum pagamento real em homologação.
- Pix: somente QR e copia/cola emitidos ou confirmados pelo banco para o mesmo recebedor. Não inventar o código. Valores e frequência de doação voluntários.
- Catálogo demo: definir IZG_DEMO_CATALOG_ENABLED=true em .env.local e executar npm run dev. Também pode ser habilitado no Render de homologação do IZG (URL e banco de teste verificados); não escreve no banco nem cobra.

## Portal de associados
- Interface original, não uma cópia de outro software. Etapas: cadastro/login, aprovação pelo instituto, perfil, eventos e inscrições, contribuições, comunicação e relatórios administrativos.
- Supabase Auth e RLS, acesso por menor privilégio, administrador separado de associado. Separar permissões financeiras, conteúdo e cadastro; logs de auditoria. Testar que associados não conseguem ler registros alheios nem alterar seu próprio status.
- Minimizar dados, consentimento para uso de imagens, política de retenção e privacidade, exportação e exclusão conforme requisitos aplicáveis, backup e restauração testada.

## Fluxo de desenvolvimento
- Trabalhar em develop/branches de funcionalidade. Validar localmente e em homologação com dados fictícios. Revisar PR e CI antes da main. Produção com aprovação, sem migrações automáticas.
- Não misturar credenciais, projetos ou bases reais do IZG e da Impnex.
