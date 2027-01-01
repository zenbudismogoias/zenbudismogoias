import Link from "next/link";
import type {LegalDoc,LegalKind} from "@/lib/legal";
import {LegalLinks} from "./legal-links";
export function LegalOnboarding({docs}:{docs:Partial<Record<LegalKind,LegalDoc>>}){
 return <fieldset className="grid gap-4 border border-[var(--line)] p-4"><legend className="font-semibold px-2">Antes de continuar</legend>
 <p>Usaremos e-mail e senha para autenticação, nome para o perfil e telefone se desejar informar. O vínculo com a comunidade pode revelar convicção religiosa. A consulta pública e o canal de privacidade não exigem conta.</p><LegalLinks/>
 <p>O cadastro digital é destinado a adultos. Não há aceite de compra nem autorização de marketing nesta etapa.</p>
 {(["uso","privacidade","vinculo"] as const).map(k=><div key={k}><input type="hidden" name={k+"Version"} value={docs[k]?.id||""}/><p className="text-sm"><Link className="text-link" href={"/legal/"+k}>{k==="uso"?"Termos de Uso":k==="privacidade"?"Política de Privacidade":"Autorização específica para vínculo"}</Link> · versão {docs[k]?.version} · {docs[k]?.effective_on}</p><p className="text-sm text-muted">Alterações: {docs[k]?.changes}</p>
 <label className="flex! items-start gap-3!"><input className="w-auto!" type="checkbox" name={k} value="yes" required/>{k==="uso"?"Li e aceito os Termos de Uso.":k==="privacidade"?"Declaro que tive acesso à Política de Privacidade.":"Autorizo especificamente o tratamento de dados que revelem meu vínculo religioso para gerir meu cadastro e participação. Posso revogar a qualquer momento."}</label></div>)}
 <label className="flex! items-start gap-3!"><input className="w-auto!" type="checkbox" name="adult" value="yes" required/>Declaro ter 18 anos ou mais.</label>
 </fieldset>
}
