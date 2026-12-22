import Image from "next/image";
import Link from "next/link";
import {getSiteContent} from "@/lib/site-content";
const links = [{href:"/comunidade",label:"A comunidade"},{href:"/#visite",label:"Horários e localização"},{href:"/loja",label:"Loja"},{href:"/dana",label:"Dāna"},{href:"/associados",label:"Área dos associados"}];
export async function SiteHeader() {
  const {texts,logo}=await getSiteContent();
  return <header className="site-header"><div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-6">
    <Link href="/" className="brand-link" aria-label="Zen Budismo Goiás — início">
      <Image src={logo} alt="" width={64} height={50} className="brand-symbol" unoptimized/><div className="flex flex-col"><span className="font-display text-2xl tracking-tight">{texts.templeName}</span>
      <span className="mt-1 text-[.68rem] uppercase tracking-[.15em] brand-subtitle">{texts.instituteName}</span></div>
    </Link>
    <nav aria-label="Navegação principal" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
      {links.map(link=><Link className="hover:underline" key={link.href} href={link.href}>{link.label}</Link>)}
    </nav>
  </div></header>;
}
