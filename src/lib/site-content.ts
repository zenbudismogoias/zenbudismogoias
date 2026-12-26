import "server-only";
import { cache } from "react";
import { z } from "zod";
import { community } from "./community";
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
  shopEmpty:"O catálogo será disponibilizado após o cadastro e revisão dos produtos.",
};
export type TextKey = keyof typeof defaults;
export const labels:Record<TextKey,string> = {
 templeName:"Nome do templo", instituteName:"Nome do Instituto", heroLocation:"Local / tradição", heroDescription:"Texto de abertura", heroButton:"Botão de abertura",quote:"Mensagem do templo",
 historyHeading:"Título da história", historyLead:"Subtítulo da história", introduction:"História – introdução",milestoneYear:"Ano do marco",milestoneTitle:"Título do marco",milestone:"História – marco",invitation:"Convite ao público",
 galleryHeading:"Título da galeria",galleryEmpty:"Mensagem da galeria vazia",visitHeading:"Título da visitação",visitIntro:"Texto de visitação",scheduleHeading:"Título da agenda",address:"Endereço completo",mapUrl:"Link do mapa (HTTPS)",
 areasHeading:"Título dos acessos",shopTitle:"Título da loja",shopDescription:"Descrição da loja na entrada",shopButton:"Botão da loja",danaTitle:"Título de Dāna",danaDescription:"Descrição de Dāna na entrada",danaButton:"Botão de Dāna",memberTitle:"Título da área dos associados",memberDescription:"Descrição dos associados",memberButton:"Botão de associados",
 danaSubtitle:"Subtítulo Dāna",danaParagraph1:"Dāna – primeiro parágrafo",danaParagraph2:"Dāna – segundo parágrafo",danaParagraph3:"Dāna – terceiro parágrafo",danaShare1:"Partilha 1",danaShare2:"Partilha 2",danaShare3:"Partilha 3",danaClosing:"Encerramento Dāna",shopEmpty:"Mensagem de catálogo vazio"
};
const keys=Object.keys(defaults) as TextKey[];
export const textSchema=z.object(Object.fromEntries(keys.map(key=>[key,key==="mapUrl"?z.url().refine(v=>v.startsWith("https://")):z.string().trim().min(1).max(7000)]) ) as unknown as Record<TextKey,z.ZodType<string>>);
export const scheduleSchema=z.array(z.object({day:z.string().trim().min(1).max(70), title:z.string().trim().min(1).max(150),sessions:z.array(z.object({time:z.string().trim().min(1).max(35),activity:z.string().trim().min(1).max(140)})).min(1).max(12),detail:z.string().trim().max(400).optional(),beginner:z.boolean().optional()})).max(20);
export const contentSchema=z.object({texts:textSchema,schedule:scheduleSchema});
export type EditableContent=z.infer<typeof contentSchema>;
export type Media={id:string;path:string;kind:"gallery"|"logo";alt:string;caption:string;width:number;height:number;position:number;url:string};
export const fallbackContent:EditableContent={texts:defaults,schedule:community.schedule};
export const getSiteContent=cache(async ():Promise<EditableContent & {media:Media[];logo:string;configured:boolean}>=>{
 const base={...fallbackContent,media:[],logo:"/izg-logo.webp",configured:false};
 if(!isConfigured())return base;
 try {
  const db=await createServerSupabase();
  const [settings,images]=await Promise.all([db.from("site_content").select("content").eq("key","site").maybeSingle(),db.from("site_media").select("id,path,kind,alt,caption,width,height,position").order("position").order("created_at",{ascending:false})]);
  if(settings.error||images.error) return base;
  const parsed=contentSchema.safeParse(settings.data?.content);
  const media=(images.data||[]).map(row=>({...row,url:db.storage.from("izg-site-media").getPublicUrl(row.path).data.publicUrl})) as Media[];
  return {...(parsed.success?parsed.data:fallbackContent),media,logo:media.find(m=>m.kind==="logo")?.url||base.logo,configured:true};
 }catch{return base;}
});
