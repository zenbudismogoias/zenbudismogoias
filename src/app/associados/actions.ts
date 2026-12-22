"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/supabase/access";
export async function saveProfile(form:FormData) {
  const {db,user}=await requireMember();
  const parsed=z.object({full_name:z.string().trim().min(2).max(150),phone:z.string().trim().max(30)}).safeParse({full_name:form.get("full_name"),phone:form.get("phone")});
  if(!parsed.success)redirect("/associados?status=invalid");
  const {data:existing,error:readError}=await db.from("member_profiles").select("user_id").eq("user_id",user.id).maybeSingle();
  if(readError)redirect("/associados?status=error");
  const payload={full_name:parsed.data.full_name,phone:parsed.data.phone||null};
  const {error}=existing ? await db.from("member_profiles").update(payload).eq("user_id",user.id) : await db.from("member_profiles").insert({...payload,user_id:user.id});
  redirect("/associados?status="+(error?"error":"saved"));
}
