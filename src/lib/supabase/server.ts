import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { readSupabaseConfig } from "./config";
export async function createServerSupabase() {
  const {url,publishableKey}=readSupabaseConfig();
  const cookieStore=await cookies();
  return createServerClient(url,publishableKey,{cookies:{
    getAll:()=>cookieStore.getAll(),
    setAll(values) {
      try { values.forEach(({name,value,options})=>cookieStore.set(name,value,options)); }
      catch { /* Auth refresh boundary to be implemented before protected routes. */ }
    }
  }});
}
