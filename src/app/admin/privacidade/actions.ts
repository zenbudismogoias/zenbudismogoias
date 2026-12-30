"use server";
import {requireStaffMfa} from "@/lib/supabase/access";
import {redirect} from "next/navigation";
import {z} from "zod";
export async function reviewPrivacy(form:FormData){
 const {db}=await requireStaffMfa("privacy");
 const p=z.object({id:z.uuid(),status:z.enum(["recebido","verificacao","em_analise","respondido"]),response:z.string().max(3000),retention:z.string().max(2000)}).safeParse({id:form.get("id"),status:form.get("status"),response:form.get("response"),retention:form.get("retention")});
 if(!p.success)redirect("/admin/privacidade?status=error");
 const {data,error}=await db.rpc("privacy_review_update",{p_id:p.data.id,p_status:p.data.status,p_verified:form.get("verified")==="yes",p_response:p.data.response,p_retention:p.data.retention});
 redirect("/admin/privacidade?status="+(!error&&data===true?"saved":"error"));
}
