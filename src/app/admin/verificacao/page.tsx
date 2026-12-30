import {requireStaffIdentity} from "@/lib/supabase/access";
import {logout} from "@/app/entrar/actions";
import {verifyAuthenticator} from "./actions";
import {EnrollmentForm} from "./enroll";
import type {Metadata} from "next";
export const metadata:Metadata={title:"Verificação de segurança",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default async function VerifyPage({searchParams}:{searchParams:Promise<{status?:string}>}){
 const {db}=await requireStaffIdentity("either");const {status}=await searchParams;
 const {data,error}=await db.auth.mfa.listFactors();
 return <section className="shell max-w-xl py-16"><h1 className="display text-5xl">Verificação de segurança</h1><p className="mt-4 text-muted">A administração exige autenticação em dois fatores. Use um aplicativo autenticador no seu celular.</p>{status&&<p role="alert" className="cms-status">Código inválido ou expirado. Tente novamente; se estava configurando seu autenticador, reinicie a configuração.</p>}
 {error||!data?<p>Não foi possível consultar seus autenticadores. Saia e entre novamente.</p>:data.totp.length?<form action={verifyAuthenticator} className="admin-form mt-6"><label>Autenticador<select name="factorId">{data.totp.map((f,i)=><option value={f.id} key={f.id}>{f.friendly_name||`Autenticador ${i+1}`}</option>)}</select></label><label>Código de 6 dígitos<input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required/></label><button className="cta">Verificar e continuar</button></form>:data.all.some(f=>f.status==='verified')?<p>Há um fator existente que não é um autenticador TOTP. Entre em contato com a administração técnica para recuperação segura.</p>:<EnrollmentForm/>}<form action={logout} className="mt-6"><button className="text-link">Sair</button></form></section>;
}
