import { ArrowUpRight, Smartphone, HeartHandshake } from "lucide-react";
import {getSiteContent} from "@/lib/site-content";
import {whatsappLink,displayedPhone} from "@/lib/institution";
export const ENUVES_URL="https://www.enuv.es/Uy7I8yi";
export const ENUVES_APP="https://play.google.com/store/apps/details?id=com.enuves.tech";
export async function MembershipInstructions(){
 const {texts}=await getSiteContent();
 const contact=whatsappLink("Olá! Gostaria de informações sobre associação ou Dāna.");
 return <section className="shell institution-page">
  <div className="institution-intro"><p className="kicker">{texts.templeName}</p><h1 className="display text-5xl md:text-7xl">{texts.memberTitle}</h1><p>{texts.enuvesIntro}</p>
  <a className="cta" href={ENUVES_URL} target="_blank" rel="noopener noreferrer">{texts.enuvesButton}<ArrowUpRight size={19}/></a></div>
  <div className="institution-panels">
   <article className="institution-panel"><h2 className="display text-3xl">Como se associar</h2><ol className="membership-steps"><li><a className="text-link" href={ENUVES_URL} target="_blank" rel="noopener noreferrer">Acesse o formulário no Enuves.</a></li><li>{texts.enuvesStepData}</li><li>{texts.enuvesStepCategory}</li></ol></article>
   <article className="institution-panel"><Smartphone size={26} aria-hidden="true"/><h2 className="display text-3xl">Aplicativo Enuves</h2><p>{texts.enuvesAppText}</p><a className="text-link" href={ENUVES_APP} target="_blank" rel="noopener noreferrer">Baixar no Google Play <ArrowUpRight size={16}/></a></article>
   <article className="institution-panel"><HeartHandshake size={26} aria-hidden="true"/><h2 className="display text-3xl">Dāna — Generosidade</h2><p>{texts.enuvesDanaText}</p>{contact&&<a className="text-link" href={contact} target="_blank" rel="noopener noreferrer">WhatsApp {displayedPhone()} <ArrowUpRight size={16}/></a>}</article>
  </div><p className="text-sm text-muted mt-6">Você será direcionado ao Enuves, onde o cadastro e as contribuições são realizados. O site do templo não solicita seus dados de associação nesta versão.</p>
 </section>
}
