// The photographs and prices below are for review only, never proof of actual stock.
export const demoCatalog = [
  { slug:"zafu", draftId:"3ce25c5f-4a11-5764-a6ba-cb8accb33c9e", name:"Zafu tradicional", category:"Meditação", description:"Almofada redonda para a prática de zazen.", price:12900, stock:5, width:627, height:627, illustrative:true },
  { slug:"zafu-zabuton", draftId:"af7db1c3-6a09-5fec-b9ad-d57908400193", name:"Kit Zafu e Zabuton", category:"Meditação", description:"Conjunto de almofada e tapete para a prática sentada.", price:21900, stock:3, width:627, height:627, illustrative:true },
  { slug:"banco-meditacao", draftId:"72588527-dca5-5493-b820-f14eb28af372", name:"Banco de meditação", category:"Meditação", description:"Banco baixo dobrável de madeira, modelo de referência.", price:14900, stock:4, width:627, height:627, illustrative:true },
  { slug:"zafu-modelo-2", draftId:"fd0e3c8c-4c1f-5f0f-b02e-82df45efded2", name:"Zafu — modelo 2", category:"Meditação", description:"Segundo modelo de almofada de meditação, referência a confirmar.", price:9900, stock:2, width:272, height:385 },
  { slug:"samue", draftId:"86489dca-43b3-5cb0-a6a2-c67d1c948ee8", name:"Samue", category:"Vestuário", description:"Conjunto de vestuário para a prática.", price:26900, stock:3, width:340, height:507 },
  { slug:"oryoki", draftId:"652182ab-0f1b-5d09-909e-085d94f0ebb9", name:"Conjunto de Ōryōki", category:"Rituais e utensílios", description:"Conjunto de tigelas, tecido e colher para refeições na tradição Zen.", price:18900, stock:4, width:627, height:627, illustrative:true },
  { slug:"kit-altar", draftId:"d9489ab5-8188-5693-b760-40b49d1460ce", name:"Conjunto para altar", category:"Rituais e utensílios", description:"Peças de cerâmica para composição de altar.", price:15900, stock:2, width:327, height:511 },
  { slug:"incenso", draftId:"a42b1121-9393-5180-b225-cc663e6de7d8", name:"Incenso japonês", category:"Rituais e utensílios", description:"Incenso em varetas, embalagem de referência.", price:3800, stock:12, width:670, height:900 },
  { slug:"livro-caminho-zen", draftId:"36e87f83-d5cd-5ce3-922e-89bf6235be78", name:"O caminho zen", category:"Livros", description:"Livro de Eugen Herrigel, edição de referência.", price:4500, stock:5, width:634, height:900 },
  { slug:"caneca-buddha", draftId:"dfb760ac-ddfa-5c55-bcd2-ac3dda0484e8", name:"Caneca Buddha", category:"Presentes", description:"Caneca estampada com representação do Buddha.", price:5900, stock:8, width:900, height:846 },
  { slug:"camiseta-buddha", draftId:"338977ce-54a5-5df3-a8d4-9037aaa39304", name:"Camiseta Buddha", category:"Vestuário", description:"Camiseta com estampa inspirada no Buddha.", price:8900, stock:0, width:600, height:900 },
  { slug:"ecobag-enso", draftId:"a66a88e6-3731-5927-acdd-1ae7d8e62a91", name:"Ecobag Ensō", category:"Presentes", description:"Bolsa de tecido com círculo de pincelada Zen.", price:4900, stock:6, width:637, height:482 },
] as const;

export function demoProductImage(product:(typeof demoCatalog)[number]){
  return {url:`/media/catalogo-demo/${product.slug}.webp`,alt:`${product.name} — imagem ilustrativa de referência`,width:product.width,height:product.height};
}
