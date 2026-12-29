import {institutionalMode} from "@/lib/test-access";
import Image from "next/image";
import Link from "next/link";
import {getSiteContent} from "@/lib/site-content";
export async function SiteHeader() {
  const {texts,logo}=await getSiteContent();
  const links=[{href:"/comunidade",label:texts.navCommunity},{href:"/dana",label:texts.navDana},{href:"/loja",label:texts.navShop},{href:"/associados",label:texts.navMembers},{href:"/contato",label:texts.navContact}].filter(link=>!institutionalMode()||link.href!=="/loja");
  return <header className="site-header"><div className="shell header-inner">
    <Link href="/" className="brand-link" aria-label="Zen Budismo Goiás — início">
      {logo&&<Image src={logo} alt="" width={36} height={29} className="zen-decoration" unoptimized/>}<div className="flex flex-col"><span className="brand-name">{texts.templeName}</span>
      <span className="brand-subtitle">{texts.instituteName}</span></div>
    </Link>
    <nav aria-label="Navegação principal" className="main-nav">
      {links.map(link=><Link key={link.href} href={link.href}>{link.label}</Link>)}
    </nav>
  </div></header>;
}
