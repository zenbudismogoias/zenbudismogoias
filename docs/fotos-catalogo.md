# Fotografias iniciais e catálogo de referência

## Comunidade
Foram selecionadas 10 imagens reais fornecidas pela Sangha. A foto de abertura exibe a sala de prática; a galeria mostra comunidade, jardim, altar, encontros e partilha. A entrada foi retocada para facilitar a identificação, com acesso à foto sem retoque. As imagens selecionadas são comprimidas em WebP, com metadados removidos. Os arquivos ZIP originais não são necessários no Git. Em Administração > Conteúdo do site, os responsáveis podem ocultar, reordenar e editar a descrição de cada foto inicial e enviar, editar ou remover fotos adicionais. Fotos de pessoas precisam ter publicação autorizada pela comunidade.

## Loja
Cada uma das 11 referências enviadas na pasta produtos, mais a ecobag identificada na pasta jpg, tem um cadastro de demonstração separado, com uma imagem individual. Quatro imagens são mockups gerados a partir das referências; as demais foram convertidas para WebP, sem alterar o desenho dos itens. Preço e estoque no catálogo demo são fictícios. Para visualizar, execute no PowerShell:
```powershell
$env:IZG_DEMO_CATALOG_ENABLED="true"
npm run dev -- --port 3001
```
A demo é exibida no modo development ou na prévia do Render autorizada, quando IZG_DEMO_CATALOG_ENABLED=true. O catálogo é fictício e não realiza cobranças. Imagens de referência podem ter direitos de terceiros: substitua por fotografias próprias/autorizadas para uso comercial antes de publicar. O arquivo `supabase/fixtures/catalogo-referencias.sql` é uma carga **manual de rascunhos para homologação exclusivamente**; não faz parte das migrações automáticas. Cada produto deve receber preço, variante, estoque e fotografia autorizada antes da venda. Os pagamentos continuam desativados. Nenhuma alteração em produção.
