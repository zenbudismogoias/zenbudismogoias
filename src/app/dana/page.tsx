import Image from "next/image";
import { DonationAmount } from "@/components/donation-amount";
import type { Metadata } from "next";
import {getSiteContent} from "@/lib/site-content";
import { CopyPix } from "@/components/copy-pix";
import { institution, contactLink, whatsappLink, displayedPhone } from "@/lib/institution";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Dāna — Generosidade e Partilha"};
const monthlyMessage="Olá! Gostaria de ser um(a) contribuinte mensal da comunidade.";
const paymentMessage="Olá! Gostaria de saber mais sobre as formas de contribuição para o Templo Yūkō-Ji.";
export default async function Dana() {
  const {texts}=await getSiteContent();
  return <>
    <section className="shell max-w-4xl py-16 md:py-24">
      <p className="kicker mb-4">{texts.templeName}</p>
      <h1 className="display text-5xl md:text-7xl">{texts.danaTitle} <span className="block mt-2 text-3xl md:text-4xl">{texts.danaSubtitle}</span></h1>
      <div className="mt-10 max-w-3xl space-y-5 text-lg leading-relaxed">
        <p>{texts.danaParagraph1}</p>
        <p>{texts.danaParagraph2}</p>
        <p>{texts.danaParagraph3}</p>
      </div>
      <ol className="mt-9 list-decimal space-y-4 border-l-2 border-forest bg-[var(--warm)] py-7 pl-12 pr-7 text-lg">
        <li>{texts.danaShare1}</li><li>{texts.danaShare2}</li><li>{texts.danaShare3}</li>
      </ol>
    </section>
    <section id="contribuicoes" className="scroll-mt-6 border-y border-[var(--line)] bg-[var(--warm)]">
      <div className="shell py-14 md:py-20">
        <h2 className="display text-4xl md:text-5xl">Formas de contribuição</h2>
        <p className="mt-4 max-w-xl text-muted">Escolha a forma, o valor e a frequência de acordo com sua disponibilidade. Toda contribuição é voluntária.</p>
        <div className="mt-8 donation-grid">
          <article className="border border-[var(--line)] bg-paper p-6 md:p-8">
            <h3 className="display text-3xl">Pix</h3>
            <p className="mt-4 text-sm text-muted">Chave CNPJ</p>
            <p className="mt-1 text-xl font-semibold tabular-nums">{institution.pix || "Disponível após a configuração institucional"}</p>
            <p className="mt-2 text-sm">Instituto Zen-Budista de Goiás</p>
            {institution.pixQrImage && institution.pixCopyPaste && <Image src={institution.pixQrImage} alt="QR Code Pix oficial do Instituto" width={240} height={240} unoptimized className="pix-qr"/>}
            {institution.pixCopyPaste ? <CopyPix pix={institution.pixCopyPaste} fullCode/> : institution.pix && <CopyPix pix={institution.pix}/>}
          </article>
          <article className="border border-[var(--line)] bg-paper p-6 md:p-8">
            <h3 className="display text-3xl">Transferência</h3>
            <dl className="mt-4 space-y-2 text-sm">
              <div><dt className="text-muted">Instituição</dt><dd>{institution.bank || "A configurar"}</dd></div>
              <div className="grid grid-cols-2 gap-4"><div><dt className="text-muted">Agência</dt><dd className="tabular-nums">{institution.agency || "—"}</dd></div><div><dt className="text-muted">Conta</dt><dd className="tabular-nums">{institution.account || "—"}</dd></div></div>
              <div><dt className="text-muted">Titular</dt><dd>Instituto Zen-Budista de Goiás</dd></div>
            </dl>
          </article>
          <article className="border border-[var(--line)] bg-paper p-6 md:p-8">
            <h3 className="display text-3xl">Boleto</h3>
            <p className="mt-4 text-muted">Converse com a comunidade para solicitar o boleto.</p>
            {contactLink(paymentMessage) && <a className="text-link mt-5 inline-block" href={contactLink(paymentMessage)!} target="_blank" rel="noopener noreferrer">Fale conosco</a>}
          </article>
          <DonationAmount/>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <article className="border-t border-[var(--line)] py-7"><h3 className="display text-3xl">Contribuição única</h3><p className="mt-3 text-muted">Use Pix ou transferência e escolha livremente o valor.</p></article>
          <article className="border-t border-[var(--line)] py-7"><h3 className="display text-3xl">Contribuição mensal</h3><p className="mt-3 text-muted">Se desejar participar da sustentação do templo mensalmente, fale conosco para combinar a contribuição.</p>{contactLink(monthlyMessage) && <a className="cta mt-5" href={contactLink(monthlyMessage)!} target="_blank" rel="noopener noreferrer">Quero contribuir mensalmente</a>}</article>
        </div>
        <p className="mt-5 text-sm text-muted">Confira o nome do Instituto no aplicativo bancário antes de confirmar sua transferência.</p>
      </div>
    </section>
    <section className="shell max-w-4xl py-12 md:py-16">
      <p>Se esta sugestão de colaboração não for adequada à sua situação, entre em contato pelo nosso {whatsappLink(paymentMessage) ? <a className="text-link" href={whatsappLink(paymentMessage)!} target="_blank" rel="noopener noreferrer">WhatsApp {displayedPhone()}</a> : "canal de atendimento"}{institution.email && <> ou pelo e-mail <a className="text-link break-all" href={"mailto:"+institution.email}>{institution.email}</a></>}.</p>
      <p className="mt-4 text-muted">É possível cancelar sua contribuição mensal a qualquer momento, bastando enviar uma notificação para o e-mail {institution.email ? <a className="text-link break-all" href={"mailto:"+institution.email}>{institution.email}</a> : "institucional"}.</p>
      <p className="display mt-8 text-3xl">{texts.danaClosing}</p>
    </section>
  </>;
}
