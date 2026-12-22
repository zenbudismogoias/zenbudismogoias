import Link from "next/link";
const links = [{href:"/comunidade",label:"A comunidade"},{href:"/loja",label:"Loja"},{href:"/dana",label:"Dāna"},{href:"/associados",label:"Área dos associados"}];
export function SiteHeader() {
  return <header className="border-b border-[var(--line)]"><div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-6">
    <Link href="/" className="flex flex-col leading-tight no-underline" aria-label="Zen Budismo Goiás — início">
      <span className="font-display text-2xl tracking-tight">Templo Yūkō-Ji</span>
      <span className="mt-1 text-[.68rem] uppercase tracking-[.15em] text-muted">Instituto Zen-Budista de Goiás</span>
    </Link>
    <nav aria-label="Navegação principal" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
      {links.map(link=><Link className="hover:underline" key={link.href} href={link.href}>{link.label}</Link>)}
    </nav>
  </div></header>;
}
