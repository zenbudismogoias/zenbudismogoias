import {LegalLinks} from "./legal-links";
import Link from "next/link";
import {getSiteContent} from "@/lib/site-content";
import {contactLink} from "@/lib/institution";
export async function SiteFooter() {
  const {texts}=await getSiteContent();
  return <footer className="border-t border-[var(--line)]"><div className="shell flex flex-wrap justify-between gap-8 pb-24 pt-9 text-sm">
    <div><p className="font-display text-xl">{texts.instituteName}</p><p className="text-muted">{texts.templeName} · {texts.footerLocation}</p></div>
    <div className="flex flex-col gap-1">{contactLink("Olá! Gostaria de conhecer a comunidade.") && <a className="text-link" href={contactLink("Olá! Gostaria de conhecer a comunidade.")!}>{texts.footerContact}</a>}<Link className="text-link" href="/dana">{texts.footerDonate}</Link></div>
  <LegalLinks/></div></footer>;
}
