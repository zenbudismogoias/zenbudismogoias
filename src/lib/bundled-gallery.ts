export const bundledGallery = [
  {id:"sala-zazen",alt:"Sala de prática com altar e almofada de meditação",caption:"Um espaço dedicado à prática.",width:680,height:382},
  {id:"sangha-jardim",alt:"Praticantes do Zen reunidos ao ar livre",caption:"Nossa Sangha",width:680,height:510},
  {id:"jardim-templo",alt:"Jardim com caminho e varanda do espaço de prática",caption:"O jardim do templo",width:680,height:383},
  {id:"altar",alt:"Altar com imagem do Buddha, vela e flores",caption:"Altar de prática",width:680,height:393},
  {id:"pratica-zazen",alt:"Mãos de praticante em postura de meditação sentada",caption:"Zazen",width:900,height:1200},
  {id:"encontro-sangha",alt:"Grupo de praticantes reunido em um salão",caption:"Encontros da Sangha",width:1200,height:675},
  {id:"sala-pratica",alt:"Almofadas de meditação organizadas na sala de prática",caption:"Sala de prática",width:287,height:510},
  {id:"partilha",alt:"Mesa com alimentos e utensílios preparados para a comunidade",caption:"Partilha",width:900,height:1200},
  {id:"caminho-templo",alt:"Caminho interno entre plantas e árvores",caption:"Caminhos do templo",width:900,height:1200},
  {id:"entrada",alt:"Entrada do templo, portão preto e muro coberto de vegetação",caption:"Entrada do templo · imagem tratada",width:547,height:497},
] as const;

export const defaultGallerySettings=bundledGallery.map((photo,index)=>({
 id:photo.id, enabled:true, alt:photo.alt as string, caption:photo.caption as string, position:100+index,
}));
