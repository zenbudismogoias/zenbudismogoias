import "server-only";
import { notFound,redirect } from "next/navigation";
import { createServerSupabase } from "./server";

import {internalTestAccess,institutionalMode} from "@/lib/test-access";
export function isConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}
export async function requireIdentity() {
  if (!isConfigured()) redirect("/entrar?status=config");
  const db=await createServerSupabase();
  const {data:{user}}=await db.auth.getUser();
  if(!user) redirect("/entrar");
  return {db,user};
}
export async function requireMember() {
  if(institutionalMode())notFound();
  const context=await requireIdentity();
  if(internalTestAccess()) await context.db.rpc("bootstrap_test_admin");
  const {data,error}=await context.db.rpc("legal_ready");
  if(error||data!==true)redirect("/ingresso");
  return context;
}
export async function requireAdmin() {
  const context=institutionalMode()?await requireIdentity():await requireMember();
  const {data,error}=await context.db.from("izg_admins").select("user_id").eq("user_id",context.user.id).maybeSingle();
  if(error || !data || (institutionalMode()&&!context.user.email_confirmed_at)) redirect("/associados?status=denied");
  return context;
}

export async function requireShopAdmin(){
  if(institutionalMode())notFound();
  return requireAdmin();
}
