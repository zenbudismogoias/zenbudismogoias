import { login, register, requestPasswordReset } from "./actions";
import { isConfigured } from "@/lib/supabase/access";
import Link from "next/link";
import {currentDocuments,onboardingKinds} from "@/lib/legal";
import {LegalOnboarding} from "@/components/legal-onboarding";
import {LegalLinks} from "@/components/legal-links";
import {internalTestAccess,TEST_ADMIN_EMAIL} from "@/lib/test-access";
const messages:Record<string,string>={confirmation_required:"A confirmação de e-mail precisa estar habilitada no Supabase de testes.",legal:"Documentos indisponíveis ou alterados. Consulte os termos antes de continuar.",config:"O portal está em preparação: conecte o ambiente ao Supabase para entrar.",invalid:"Confira o e-mail e a senha.",error:"Não foi possível concluir a solicitação. O link pode ter expirado; solicite outro.",checkemail:"Verifique seu e-mail para confirmar o cadastro. Abra o link neste mesmo navegador.",registration:"Os cadastros públicos ainda não estão abertos neste ambiente.",password:"As senhas precisam ser iguais e ter pelo menos 10 caracteres.",resetrequested:"Se existir uma conta com esse e-mail, você receberá o link para redefinir a senha. Confira também o spam.",resetdone:"Senha redefinida. Entre novamente.",expired:"Sua sessão expirou. Solicite um novo link."};
export default async function Entrar({searchParams}:{searchParams:Promise<{status?:string;modo?:string}>}) {
 const {status,modo}=await searchParams;
 const configured=isConfigured();
 const test=internalTestAccess();
 const allowRegister=test||process.env.IZG_REGISTRATION_ENABLED==="true"||!!process.env.IZG_ADMIN_SETUP_EMAIL;
 const docs=await currentDocuments();
 const ready=test||onboardingKinds.every(k=>!!docs[k]);
 const mode=modo==="recuperar"?"recuperar":modo==="cadastro"&&allowRegister?"cadastro":"entrar";
 return <section className="shell max-w-xl py-16"><h1 className="display text-5xl">Área dos associados</h1><p className="mt-3 text-muted">Acesse seu cadastro e acompanhe sua participação na comunidade.</p>
 <div className="mt-4"><LegalLinks/></div>{status&&messages[status]&&<p role="status" className="cms-status">{messages[status]}</p>}
 {!configured?<p className="mt-5 text-muted">O portal está em preparação. Configure o Supabase de homologação para testar o acesso.</p>:<div className="mt-8">
 {mode==="cadastro"&&!ready?<p role="status">Cadastro bloqueado até aprovação dos documentos de ingresso.</p>:mode==="recuperar"?<form action={requestPasswordReset} className="admin-form"><h2 className="display text-3xl">Recuperar senha</h2><p className="text-muted">Informe seu e-mail para receber um link de redefinição.</p><label>E-mail<input name="email" type="email" autoComplete="email" required/></label><button className="cta">Enviar link</button><Link href="/entrar" className="text-link">Voltar para entrar</Link></form>:mode==="cadastro"?<form action={register} className="admin-form"><h2 className="display text-3xl">Criar cadastro</h2>{test?<p className="cms-status">Homologação: somente a conta institucional de teste. Os documentos serão exigidos antes da abertura ao público. Use dados fictícios nas demais telas.</p>:<><LegalOnboarding docs={docs}/><p>Após confirmar o e-mail, confirme novamente os documentos para registrar evidência vinculada à sua identidade verificada.</p></>}{(test||process.env.IZG_REGISTRATION_ENABLED!=="true")&&<p className="text-muted">Cadastro inicial restrito ao e-mail institucional autorizado.</p>}<label>E-mail<input name="email" type="email" autoComplete="email" defaultValue={test?TEST_ADMIN_EMAIL:undefined} readOnly={test} required/></label><label>Senha<input name="password" type="password" autoComplete="new-password" minLength={10} maxLength={128} required/></label><label>Confirme a senha<input name="confirmPassword" type="password" autoComplete="new-password" minLength={10} maxLength={128} required/></label><button className="cta">Criar cadastro</button><Link href="/entrar" className="text-link">Já tenho conta</Link></form>:<form action={login} className="admin-form"><h2 className="display text-3xl">Entrar</h2><label>E-mail<input name="email" type="email" autoComplete="email" required/></label><label>Senha<input name="password" type="password" autoComplete="current-password" maxLength={128} required/></label><Link href="/entrar?modo=recuperar" className="text-link">Esqueci minha senha</Link><button className="cta">Entrar</button>{allowRegister&&<Link href="/entrar?modo=cadastro" className="text-link">Primeiro acesso · Criar cadastro</Link>}</form>}
 </div>}
 </section>;
}
