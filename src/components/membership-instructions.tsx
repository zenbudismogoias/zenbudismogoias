import { ArrowRight, ArrowUpRight, Smartphone, HeartHandshake, MessageCircle } from "lucide-react";
import Link from "next/link";
import {getSiteContent} from "@/lib/site-content";
import {whatsappLink,displayedPhone} from "@/lib/institution";
export const ENUVES_URL="https://www.enuv.es/Uy7I8yi";
export const ENUVES_APP="https://play.google.com/store/apps/details?id=com.enuves.tech";
export async function MembershipInstructions(){
 const {texts}=await getSiteContent();
 const contact=whatsappLink(texts.donationContactMessage);
 return <section className="shell institution-page">
  <div className="institution-intro"><p className="kicker">{texts.templeName}</p><h1 className="display text-5xl md:text-7xl">{texts.memberTitle}</h1><p>{texts.enuvesIntro}</p>
  <a className="cta" href={ENUVES_URL} target="_blank" rel="noopener noreferrer">{texts.enuvesButton}<ArrowUpRight size={19}/></a></div>
  <div className="institution-panels">
   <article className="institution-panel"><h2 className="display text-3xl">Como se associar</h2><ol className="membership-steps"><li><a className="text-link" href={ENUVES_URL} target="_blank" rel="noopener noreferrer">Acesse o formulário no Enuves.</a></li><li>{texts.enuvesStepData}</li><li>{texts.enuvesStepCategory}</li></ol></article>
   <article className="institution-panel"><Smartphone size={26} aria-hidden="true"/><h2 className="display text-3xl">Aplicativo Enuves</h2><p>{texts.enuvesAppText}</p><a className="text-link" href={ENUVES_APP} target="_blank" rel="noopener noreferrer">Baixar no Google Play <ArrowUpRight size={16}/></a></article>
   <article className="institution-panel membership-dana"><HeartHandshake size={26} aria-hidden="true"/><h2 className="display text-3xl">{texts.danaTitle} — Generosidade</h2><p>{texts.membershipDanaText}</p><div className="membership-dana-actions"><Link className="cta" href="/dana">Acessar Dāna <ArrowRight size={18} aria-hidden="true"/></Link>{contact&&<a className="membership-whatsapp" href={contact} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true"/> WhatsApp {displayedPhone()} <ArrowUpRight size={15} aria-hidden="true"/></a>}</div></article>
  </div>
 </section>
}
