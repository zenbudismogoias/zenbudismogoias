"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/supabase/access";
const credentials=z.object({email:z.email(),password:z.string().min(10).max(128)});
export async function login(form:FormData) {
  if(!isConfigured()) redirect("/entrar?status=config");
  const parsed=credentials.safeParse({email:form.get("email"),password:form.get("password")});
  if(!parsed.success) redirect("/entrar?status=invalid");
  const db=await createServerSupabase();
  const {error}=await db.auth.signInWithPassword(parsed.data);
  if(error) redirect("/entrar?status=invalid");
  const {data:{user}}=await db.auth.getUser();
  const {data:admin}=user?await db.from("izg_admins").select("user_id").eq("user_id",user.id).maybeSingle():{data:null};
  redirect(admin?"/admin":"/associados");
}
export async function register(form:FormData) {
  if(!isConfigured()) redirect("/entrar?status=config");
  const parsed=credentials.safeParse({email:form.get("email"),password:form.get("password")});
  if(!parsed.success) redirect("/entrar?status=invalid");
  const site=process.env.NEXT_PUBLIC_SITE_URL;
  if(process.env.IZG_REGISTRATION_ENABLED!=="true" && parsed.data.email.toLowerCase()!==process.env.IZG_ADMIN_SETUP_EMAIL?.toLowerCase()) redirect("/entrar?status=registration");
  if(!site) redirect("/entrar?status=config");
  const db=await createServerSupabase();
  const {error}=await db.auth.signUp({...parsed.data, options:{emailRedirectTo:new URL("/auth/confirm",site).href}});
  if(error) redirect("/entrar?status=error");
  redirect("/entrar?status=checkemail");
}
export async function logout() {
  const db=await createServerSupabase();
  await db.auth.signOut();
  redirect("/");
}
