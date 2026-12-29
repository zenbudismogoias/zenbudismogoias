import { NextRequest,NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/supabase/access";
import {internalTestAccess,institutionalMode} from "@/lib/test-access";
export async function GET(request:NextRequest) {
  const code=request.nextUrl.searchParams.get("code");
  if(code && isConfigured()){
    const db=await createServerSupabase();
    const {error}=await db.auth.exchangeCodeForSession(code);
    if(!error){
      if(request.nextUrl.searchParams.get("flow")==="recovery")return NextResponse.redirect(new URL("/redefinir-senha",request.url));
      const {data:{user}}=await db.auth.getUser();
      if(user&&internalTestAccess())await db.rpc("bootstrap_test_admin");
      const {data:admin}=user?await db.from("izg_admins").select("user_id").eq("user_id",user.id).maybeSingle():{data:null};
      if(institutionalMode()&&!admin){await db.auth.signOut();return NextResponse.redirect(new URL("/associados",request.url));}
      return NextResponse.redirect(new URL(admin?"/admin":"/associados",request.url));
    }
  }
  return NextResponse.redirect(new URL("/entrar?status=error",request.url));
}
