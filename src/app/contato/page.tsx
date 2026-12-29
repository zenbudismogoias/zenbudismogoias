import type {Metadata} from "next";
import {Camera,MessageCircle,Mail,MapPin,ArrowUpRight} from "lucide-react";
import {getSiteContent} from "@/lib/site-content";
import {institution,displayedPhone,whatsappLink} from "@/lib/institution";
export const metadata:Metadata={title:"Contato"};
export default async function Contato(){
 const {texts}=await getSiteContent();
 const channels=[
  {title:"Instagram",detail:"@"+texts.instagramHandle,href:"https://www.instagram.com/"+texts.instagramHandle+"/",Icon:Camera,action:"Acompanhar"},
  {title:"WhatsApp",detail:displayedPhone(),href:whatsappLink(texts.whatsappMessage),Icon:MessageCircle,action:"Conversar"},
  {title:"E-mail",detail:institution.email,href:"mailto:"+institution.email,Icon:Mail,action:"Enviar mensagem"},
 ];
 return <section className="shell institution-page"><div className="institution-intro"><p className="kicker">{texts.templeName}</p><h1 className="display text-5xl md:text-7xl">{texts.contactTitle}</h1><p>{texts.contactIntro}</p></div>
 <div className="institution-panels contact-panels">{channels.filter(c=>c.href).map(({title,detail,href,Icon,action})=><article key={title} className="institution-panel"><Icon size={26} aria-hidden="true"/><h2 className="display text-3xl">{title}</h2><p className="break-words">{detail}</p><a className="text-link" href={href!} target={title==="E-mail"?undefined:"_blank"} rel="noopener noreferrer">{action} <ArrowUpRight size={16}/></a></article>)}</div>
 <div className="institution-panel mt-6"><MapPin size={26} aria-hidden="true"/><h2 className="display text-3xl">Onde estamos</h2><address className="not-italic">{texts.address}</address><a href={texts.mapUrl} target="_blank" rel="noopener noreferrer" className="text-link">{texts.directionsButton} <ArrowUpRight size={16}/></a></div></section>
}
