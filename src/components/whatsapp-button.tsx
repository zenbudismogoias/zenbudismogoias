import { MessageCircle } from "lucide-react";
import { getSiteContent } from "@/lib/site-content";
import { whatsappLink } from "@/lib/institution";
export async function WhatsAppButton() {
  const {texts}=await getSiteContent();
  const href=whatsappLink(texts.whatsappMessage);
  if (!href) return null;
  return <a href={href} target="_blank" rel="noopener noreferrer" aria-label="Fale conosco pelo WhatsApp (abre em nova aba)" className="whatsapp-float fixed bottom-5 right-5 z-40 inline-flex min-h-14 items-center gap-2.5 rounded-full bg-[#1e6c46] px-4 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-[#185638] md:bottom-7 md:right-7"><MessageCircle size={23} aria-hidden="true"/><span>WhatsApp</span></a>;
}
