import Link from "next/link";
import {contactLink} from "@/lib/institution";
export function SiteFooter() {
  return <footer className="border-t border-[var(--line)]"><div className="shell flex flex-wrap justify-between gap-8 pb-24 pt-9 text-sm">
    <div><p className="font-display text-xl">Instituto Zen-Budista de Goiás</p><p className="text-muted">Templo Yūkō-Ji · Goiânia, Goiás</p></div>
    <div className="flex flex-col gap-1">{contactLink("Olá! Gostaria de conhecer a comunidade.") && <a className="text-link" href={contactLink("Olá! Gostaria de conhecer a comunidade.")!}>Fale conosco</a>}<Link className="text-link" href="/dana">Apoie a comunidade</Link></div>
  </div></footer>;
}
