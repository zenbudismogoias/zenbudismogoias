"use server";
import {requireIdentity} from "@/lib/supabase/access";
import {privacyKinds} from "@/lib/privacy-kinds";
import {redirect} from "next/navigation";
import {z} from "zod";
export async function requestPrivacy(form:FormData){
 const {db,user}=await requireIdentity();const kind=String(form.get("kind")||"");
 if(!Object.hasOwn(privacyKinds,kind))redirect("/privacidade/meus-dados?status=error");
 const {error}=await db.from("privacy_requests").insert({user_id:user.id,kind});
 redirect("/privacidade/meus-dados?status="+(error?"error":"saved"));
}
export async function revokeConsent(form:FormData){
 const {db}=await requireIdentity();const doc=z.uuid().safeParse(form.get("document"));const req=z.uuid().safeParse(form.get("request"));
 if(!doc.success||!req.success)redirect("/privacidade/meus-dados?status=error");
 const {data,error}=await db.rpc("legal_record",{p_kind:"vinculo",p_document:doc.data,p_action:"revoke",p_request:req.data});
 redirect("/privacidade/meus-dados?status="+(!error&&data===true?"revoked":"error"));
}
