import Link from "next/link";
import {randomUUID} from "node:crypto";
import {requireIdentity} from "@/lib/supabase/access";
import {privacyKinds} from "@/lib/privacy-kinds";
import {requestPrivacy,revokeConsent} from "./actions";
import {LegalLinks} from "@/components/legal-links";
import {logout} from "@/app/entrar/actions";
const actionNames:Record<string,string>={accept:"Aceite contratual",acknowledge:"Ciência",consent:"Consentimento",refuse:"Recusa",revoke:"Revogação",adult_declaration:"Declaração de maioridade"};
export default async function MeusDados({searchParams}:{searchParams:Promise<{status?:string}>}){
 const {db,user}=await requireIdentity();
 const {status}=await searchParams;
 const [events,requests]=await Promise.all([db.from("legal_events").select("id,document_id,action,purpose,created_at,document:legal_documents(kind,version)").eq("user_id",user.id).order("created_at",{ascending:false}).order("id",{ascending:false}),db.from("privacy_requests").select("id,kind,status,created_at,response,retention_reason,verified_at").eq("user_id",user.id).order("created_at",{ascending:false})]);
 const last=events.data?.find(e=>e.purpose==="vinculo");
 return <section className="shell max-w-3xl py-12"><h1 className="display text-5xl">Privacidade e meus dados</h1><form action={logout}><button className="text-link">Sair da conta</button></form>
 {status&&<p role="status" className="cms-status">{status==="saved"?"Solicitação registrada. Consulte o protocolo abaixo.":status==="revoked"?"Consentimento revogado. A área de vínculo foi bloqueada; você mantém acesso a esta página.":"Não foi possível concluir a solicitação."}</p>}
 <h2 className="display mt-8 text-3xl">Consentimentos</h2><p className="mt-3">Revogar é gratuito. O tratamento baseado no consentimento de vínculo será interrompido; registros legalmente necessários podem permanecer com justificativa.</p>
 {last?.action==="consent"?<form action={revokeConsent} className="mt-4"><input type="hidden" name="document" value={last.document_id}/><input type="hidden" name="request" value={randomUUID()}/><button className="cta">Revogar autorização de vínculo</button></form>:<p className="mt-3">Nenhuma autorização de vínculo ativa no histórico recente.</p>}
 <h2 className="display mt-8 text-3xl">Solicitações de direitos</h2><form action={requestPrivacy} className="admin-form mt-4"><label>Tipo de solicitação<select name="kind" required>{Object.entries(privacyKinds).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><p>Não inclua dados sensíveis. A equipe entrará em contato para verificar sua identidade quando necessária.</p><button className="cta">Registrar solicitação</button></form>
 {requests.error?<p>Solicitações indisponíveis. Use o <Link href="/privacidade" className="text-link">canal público</Link>.</p>:<div className="grid gap-4 mt-4">{requests.data?.map(r=><article key={r.id} className="admin-form"><strong>{privacyKinds[r.kind as keyof typeof privacyKinds]}</strong><p className="break-all">Protocolo: {r.id}</p><p>Andamento: {r.status.replaceAll("_"," ")}</p><p>{new Date(r.created_at).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo"})}</p>{r.verified_at&&r.status==="respondido"&&<><p>Resposta: {r.response}</p>{r.retention_reason&&<p>Justificativa de retenção: {r.retention_reason}</p>}</>}</article>)}</div>}
 <h2 className="display mt-8 text-3xl">Histórico de documentos</h2>{events.error?<p>Histórico indisponível.</p>:<div className="grid gap-3 mt-4">{events.data?.map(e=><article className="admin-form" key={e.id}><strong>{actionNames[e.action]} · {e.purpose}</strong><p>Versão {(e.document as unknown as {version?:string})?.version||"registrada"} · {new Date(e.created_at).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo"})}</p><a className="text-link" href={"/privacidade/meus-dados/termos/"+e.id}>Baixar texto apresentado</a></article>)}</div>}
 <div className="mt-8"><LegalLinks/><Link href="/ingresso" className="text-link">Voltar ao ingresso</Link></div></section>
}
