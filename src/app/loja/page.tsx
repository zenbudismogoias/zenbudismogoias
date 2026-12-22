import type { Metadata } from "next";
import {contactLink} from "@/lib/institution";
export const metadata: Metadata = {title:"Loja"};
export default function Loja() {
  return <section className="shell py-20"><h1 className="display text-5xl md:text-6xl">Loja da Sangha</h1>
    <div className="mt-10 border border-[var(--line)] p-8 md:p-12"><h2 className="display text-3xl">Em preparação</h2>
    <p className="mt-4 max-w-xl text-muted">O catálogo, os pedidos e as formas de pagamento serão disponibilizados após a configuração e revisão da loja.</p>
    {contactLink("Olá! Gostaria de saber mais sobre a loja.") && <a className="text-link mt-5 inline-block" href={contactLink("Olá! Gostaria de saber mais sobre a loja.")!}>Fale com a comunidade</a>}</div>
  </section>;
}
