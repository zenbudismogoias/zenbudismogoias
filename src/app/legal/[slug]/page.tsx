import Link from "next/link";
import {notFound} from "next/navigation";
import {currentDocuments,legalKinds,titles,type LegalKind} from "@/lib/legal";
import {drafts} from "@/lib/legal-drafts";
import {LegalLinks} from "@/components/legal-links";
export const dynamic="force-dynamic";
export default async function LegalPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;if(!legalKinds.includes(slug as LegalKind))notFound();
 const kind=slug as LegalKind;const d=(await currentDocuments())[kind];
 const draft=process.env.NODE_ENV==="development"?drafts[kind]:null;
 return <section className="shell max-w-3xl py-12"><h1 className="display text-5xl">{titles[kind]}</h1>
 {d?<><p className="mt-4">Versão {d.version} · Vigência: {d.effective_on}</p><p>Alterações: {d.changes}</p><a className="text-link" href={"/legal/"+slug+"/download"}>Baixar versão vigente (.txt)</a></>:draft?<p className="cms-status">Minuta interna, sem vigência. Não use dados reais.</p>:<p className="cms-status">Documento em revisão. Nenhuma versão vigente publicada; o ingresso está bloqueado. Consulte o canal de privacidade.</p>}
 {(d||draft)&&<article className="mt-8 space-y-5 whitespace-pre-wrap break-words">{(d?.body||draft||"").split("\n\n").map((part,i)=>part.startsWith("## ")?<h2 className="display text-2xl" key={i}>{part.slice(3)}</h2>:<p key={i}>{part.replace(/^# /,"")}</p>)}</article>}
 <div className="mt-10"><LegalLinks/><Link className="text-link" href="/entrar">Voltar ao ingresso</Link></div></section>
}
