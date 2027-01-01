import "server-only";
import { notFound,redirect } from "next/navigation";
import {ADMIN_SESSION_SECONDS,recentTotp} from "@/lib/admin-security";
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
// This role check intentionally works before MFA so authorized staff can enroll.
export async function requireStaffIdentity(role:"admin"|"privacy"|"either"="admin") {
  const context=await requireIdentity();
  if(!context.user.email_confirmed_at)redirect("/entrar?status=restricted");
  if(internalTestAccess())await context.db.rpc("bootstrap_test_admin");
  const admin=role!=="privacy"?await context.db.from("izg_admins").select("user_id").eq("user_id",context.user.id).maybeSingle():null;
  const reviewer=role!=="admin"?await context.db.from("privacy_reviewers").select("user_id").eq("user_id",context.user.id).maybeSingle():null;
  if(!admin?.data&&!reviewer?.data)redirect("/entrar?status=restricted");
  return {...context,isAdmin:!!admin?.data,isReviewer:!!reviewer?.data};
}
export async function requireStaffMfa(role:"admin"|"privacy"="admin"){
 const context=await requireStaffIdentity(role);
 const {data,error}=await context.db.auth.mfa.getAuthenticatorAssuranceLevel();
 if(error||data?.currentLevel!=="aal2"||data.nextLevel!=="aal2"||!recentTotp(data.currentAuthenticationMethods,ADMIN_SESSION_SECONDS))redirect("/admin/verificacao");
 return context;
}
export async function requireAdmin(){return requireStaffMfa("admin");}
export async function requireShopAdmin(){
  if(institutionalMode())notFound();
  return requireAdmin();
}
