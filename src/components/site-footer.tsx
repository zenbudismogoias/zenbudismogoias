import {institutionalMode} from "@/lib/test-access";
import {LegalLinks} from "./legal-links";
import Link from "next/link";
import {getSiteContent} from "@/lib/site-content";

export async function SiteFooter() {
  const {texts}=await getSiteContent();
  return <footer className="border-t border-[var(--line)]"><div className="shell flex flex-wrap justify-between gap-8 pb-24 pt-9 text-sm">
    <div><p className="font-display text-xl">{texts.instituteName}</p><p className="text-muted">{texts.templeName} · {texts.footerLocation}</p></div>
    <div className="flex flex-col gap-1"><Link className="text-link" href="/contato">{texts.footerContact}</Link> {institutionalMode()&&<Link className="text-link" href="/entrar">Administração</Link>}<Link className="text-link" href="/dana">{texts.footerDonate}</Link></div>
  <LegalLinks/></div></footer>;
}
