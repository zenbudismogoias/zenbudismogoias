import {institutionalMode} from "@/lib/test-access";
import Link from "next/link";
export function LegalLinks(){return <nav aria-label="Documentos e privacidade" className="flex flex-wrap gap-x-4 gap-y-2 text-sm"><Link className="text-link" href="/legal/privacidade">Política de Privacidade</Link><Link className="text-link" href="/legal/uso">Termos de Uso</Link>{!institutionalMode()&&<Link className="text-link" href="/legal/servico">Termos de Serviço</Link>}<Link className="text-link" href="/privacidade">Privacidade e meus dados</Link></nav>}
