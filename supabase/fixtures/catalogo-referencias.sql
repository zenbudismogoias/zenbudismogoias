-- Only run manually in the IZG homologation project. Never apply in production.
-- Reference drafts are intentionally unpublished, without prices or stock.
insert into public.shop_products(id,name,description,published) values
('3ce25c5f-4a11-5764-a6ba-cb8accb33c9e','Zafu tradicional','Almofada redonda para a prática de zazen. — validar especificações, preço, estoque e foto antes da publicação.',false),
('af7db1c3-6a09-5fec-b9ad-d57908400193','Kit Zafu e Zabuton','Conjunto de almofada e tapete para a prática sentada. — validar especificações, preço, estoque e foto antes da publicação.',false),
('72588527-dca5-5493-b820-f14eb28af372','Banco de meditação','Banco baixo dobrável de madeira, modelo de referência. — validar especificações, preço, estoque e foto antes da publicação.',false),
('fd0e3c8c-4c1f-5f0f-b02e-82df45efded2','Zafu — modelo 2','Segundo modelo de almofada de meditação, referência a confirmar. — validar especificações, preço, estoque e foto antes da publicação.',false),
('86489dca-43b3-5cb0-a6a2-c67d1c948ee8','Samue','Conjunto de vestuário para a prática. — validar especificações, preço, estoque e foto antes da publicação.',false),
('652182ab-0f1b-5d09-909e-085d94f0ebb9','Conjunto de Ōryōki','Conjunto de tigelas, tecido e colher para refeições na tradição Zen. — validar especificações, preço, estoque e foto antes da publicação.',false),
('d9489ab5-8188-5693-b760-40b49d1460ce','Conjunto para altar','Peças de cerâmica para composição de altar. — validar especificações, preço, estoque e foto antes da publicação.',false),
('a42b1121-9393-5180-b225-cc663e6de7d8','Incenso japonês','Incenso em varetas, embalagem de referência. — validar especificações, preço, estoque e foto antes da publicação.',false),
('36e87f83-d5cd-5ce3-922e-89bf6235be78','O caminho zen','Livro de Eugen Herrigel, edição de referência. — validar especificações, preço, estoque e foto antes da publicação.',false),
('dfb760ac-ddfa-5c55-bcd2-ac3dda0484e8','Caneca Buddha','Caneca estampada com representação do Buddha. — validar especificações, preço, estoque e foto antes da publicação.',false),
('338977ce-54a5-5df3-a8d4-9037aaa39304','Camiseta Buddha','Camiseta com estampa inspirada no Buddha. — validar especificações, preço, estoque e foto antes da publicação.',false),
('a66a88e6-3731-5927-acdd-1ae7d8e62a91','Ecobag Ensō','Bolsa de tecido com círculo de pincelada Zen. — validar especificações, preço, estoque e foto antes da publicação.',false)
on conflict (id) do nothing;
