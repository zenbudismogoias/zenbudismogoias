import Link from "next/link";
import {requireIdentity} from "@/lib/supabase/access";
import {updatePassword} from "@/app/entrar/actions";
export default async function ResetPassword({searchParams}:{searchParams:Promise<{status?:string}>}){
 await requireIdentity();const {status}=await searchParams;
 return <section className="shell max-w-xl py-16"><h1 className="display text-5xl">Redefinir senha</h1><p className="mt-4 text-muted">Escolha uma nova senha com pelo menos 10 caracteres.</p>{status&&<p role="alert" className="cms-status">{status==="invalid"?"As senhas precisam ser iguais e ter pelo menos 10 caracteres.":"Não foi possível atualizar a senha. Solicite um novo link."}</p>}<form action={updatePassword} className="admin-form mt-8"><label>Nova senha<input name="password" type="password" autoComplete="new-password" minLength={10} maxLength={128} required/></label><label>Confirme a nova senha<input name="confirmPassword" type="password" autoComplete="new-password" minLength={10} maxLength={128} required/></label><button className="cta">Salvar nova senha</button><Link href="/entrar?modo=recuperar" className="text-link">Solicitar outro link</Link></form></section>;
}
