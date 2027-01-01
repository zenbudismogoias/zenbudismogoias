import {currentDocuments,legalKinds,type LegalKind} from "@/lib/legal";
export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 if(!legalKinds.includes(slug as LegalKind))return new Response("Não encontrado",{status:404});
 const d=(await currentDocuments())[slug as LegalKind];
 if(!d)return new Response("Sem versão vigente",{status:404});
 return new Response(d.body,{headers:{"Content-Type":"text/plain; charset=utf-8","Content-Disposition":'attachment; filename="'+slug+'-vigente.txt"',"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
}
