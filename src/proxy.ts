import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(!url || !key) return NextResponse.next({request});
  let response=NextResponse.next({request});
  const db=createServerClient(url,key,{cookies:{
    getAll:()=>request.cookies.getAll(),
    setAll(cookies) {
      cookies.forEach(({name,value})=>request.cookies.set(name,value));
      response=NextResponse.next({request});
      cookies.forEach(({name,value,options})=>response.cookies.set(name,value,options));
    }
  }});
  await db.auth.getClaims();
  return response;
}
export const config={matcher:["/associados/:path*","/admin/:path*","/entrar","/redefinir-senha","/auth/:path*","/loja/pedidos","/api/loja/checkout"]};
