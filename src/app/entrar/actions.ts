"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/supabase/access";
import {currentDocuments,matchesOnboarding} from "@/lib/legal";
import {internalTestAccess,TEST_ADMIN_EMAIL,institutionalMode} from "@/lib/test-access";
const credentials=z.object({email:z.email(),password:z.string().min(1).max(128)});
const newCredentials=credentials.extend({password:z.string().min(10).max(128)});
export async function login(form:FormData) {
  if(!isConfigured()) redirect("/entrar?status=config");
  const parsed=credentials.safeParse({email:form.get("email"),password:form.get("password")});
  if(!parsed.success) redirect("/entrar?status=invalid");
  const db=await createServerSupabase();
  const {error}=await db.auth.signInWithPassword(parsed.data);
  if(error) redirect(error.status===429?"/entrar?status=rate":"/entrar?status=invalid");
  const {data:{user}}=await db.auth.getUser();
  if(user && internalTestAccess()) await db.rpc("bootstrap_test_admin");
  const {data:admin}=user?await db.from("izg_admins").select("user_id").eq("user_id",user.id).maybeSingle():{data:null};
  if(institutionalMode()&&(!admin||!user?.email_confirmed_at)){await db.auth.signOut();redirect("/entrar?status=restricted");}
  redirect(admin?"/admin":"/associados");
}
export async function register(form:FormData) {
  if(institutionalMode())redirect("/associados");
  if(!isConfigured()) redirect("/entrar?status=config");
  const test=internalTestAccess();
  if(!test&&!matchesOnboarding(form,await currentDocuments()))redirect("/entrar?modo=cadastro&status=legal");
  const parsed=newCredentials.safeParse({email:form.get("email"),password:form.get("password")});
  if(!parsed.success||parsed.data.password!==form.get("confirmPassword")) redirect("/entrar?status=password");
  const site=process.env.NEXT_PUBLIC_SITE_URL;
  if(test ? parsed.data.email.toLowerCase()!==TEST_ADMIN_EMAIL : process.env.IZG_REGISTRATION_ENABLED!=="true" && parsed.data.email.toLowerCase()!==process.env.IZG_ADMIN_SETUP_EMAIL?.toLowerCase()) redirect("/entrar?status=registration");
  if(!site) redirect("/entrar?status=config");
  const db=await createServerSupabase();
  const {data,error}=await db.auth.signUp({...parsed.data, options:{emailRedirectTo:new URL("/auth/confirm",site).href}});
  if(error) redirect("/entrar?status=error");
  if(test&&data.session){await db.auth.signOut();redirect("/entrar?status=confirmation_required");}
  redirect("/entrar?status=checkemail");
}
export async function logout() {
  const db=await createServerSupabase();
  await db.auth.signOut();
  redirect("/");
}

export async function requestPasswordReset(form:FormData){
 if(!isConfigured()||!process.env.NEXT_PUBLIC_SITE_URL)redirect("/entrar?status=config");
 const email=z.email().safeParse(form.get("email"));
 if(!email.success)redirect("/entrar?status=invalid");
 const db=await createServerSupabase();
 await db.auth.resetPasswordForEmail(email.data,{redirectTo:new URL("/auth/confirm?flow=recovery",process.env.NEXT_PUBLIC_SITE_URL).href});
 redirect("/entrar?status=resetrequested");
}
export async function updatePassword(form:FormData){
 if(!isConfigured())redirect("/entrar?status=config");
 const db=await createServerSupabase();const {data:{user}}=await db.auth.getUser();
 if(!user)redirect("/entrar?status=expired");
 const password=z.string().min(10).max(128).safeParse(form.get("password"));
 if(!password.success||password.data!==form.get("confirmPassword"))redirect("/redefinir-senha?status=invalid");
 const {error}=await db.auth.updateUser({password:password.data});
 if(error)redirect("/redefinir-senha?status=error");
 await db.auth.signOut({scope:"global"});
 redirect("/entrar?status=resetdone");
}
