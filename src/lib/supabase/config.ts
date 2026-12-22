import { z } from "zod";
const schema = z.object({url:z.url(),publishableKey:z.string().min(1)});
export function readSupabaseConfig() {
  const result=schema.safeParse({url:process.env.NEXT_PUBLIC_SUPABASE_URL,publishableKey:process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY});
  if(!result.success) throw new Error("Configure as variáveis públicas do Supabase do IZG antes de acessar o banco.");
  return result.data;
}
