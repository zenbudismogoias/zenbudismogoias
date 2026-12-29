export const TEST_ADMIN_EMAIL="zenbudismogoiania@gmail.com";
const TEST_DATABASE="https://hvqrefmnfnxpyypljeat.supabase.co";
const PREVIEW="https://zenbudismogoias-previa.onrender.com";
export function internalTestAccess(env:Record<string,string|undefined>=process.env){
 if(env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,"")!==TEST_DATABASE) return false;
 const site=env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/,"");
 return site===PREVIEW || (env.NODE_ENV==="development" && (site==="http://127.0.0.1:3001"||site==="http://localhost:3001"));
}

// Demo is opt-in; a hosted build may show it only on the IZG preview and test database.
export function demoCatalogEnabled(env:Record<string,string|undefined>=process.env){
 if(env.IZG_DEMO_CATALOG_ENABLED!=="true") return false;
 return env.NODE_ENV==="development" || (env.NODE_ENV==="production" && internalTestAccess(env));
}

// Default to the institutional release in hosted builds. The full portal is
// available locally and can only be opened on the authorized test deployment.
export function institutionalMode(env:Record<string,string|undefined>=process.env){
 if(env.IZG_SITE_MODE==="institucional")return true;
 if(env.NODE_ENV==="development")return false;
 if(env.IZG_SITE_MODE==="desenvolvimento"){
  if(internalTestAccess(env))return false;
  if(!env.NEXT_PUBLIC_SUPABASE_URL && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(env.NEXT_PUBLIC_SITE_URL||""))return false;
 }
 return true;
}
