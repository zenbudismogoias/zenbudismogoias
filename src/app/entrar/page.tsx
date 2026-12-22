import { login, register } from "./actions";
import { isConfigured } from "@/lib/supabase/access";
const messages:Record<string,string>={config:"O portal está em preparação.",invalid:"Confira o e-mail e a senha.",error:"Não foi possível concluir a solicitação.",checkemail:"Verifique seu e-mail para confirmar o cadastro.",registration:"Os cadastros públicos ainda não estão abertos neste ambiente de prévia."};
export default async function Entrar({searchParams}:{searchParams:Promise<{status?:string}>}) {
  const {status}=await searchParams;
  const configured=isConfigured();
  return <section className="shell max-w-4xl py-16"><h1 className="display text-5xl">Área dos associados</h1>
    {status && <p role="status" className="mt-4 text-muted">{messages[status]||""}</p>}
    {!configured ? <p className="mt-5 text-muted">O portal está em preparação. Em breve você poderá criar seu cadastro e acessar sua área.</p> :
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {[{title:"Entrar",action:login},...(process.env.IZG_REGISTRATION_ENABLED==="true"||process.env.IZG_ADMIN_SETUP_EMAIL?[{title:"Criar cadastro",action:register}]:[])].map(({title,action})=><form key={title} action={action} className="admin-form"><h2 className="display text-3xl">{title}</h2><label>E-mail<input name="email" type="email" autoComplete="email" required/></label><label>Senha<input name="password" type="password" autoComplete={title==="Entrar"?"current-password":"new-password"} minLength={10} maxLength={128} required/></label><button type="submit" className="cta">{title}</button></form>)}
      </div>}
  </section>;
}
