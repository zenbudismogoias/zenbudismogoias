import { NextRequest,NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { isConfigured } from "@/lib/supabase/access";
export async function GET(request:NextRequest) {
  const code=request.nextUrl.searchParams.get("code");
  if(code && isConfigured()){
    const db=await createServerSupabase();
    const {error}=await db.auth.exchangeCodeForSession(code);
    if(!error)return NextResponse.redirect(new URL("/associados",request.url));
  }
  return NextResponse.redirect(new URL("/entrar?status=error",request.url));
}
