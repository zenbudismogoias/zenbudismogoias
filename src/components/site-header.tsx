import Image from "next/image";
import Link from "next/link";
import {getSiteContent} from "@/lib/site-content";
const links = [{href:"/comunidade",label:"A comunidade"},{href:"/#visite",label:"Horários e localização"},{href:"/loja",label:"Loja"},{href:"/dana",label:"Dāna"},{href:"/associados",label:"Área dos associados"}];
export async function SiteHeader() {
  const {texts,logo}=await getSiteContent();
  return <header className="site-header"><div className="shell header-inner">
    <Link href="/" className="brand-link" aria-label="Zen Budismo Goiás — início">
      <Image src={logo} alt="" width={64} height={50} className="brand-symbol" unoptimized/><div className="flex flex-col"><span className="brand-name">{texts.templeName}</span>
      <span className="brand-subtitle">{texts.instituteName}</span></div>
    </Link>
    <nav aria-label="Navegação principal" className="main-nav">
      {links.map(link=><Link className={link.href==="/loja"?"nav-shop":""} key={link.href} href={link.href}>{link.label}</Link>)}
    </nav>
  </div></header>;
}
