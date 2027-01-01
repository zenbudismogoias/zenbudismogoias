import {institutionalMode} from "@/lib/test-access";
import {notFound} from "next/navigation";
import {randomUUID} from "node:crypto";
import {requireIdentity} from "@/lib/supabase/access";
import {currentDocuments,onboardingKinds} from "@/lib/legal";
import {LegalOnboarding} from "@/components/legal-onboarding";
import {LegalLinks} from "@/components/legal-links";
import {acceptOnboarding,refuseOnboarding} from "./actions";
import {logout} from "@/app/entrar/actions";
export default async function Ingresso({searchParams}:{searchParams:Promise<{status?:string}>}){
 if(institutionalMode())notFound();
 await requireIdentity();const docs=await currentDocuments();const {status}=await searchParams;
 return <section className="shell max-w-2xl py-12"><h1 className="display text-5xl">Confirme seu ingresso</h1><p className="mt-4">Leia as versões atuais. Sem confirmação, a área de associados permanece restrita.</p>
 {status&&<p role="alert">Não foi possível registrar os aceites. Confira as versões atuais.</p>}
 {onboardingKinds.every(k=>!!docs[k])?<><form className="admin-form mt-6" action={acceptOnboarding}><input type="hidden" name="request" value={randomUUID()}/><LegalOnboarding docs={docs}/><button className="cta">Confirmar e entrar</button></form><form className="mt-4" action={refuseOnboarding}><input type="hidden" name="usoVersion" value={docs.uso!.id}/><input type="hidden" name="vinculoVersion" value={docs.vinculo!.id}/><button className="text-link">Não aceito e desejo sair do ingresso</button></form></>:<p className="cms-status">Documentos aguardam aprovação. Não registre dados reais neste ambiente.</p>}
 <div className="mt-6"><LegalLinks/><form action={logout} className="mt-3"><button className="text-link">Sair da conta</button></form></div></section>
}
