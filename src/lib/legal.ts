import "server-only";
import {isConfigured} from "@/lib/supabase/access";
import {createServerSupabase} from "@/lib/supabase/server";
export const legalKinds=["uso","privacidade","servico","vinculo"] as const;
export type LegalKind=typeof legalKinds[number];
export const titles:Record<LegalKind,string>={uso:"Termos de Uso",privacidade:"Política de Privacidade",servico:"Termos de Serviço",vinculo:"Autorização específica de vínculo"};
export type LegalDoc={id:string;kind:LegalKind;version:string;body:string;effective_on:string;changes:string};
export async function currentDocuments():Promise<Partial<Record<LegalKind,LegalDoc>>>{
 if(!isConfigured())return {};
 const db=await createServerSupabase();
 const {data,error}=await db.from("legal_current").select("document:legal_documents(id,kind,version,body,effective_on,changes)");
 if(error)return {};
 return Object.fromEntries((data||[]).flatMap(row=>{const d=row.document as unknown as LegalDoc;return d?.id?[[d.kind,d]]:[];}));
}
export {onboardingKinds,matchesOnboarding} from "./legal-validation";
