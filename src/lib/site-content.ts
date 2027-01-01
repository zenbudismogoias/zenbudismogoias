import "server-only";
import {heroSlidesSchema,defaultHeroSlide,type HeroSlide} from "./hero-photo";
import { cache } from "react";
import { z } from "zod";
import { donationSchema, donationDefaults } from "./donation-config";
import { community } from "./community";
import { bundledGallery, defaultGallerySettings } from "./bundled-gallery";
import { isEntrancePhoto } from "./community-media";
import { isConfigured } from "./supabase/access";
import { createServerSupabase } from "./supabase/server";

export const defaults = {
  templeName:"Templo Yūkō-Ji", instituteName:"Instituto Zen-Budista de Goiás",
  heroLocation:"Soto Zen em Goiânia",
  heroDescription:"Instituto Zen-Budista de Goiás. Um espaço aberto a todas as pessoas que desejam conhecer e vivenciar a prática do Soto Zen.",
  heroButton:"Conheça nossa história", quote:"No Buddha, no Dharma, na Sangha.",
  historyHeading:"Nossa história", historyLead:"Um caminho construído em comunidade.",
  introduction:community.introduction, milestoneYear:"2026", milestoneTitle:"Templo Yūkō-Ji", milestone:community.milestone, invitation:community.invitation,
  galleryHeading:"Nossa Sangha em imagens", galleryEmpty:"Em breve, registros da prática e da vida em comunidade.",
  visitHeading:"Venha praticar conosco", visitIntro:"O templo está de portas abertas a quem deseja conhecer o Zen Budismo. Sua participação não está condicionada a uma contribuição financeira.",
  scheduleHeading:"Agenda semanal de prática", address:community.address, mapUrl:community.mapUrl,
  areasHeading:"Faça parte da comunidade.", shopTitle:"Loja da Sangha", shopDescription:"Conheça os produtos que apoiarão a manutenção do templo.", shopButton:"Visitar a loja",
  danaTitle:"Dāna", danaDescription:"Generosidade e partilha. Ajude a sustentar a prática e o espaço que acolhe a comunidade.", danaButton:"Apoiar o templo",
  memberTitle:"Área dos associados", memberDescription:"Um espaço para acompanhar seu vínculo com o Instituto e manter seu cadastro atualizado.", memberButton:"Acessar minha área",
  danaSubtitle:"Generosidade e partilha",
  danaParagraph1:"Desde os tempos de Shakyamuni Buddha, encontrar o Dharma (os ensinamentos) e a prática depende da generosidade de pessoas que se esforçam no amparo aos templos e à Sangha (a comunidade), para que possam coexistir de forma adequada.",
  danaParagraph2:"Cada momento da nossa existência apoia-se na perfeição de Dāna, a generosidade, de tudo e todos que nos rodeiam e nos antecederam. Por isso, nos ensinamentos do Buddha, ela é a primeira na lista das Perfeições, as Paramitas: Generosidade, Ética, Paciência, Perseverança, Concentração e Sabedoria.",
  danaParagraph3:"O equilíbrio da partilha leva em conta as necessidades do Templo e de quem nele participa. Compreendo que ele existe também por minha causa e que todos os seres que sofrem podem aqui buscar refúgio e se beneficiar.",
  danaShare1:"Ofereço porque deixa o meu coração alegre.",
  danaShare2:"Com maior disponibilidade, ofereço recursos em apoio às atividades do Templo, que possibilitam a participação de outras pessoas com menor margem.",
  danaShare3:"Com menor disponibilidade, ainda assim, consigo colaborar com a comunidade.",
  danaClosing:"Sua contribuição sustentará o Instituto Zen-Budista de Goiás – IZG e o Templo Yūkō-Ji.",
  navContact:"Contato",contactTitle:"Contato",contactIntro:"Entre em contato com a comunidade, tire suas dúvidas e acompanhe nossas atividades.",instagramHandle:"zenbudismogoiania",
  enuvesIntro:"Faça parte da comunidade do Templo Yūkō-Ji. O cadastro de praticantes e associados é realizado pela plataforma Enuves.",enuvesButton:"Quero me associar ao templo",
  enuvesStepData:"Preencha o formulário com seus dados pessoais.",enuvesStepCategory:"Se desejar requerer sua associação, marque a categoria “Associado(a)” e aguarde o contato de confirmação após a análise do cadastro.",
  enuvesAppText:"Faça o download e instale o aplicativo Enuves para acompanhar sua participação na comunidade.",
  membershipDanaText:"Para contribuir com o templo, acesse a página Dāna do nosso site ou fale conosco pelo WhatsApp.",
  enuvesDanaText:"Para doações recorrentes ou esporádicas, utilize as informações da tela inicial da plataforma, no botão “Dana (Generosidade)”. Se preferir, entre em contato pelo WhatsApp para solicitar QR Code, boleto ou verificar outras formas de contribuição.",
  shopEmpty:"O catálogo será disponibilizado após o cadastro e revisão dos produtos.",
  navCommunity:"A comunidade", navDana:"Dāna", navShop:"Loja", navMembers:"Área dos associados",
  footerLocation:"Goiânia, Goiás", footerContact:"Fale conosco", footerDonate:"Apoie a comunidade",
  seoTitle:"Templo Yūkō-Ji | Zen Budismo Goiás", seoDescription:"Templo Yūkō-Ji — Instituto Zen-Budista de Goiás. Comunidade, prática e sustentação do Soto Zen.",
  locationHeading:"Localização", directionsButton:"Como chegar", visitButton:"Planejar minha visita",
  visitMessage:"Olá! Gostaria de conhecer o Templo Yūkō-Ji e saber mais sobre os horários de prática e o endereço.",
  whatsappMessage:"Olá! Gostaria de saber mais sobre a comunidade Zen-Budista de Goiás.",
  donationMethodsTitle:"Formas de contribuição", donationMethodsDescription:"Escolha a forma, o valor e a frequência de acordo com sua disponibilidade. Toda contribuição é voluntária.",
  institutionalDonationIntro:"Escolha como apoiar a manutenção do templo. A prática é aberta a todas as pessoas, independentemente de contribuição.",
  institutionalPixText:"Faça uma contribuição espontânea no valor que desejar, diretamente à conta institucional.",
  institutionalBoletoText:"Para contribuir mensalmente por boleto, faça seu cadastro no Enuves. A equipe do Instituto entrará em contato para organizar a recorrência pela Cora.",
  institutionalCardText:"Para contribuir com cartão de crédito, entre em contato com a comunidade.",
  institutionalMembershipText:"A contribuição mensal é uma das formas de colaborar. O ingresso no quadro social depende de solicitação, participação na comunidade e aprovação da Mesa Diretora, conforme o Estatuto. Também existem formas não financeiras de contribuição, conforme as regras institucionais.",
  donationBoletoDescription:"Converse com a comunidade para solicitar o boleto.",
  donationSingleTitle:"Contribuição única", donationSingleDescription:"Use Pix ou transferência e escolha livremente o valor.",
  donationMonthlyTitle:"Contribuição mensal", donationMonthlyDescription:"Se desejar participar da sustentação do templo mensalmente, fale conosco para combinar a contribuição.",
  donationMonthlyButton:"Quero contribuir mensalmente", donationMonthlyMessage:"Olá! Gostaria de ser um(a) contribuinte mensal da comunidade.",
  donationContactMessage:"Olá! Gostaria de saber mais sobre as formas de contribuição para o Templo Yūkō-Ji.",
  donationContactIntro:"Se esta sugestão de colaboração não for adequada à sua situação, entre em contato pelo nosso",
  donationCancelIntro:"É possível cancelar sua contribuição mensal a qualquer momento, bastando enviar uma notificação para o e-mail",
};
export type TextKey = keyof typeof defaults;
export const labels:Record<TextKey,string> = {
 templeName:"Nome do templo", instituteName:"Nome do Instituto", heroLocation:"Local / tradição", heroDescription:"Texto de abertura", heroButton:"Botão de abertura",quote:"Mensagem do templo",
 historyHeading:"Título da história", historyLead:"Subtítulo da história", introduction:"História – introdução",milestoneYear:"Ano do marco",milestoneTitle:"Título do marco",milestone:"História – marco",invitation:"Convite ao público",
 galleryHeading:"Título da galeria",galleryEmpty:"Mensagem da galeria vazia",visitHeading:"Título da visitação",visitIntro:"Texto de visitação",scheduleHeading:"Título da agenda",address:"Endereço completo",mapUrl:"Link do mapa (HTTPS)",
 areasHeading:"Título dos acessos",shopTitle:"Título da loja",shopDescription:"Descrição da loja na entrada",shopButton:"Botão da loja",danaTitle:"Título de Dāna",danaDescription:"Descrição de Dāna na entrada",danaButton:"Botão de Dāna",memberTitle:"Título da área dos associados",memberDescription:"Descrição dos associados",memberButton:"Botão de associados",
 danaSubtitle:"Subtítulo Dāna",danaParagraph1:"Dāna – primeiro parágrafo",danaParagraph2:"Dāna – segundo parágrafo",danaParagraph3:"Dāna – terceiro parágrafo",danaShare1:"Partilha 1",danaShare2:"Partilha 2",danaShare3:"Partilha 3",danaClosing:"Encerramento Dāna",shopEmpty:"Mensagem de catálogo vazio",
 navContact:"Menu · contato",contactTitle:"Título de contato",contactIntro:"Introdução de contato",instagramHandle:"Instagram (usuário sem @)",enuvesIntro:"Enuves · introdução",enuvesButton:"Enuves · botão de associação",enuvesStepData:"Enuves · preenchimento dos dados",enuvesStepCategory:"Enuves · solicitação de associação",enuvesAppText:"Enuves · aplicativo",enuvesDanaText:"Dāna · orientação na página de contribuições",membershipDanaText:"Associados · orientação para Dāna",
 navCommunity:"Menu · comunidade",navDana:"Menu · Dāna",navShop:"Menu · loja",navMembers:"Menu · associados",
 footerLocation:"Cidade no rodapé",footerContact:"Link de contato no rodapé",footerDonate:"Link para contribuição no rodapé",
 seoTitle:"Título da aba do navegador",seoDescription:"Descrição do site para busca e compartilhamento",
 locationHeading:"Título da localização",directionsButton:"Botão de rotas",visitButton:"Botão para planejar visita",visitMessage:"Mensagem automática · visita",whatsappMessage:"Mensagem automática · WhatsApp",
 institutionalDonationIntro:"Dāna institucional · introdução",institutionalPixText:"Dāna institucional · Pix",institutionalBoletoText:"Dāna institucional · boleto mensal",institutionalCardText:"Dāna institucional · cartão",institutionalMembershipText:"Dāna institucional · associação",donationMethodsTitle:"Título das formas de contribuição",donationMethodsDescription:"Orientação sobre contribuições",donationBoletoDescription:"Orientação sobre boleto",donationSingleTitle:"Título · contribuição única",donationSingleDescription:"Texto · contribuição única",donationMonthlyTitle:"Título · contribuição mensal",donationMonthlyDescription:"Texto · contribuição mensal",donationMonthlyButton:"Botão · contribuição mensal",donationMonthlyMessage:"Mensagem automática · contribuição mensal",donationContactMessage:"Mensagem automática · dúvidas sobre contribuição",donationContactIntro:"Texto de contato em Dāna",donationCancelIntro:"Texto sobre cancelamento de contribuição"
};
const keys=Object.keys(defaults) as TextKey[];
export const textSchema=z.object(Object.fromEntries(keys.map(key=>[key,(key==="mapUrl"?z.url().refine(v=>v.startsWith("https://")):key==="instagramHandle"?z.string().regex(/^[a-zA-Z0-9_.]{1,30}$/):z.string().trim().min(1).max(7000)).default(defaults[key])]) ) as unknown as Record<TextKey,z.ZodType<string>>);
export const scheduleSchema=z.array(z.object({day:z.string().trim().min(1).max(70), title:z.string().trim().min(1).max(150),sessions:z.array(z.object({time:z.string().trim().min(1).max(35),activity:z.string().trim().min(1).max(140)})).min(1).max(12),detail:z.string().trim().max(400).optional(),beginner:z.boolean().optional()})).max(20);
const gallerySettingsSchema=z.array(z.object({id:z.string().refine(id=>bundledGallery.some(photo=>photo.id===id)),enabled:z.boolean(),alt:z.string().trim().min(1).max(200),caption:z.string().max(300),position:z.number().int().min(0).max(10000)})).max(bundledGallery.length).refine(rows=>new Set(rows.map(row=>row.id)).size===rows.length).default(defaultGallerySettings);
const mediaChoice=z.string().max(70).refine(v=>v==="auto"||v==="none"||/^bundled-[a-z0-9-]+$/.test(v)||z.uuid().safeParse(v).success);
const defaultVisuals={hero:"auto",entrance:"auto",symbol:"auto",hiddenUploaded:[] as string[],heroSlides:[] as HeroSlide[]};
const visualsSchema=z.object({hero:mediaChoice,entrance:mediaChoice,symbol:mediaChoice,hiddenUploaded:z.array(z.uuid()).max(500),heroSlides:heroSlidesSchema.default([])}).default(defaultVisuals);
export const contentSchema=z.object({texts:textSchema,schedule:scheduleSchema,gallery:gallerySettingsSchema,visuals:visualsSchema,donations:donationSchema.default(donationDefaults)});
export type EditableContent=z.infer<typeof contentSchema>;
export type Media={id:string;path:string;kind:"gallery"|"logo";alt:string;caption:string;width:number;height:number;position:number;url:string};
export const fallbackContent:EditableContent={texts:defaults,schedule:community.schedule,gallery:defaultGallerySettings,visuals:defaultVisuals,donations:donationDefaults};
function bundledMedia(gallery:EditableContent["gallery"]):Media[]{
 return gallery.flatMap(entry=>{
  const photo=bundledGallery.find(image=>image.id===entry.id);
  if(!photo||!entry.enabled)return [];
  return [{...entry,id:"bundled-"+entry.id,kind:"gallery" as const,path:photo.id+".webp",url:"/media/sangha/"+photo.id+".webp",width:photo.width,height:photo.height}];
 });
}
function chooseVisuals(media:Media[],visuals:EditableContent["visuals"]){
 const gallery=media.filter(m=>m.kind==="gallery");
 const choose=(id:string,items:Media[],fallback:Media|undefined)=>id==="none"?undefined:id==="auto"?fallback:items.find(m=>m.id===id)||fallback;
 const entrancePhoto=choose(visuals.entrance,gallery,gallery.find(isEntrancePhoto));
 const heroCandidates=gallery.filter(m=>m.id!==entrancePhoto?.id);
 const heroPhoto=choose(visuals.hero,heroCandidates,heroCandidates.find(m=>m.id==="bundled-sangha-jardim")||heroCandidates.find(m=>!isEntrancePhoto(m)));
 const selectedSlides=visuals.heroSlides.flatMap(settings=>{
   const photo=heroCandidates.find(m=>m.id===settings.id);
   return photo?[{photo,settings}]:[];
 });
 const autoExtra=visuals.hero==="auto"&&heroPhoto?heroCandidates.find(m=>m.id==="bundled-encontro-sangha"&&m.id!==heroPhoto.id):undefined;
 const heroSlides=selectedSlides.length?selectedSlides:heroPhoto?[{photo:heroPhoto,settings:defaultHeroSlide(heroPhoto.id)},...(autoExtra?[{photo:autoExtra,settings:defaultHeroSlide(autoExtra.id)}]:[])]:[];
 const symbols=media.filter(m=>m.kind==="logo");
 const symbol=choose(visuals.symbol,symbols,symbols[0]);
 return {heroPhoto:heroSlides[0]?.photo,heroSlides,entrancePhoto,logo:visuals.symbol==="none"?null:symbol?.url||"/izg-logo.webp"};
}
export const getSiteContent=cache(async ():Promise<EditableContent & {media:Media[];uploadedMedia:Media[];logo:string|null;configured:boolean;revision:string;heroPhoto:Media|undefined;heroSlides:{photo:Media;settings:HeroSlide}[];entrancePhoto:Media|undefined}>=>{
 const initialMedia=bundledMedia(fallbackContent.gallery);
 const base={...fallbackContent,media:initialMedia,uploadedMedia:[] as Media[],configured:false,revision:"",...chooseVisuals(initialMedia,fallbackContent.visuals)};
 if(!isConfigured())return base;
 try {
  const db=await createServerSupabase();
  const [settings,images]=await Promise.all([db.from("site_content").select("content,updated_at").eq("key","site").maybeSingle(),db.from("site_media").select("id,path,kind,alt,caption,width,height,position").order("position").order("created_at",{ascending:false})]);
  if(settings.error||images.error) return {...base,media:[],heroPhoto:undefined,heroSlides:[],entrancePhoto:undefined};
  const parsed=contentSchema.safeParse(settings.data?.content);
  const uploadedMedia=(images.data||[]).map(row=>({...row,url:db.storage.from("izg-site-media").getPublicUrl(row.path).data.publicUrl})) as Media[];
  const content=parsed.success?parsed.data:fallbackContent;
  const media=[...uploadedMedia.filter(m=>!content.visuals.hiddenUploaded.includes(m.id)),...bundledMedia(content.gallery)].sort((a,b)=>a.position-b.position);
  const chosen=chooseVisuals(media,content.visuals);
  return {...content,media,uploadedMedia,...chosen,configured:true,revision:settings.data?.updated_at||""};
 }catch{return {...base,media:[],heroPhoto:undefined,heroSlides:[],entrancePhoto:undefined};}
});
