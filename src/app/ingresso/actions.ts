"use server";
import {institutionalMode} from "@/lib/test-access";
import {redirect} from "next/navigation";
import {requireIdentity} from "@/lib/supabase/access";
import {currentDocuments,matchesOnboarding} from "@/lib/legal";
import {randomUUID} from "node:crypto";
import {z} from "zod";
export async function acceptOnboarding(form:FormData){
 if(institutionalMode())redirect("/associados");
 const {db}=await requireIdentity();const docs=await currentDocuments();
 const request=z.uuid().safeParse(form.get("request"));
 if(!request.success||!matchesOnboarding(form,docs))redirect("/ingresso?status=invalid");
 const {data,error}=await db.rpc("legal_onboard",{p_uso:docs.uso!.id,p_privacidade:docs.privacidade!.id,p_vinculo:docs.vinculo!.id,p_request:request.data,p_adult:true});
 if(error||data!==true)redirect("/ingresso?status=invalid");
 redirect("/associados");
}
export async function refuseOnboarding(form:FormData){
 if(institutionalMode())redirect("/associados");
 const {db}=await requireIdentity();
 const docs=await currentDocuments();
 for(const k of ["uso","vinculo"] as const){if(docs[k]?.id===form.get(k+"Version"))await db.rpc("legal_record",{p_kind:k,p_document:docs[k]!.id,p_action:"refuse",p_request:randomUUID()});}
 redirect("/privacidade/meus-dados");
}
