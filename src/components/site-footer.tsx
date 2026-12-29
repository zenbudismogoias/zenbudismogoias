import {institutionalMode} from "@/lib/test-access";
import {LegalLinks} from "./legal-links";
import Link from "next/link";
import {ArrowUpRight,Camera,LockKeyhole,Mail,MessageCircle} from "lucide-react";
import {getSiteContent} from "@/lib/site-content";
import {institution,displayedPhone,whatsappLink} from "@/lib/institution";

export async function SiteFooter() {
  const {texts}=await getSiteContent();
  const institutional=institutionalMode();
  const whatsapp=whatsappLink(texts.whatsappMessage);
  return <footer className="site-footer">
    <div className="shell footer-inner">
      <div className="footer-main">
        <div className="footer-brand">
          <Link href="/" className="footer-temple display">{texts.templeName}</Link>
          <p>{texts.instituteName}</p>
          <p className="footer-location">{texts.footerLocation}</p>
        </div>
        <nav className="footer-column" aria-label="Explore o site">
          <h2>Explore</h2>
          <Link href="/comunidade">{texts.navCommunity}</Link>
          <Link href="/dana">{texts.footerDonate}</Link>
          {!institutional&&<Link href="/loja">{texts.navShop}</Link>}
          <Link href="/associados">{texts.navMembers}</Link>
          <Link href="/contato">{texts.footerContact}</Link>
        </nav>
        <nav className="footer-column footer-contact" aria-label="Canais de contato">
          <h2>Contato</h2>
          {whatsapp&&<a href={whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden="true"/><span>{displayedPhone()}</span><ArrowUpRight className="footer-external" size={13} aria-hidden="true"/></a>}
          <a href={"https://www.instagram.com/"+texts.instagramHandle+"/"} target="_blank" rel="noopener noreferrer"><Camera size={17} aria-hidden="true"/><span>@{texts.instagramHandle}</span><ArrowUpRight className="footer-external" size={13} aria-hidden="true"/></a>
          <a href={"mailto:"+institution.email}><Mail size={17} aria-hidden="true"/><span>{institution.email}</span></a>
        </nav>
      </div>
      <div className="footer-bottom">
        <LegalLinks/>
        <Link className="footer-admin" href="/admin" prefetch={false}><LockKeyhole size={16} aria-hidden="true"/> Acesso administrativo</Link>
      </div>
    </div>
  </footer>;
}
