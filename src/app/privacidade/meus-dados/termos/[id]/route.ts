import {requireIdentity} from "@/lib/supabase/access";
import {z} from "zod";
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){
 const {db,user}=await requireIdentity();const id=z.uuid().safeParse((await params).id);
 if(!id.success)return new Response("Não encontrado",{status:404});
 const {data}=await db.from("legal_events").select("document_id").eq("id",id.data).eq("user_id",user.id).maybeSingle();
 if(!data)return new Response("Não encontrado",{status:404});
 const {data:doc}=await db.from("legal_documents").select("body").eq("id",data.document_id).single();
 if(!doc)return new Response("Não encontrado",{status:404});
 return new Response(doc.body,{headers:{"Content-Type":"text/plain; charset=utf-8","Content-Disposition":"attachment; filename=termo-registrado.txt","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}
