export const TEST_ADMIN_EMAIL="zenbudismogoiania@gmail.com";
const TEST_DATABASE="https://hvqrefmnfnxpyypljeat.supabase.co";
const PREVIEW="https://zenbudismogoias-previa.onrender.com";
export function internalTestAccess(env:Record<string,string|undefined>=process.env){
 if(env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,"")!==TEST_DATABASE) return false;
 const site=env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/,"");
 return site===PREVIEW || (env.NODE_ENV==="development" && (site==="http://127.0.0.1:3001"||site==="http://localhost:3001"));
}
