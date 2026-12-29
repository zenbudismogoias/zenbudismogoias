import {institutionalMode} from "@/lib/test-access";
import {ENUVES_URL} from "@/components/membership-instructions";
import Image from "next/image";
import { DonationAmount } from "@/components/donation-amount";
import type { Metadata } from "next";
import {getSiteContent} from "@/lib/site-content";
import { CopyPix } from "@/components/copy-pix";
import { contactLink } from "@/lib/institution";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Dāna — Generosidade e Partilha"};
export default async function Dana() {
  const {texts,donations}=await getSiteContent();
  const institution=donations;
  const monthlyMessage=texts.donationMonthlyMessage; const paymentMessage=texts.donationContactMessage;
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
        <h2 className="display text-4xl md:text-5xl">{texts.donationMethodsTitle}</h2>
        <p className="mt-4 max-w-xl text-muted">{texts.donationMethodsDescription}</p>
        {institutionalMode()?<article className="institution-panel mt-8"><h3 className="display text-3xl">Contribua pelo Enuves</h3><p>{texts.enuvesDanaText}</p><div className="flex flex-wrap gap-4"><a className="cta" href={ENUVES_URL} target="_blank" rel="noopener noreferrer">Acessar Dāna no Enuves</a>{contactLink(paymentMessage)&&<a className="text-link" href={contactLink(paymentMessage)!} target="_blank" rel="noopener noreferrer">Solicitar orientação sobre contribuição pelo WhatsApp</a>}</div></article>:<>
        <div className="mt-8 donation-grid">
          <article className="border border-[var(--line)] bg-paper p-6 md:p-8">
            <h3 className="display text-3xl">Pix</h3>
            <p className="mt-4 text-sm text-muted">Chave CNPJ</p>
            <p className="mt-1 text-xl font-semibold tabular-nums">{(institution.pixEnabled && institution.pix) || "Disponível após a configuração institucional"}</p>
            <p className="mt-2 text-sm">Instituto Zen-Budista de Goiás</p>
            {institution.pixEnabled && institution.pixQrImage && institution.pixCopyPaste && <Image src={institution.pixQrImage} alt="QR Code Pix oficial do Instituto" width={240} height={240} unoptimized className="pix-qr"/>}
            {institution.pixEnabled && (institution.pixCopyPaste ? <CopyPix pix={institution.pixCopyPaste} fullCode/> : institution.pix && <CopyPix pix={institution.pix}/>)}
          </article>
          <article className="border border-[var(--line)] bg-paper p-6 md:p-8">
            <h3 className="display text-3xl">Transferência</h3>
            <dl className="mt-4 space-y-2 text-sm">
              <div><dt className="text-muted">Instituição</dt><dd>{(institution.transferEnabled && institution.bank) || "A configurar"}</dd></div>
              <div className="grid grid-cols-2 gap-4"><div><dt className="text-muted">Agência</dt><dd className="tabular-nums">{(institution.transferEnabled && institution.agency) || "—"}</dd></div><div><dt className="text-muted">Conta</dt><dd className="tabular-nums">{(institution.transferEnabled && institution.account) || "—"}</dd></div></div>
              <div><dt className="text-muted">Titular</dt><dd>Instituto Zen-Budista de Goiás</dd></div>
            </dl>
          </article>
          <article className="border border-[var(--line)] bg-paper p-6 md:p-8">
            <h3 className="display text-3xl">Boleto</h3>
            <p className="mt-4 text-muted">{texts.donationBoletoDescription}</p>
            {contactLink(paymentMessage) && <a className="text-link mt-5 inline-block" href={contactLink(paymentMessage)!} target="_blank" rel="noopener noreferrer">Fale conosco</a>}
          </article>
          <DonationAmount suggested={institution.suggested} monthly={institution.monthly}/>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <article className="border-t border-[var(--line)] py-7"><h3 className="display text-3xl">{texts.donationSingleTitle}</h3><p className="mt-3 text-muted">{texts.donationSingleDescription}</p></article>
          <article className="border-t border-[var(--line)] py-7"><h3 className="display text-3xl">{texts.donationMonthlyTitle}</h3><p className="mt-3 text-muted">{texts.donationMonthlyDescription}</p>{contactLink(monthlyMessage) && <a className="cta mt-5" href={contactLink(monthlyMessage)!} target="_blank" rel="noopener noreferrer">{texts.donationMonthlyButton}</a>}</article>
        </div>
        <p className="mt-5 text-sm text-muted">Confira o nome do Instituto no aplicativo bancário antes de confirmar sua transferência.</p></>}
      </div>
    </section>
    <section className="shell max-w-4xl py-12 md:py-16">
      <p className="display mt-8 text-3xl">{texts.danaClosing}</p>
    </section>
  </>;
}
