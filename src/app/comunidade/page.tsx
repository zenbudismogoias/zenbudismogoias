import type { Metadata } from "next";
import {contactLink} from "@/lib/institution";
export const metadata: Metadata = {title:"A comunidade"};
export default function Comunidade() {
  return <section className="shell max-w-3xl py-20">
    <h1 className="display text-5xl md:text-6xl">A comunidade</h1>
    <p className="mt-6 text-lg text-muted">O Templo Yūkō-Ji, do Instituto Zen-Budista de Goiás, se dedica à prática do Soto Zen e à manutenção de um espaço de convivência e prática coletiva.</p>
    <h2 className="display mt-12 text-3xl">Conheça a Sangha</h2>
    <p className="mt-4">Para informações sobre a prática e a programação da comunidade, entre em contato conosco.</p>
    {contactLink("Olá! Gostaria de conhecer a comunidade.") && <a href={contactLink("Olá! Gostaria de conhecer a comunidade.")!} className="cta mt-6">Fale conosco</a>}
  </section>;
}
