import {requireStaffMfa} from "@/lib/supabase/access";
import {privacyKinds} from "@/lib/privacy-kinds";
import {reviewPrivacy} from "./actions";
import Link from "next/link";
export default async function PrivacyAdmin({searchParams}:{searchParams:Promise<{status?:string}>}){
 const {db,user}=await requireStaffMfa("privacy");const {status}=await searchParams;
 const {data:role}=await db.from("privacy_reviewers").select("user_id").eq("user_id",user.id).maybeSingle();
 if(!role)return <section className="shell py-12"><h1 className="display text-4xl">Atendimento de privacidade</h1><p>Acesso restrito à função responsável pela privacidade.</p><Link href="/privacidade" className="text-link">Canal público</Link></section>;
 const {data,error}=await db.rpc("privacy_review_list");
 type Ticket={id:string;user_id:string;kind:keyof typeof privacyKinds;status:string;verified_at:string|null;response:string|null;retention_reason:string|null;created_at:string};
 return <section className="shell max-w-4xl py-12"><h1 className="display text-5xl">Atendimento de privacidade</h1><p>Verifique a identidade de forma proporcional antes de responder. Não registre cópias de documentos, senhas ou dados de cartão. Respostas neste painel devem conter orientação, não dados pessoais completos.</p>{status&&<p role="status">{status==="saved"?"Atualizado.":"Não foi possível atualizar."}</p>}
 {error?<p>Não foi possível consultar as solicitações.</p>:<div className="mt-6 grid gap-4">{((data||[]) as Ticket[]).map(r=><form className="admin-form" action={reviewPrivacy} key={r.id}><input type="hidden" name="id" value={r.id}/><strong>{privacyKinds[r.kind]}</strong><p className="break-all">Protocolo: {r.id} · titular: {r.user_id}</p><p>Recebido: {new Date(r.created_at).toLocaleString("pt-BR",{timeZone:"America/Sao_Paulo"})}</p><label>Andamento<select name="status" defaultValue={r.status}>{["recebido","verificacao","em_analise","respondido"].map(s=><option key={s}>{s}</option>)}</select></label><label className="flex! gap-2!"><input className="w-auto!" type="checkbox" name="verified" value="yes" defaultChecked={!!r.verified_at}/> Identidade verificada por procedimento proporcional</label><label>Resposta (sem dados pessoais completos)<textarea name="response" maxLength={3000} defaultValue={r.response||""}/></label><label>Justificativa de retenção legal, quando aplicável<textarea name="retention" maxLength={2000} defaultValue={r.retention_reason||""}/></label><button className="cta">Salvar andamento</button></form>)}{!data?.length&&<p>Nenhuma solicitação.</p>}</div>}</section>
}
