import {institutionalMode} from "@/lib/test-access";
import {MembershipInstructions} from "@/components/membership-instructions";
import {LegalLinks} from "@/components/legal-links";
import Link from "next/link";
import { requireMember } from "@/lib/supabase/access";
import { saveProfile } from "./actions";
import { logout } from "@/app/entrar/actions";
const labels:Record<string,string>={pending:"Aguardando validação",active:"Associado ativo",inactive:"Cadastro inativo"};
export default async function Associados({searchParams}:{searchParams:Promise<{status?:string}>}) {
  if(institutionalMode())return <MembershipInstructions/>;
  const {db,user}=await requireMember();
  const {status}=await searchParams;
  const [{data:profile,error},{data:admin}]=await Promise.all([db.from("member_profiles").select("full_name,phone,membership_status").eq("user_id",user.id).maybeSingle(),db.from("izg_admins").select("user_id").eq("user_id",user.id).maybeSingle()]);
  return <section className="shell max-w-3xl py-16"><div className="flex flex-wrap justify-between gap-4"><h1 className="display text-5xl">Meu cadastro</h1><form action={logout}><button className="text-link">Sair</button></form></div>
    <p className="mt-4 text-muted">{user.email}</p>
    {status && <p role="status" className="mt-3">{status==="saved"?"Cadastro atualizado.":status==="denied"?"Você não tem acesso à administração.":"Não foi possível salvar. Confira os dados."}</p>}
    {error?<p className="mt-5">Não foi possível carregar seu cadastro.</p>:<form action={saveProfile} className="admin-form mt-8">
      <p>Meu vínculo: <strong>{labels[profile?.membership_status||"pending"]}</strong></p>
      <label>Nome completo<input name="full_name" defaultValue={profile?.full_name||""} maxLength={150} required/></label>
      <label>Telefone (opcional)<input name="phone" type="tel" defaultValue={profile?.phone||""} maxLength={30}/></label>
      <button className="cta">Salvar cadastro</button>
    </form>}
    <p className="mt-5 text-sm text-muted">O cadastro no portal não significa aprovação automática como membro associado. Seus dados são restritos à sua conta e à equipe autorizada do Instituto.</p>
    <Link className="cta mt-6" href="/loja/pedidos">Meus pedidos</Link>
    {admin&&<Link className="cta mt-6" href="/admin">Painel administrativo</Link>}
    <div className="mt-8"><LegalLinks/></div>
  </section>;
}
