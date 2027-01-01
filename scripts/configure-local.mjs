import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";

const root = new URL("../", import.meta.url);
const filename = fileURLToPath(new URL(".env.development.local",root));
const pkg = JSON.parse(readFileSync(new URL("package.json",root),"utf8"));
if (pkg.name !== "zenbudismogoias") throw new Error("Execute somente no projeto IZG.");
const key = process.argv[2];
if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key || "")) {
  console.error("Informe a chave publishable (pública) do Supabase de homologação. Não use uma chave secret ou service_role.");
  process.exit(1);
}
const settings = {
  NEXT_PUBLIC_SUPABASE_URL:"https://hvqrefmnfnxpyypljeat.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:key,
  NEXT_PUBLIC_SITE_URL:"http://127.0.0.1:3001",
  IZG_ADMIN_SETUP_EMAIL:"zenbudismogoiania@gmail.com",
  IZG_REGISTRATION_ENABLED:"false",
  IZG_DEMO_CATALOG_ENABLED:"true",
  IZG_SITE_MODE:"desenvolvimento",
  IZG_STORE_ENV:"homologacao",
  MERCADO_PAGO_TEST_ENABLED:"false",
  MERCADO_PAGO_ACCESS_TOKEN:"",
  MERCADO_PAGO_WEBHOOK_SECRET:"",
  SUPABASE_SERVICE_ROLE_KEY:"",
};
const existing = existsSync(filename) ? readFileSync(filename,"utf8") : "";
// Preserve other local settings, including multiline values, by appending controlled
// development settings. Never version or print the file.
const marker = "# BEGIN IZG LOCAL (managed)";
const end = "# END IZG LOCAL (managed)";
const startAt=existing.indexOf(marker),endAt=existing.indexOf(end);
if((startAt<0)!==(endAt<0)||startAt>=0&&endAt<startAt)throw new Error("Bloco de configuração local incompleto. Revise .env.development.local.");
const preserved=startAt<0?existing:existing.slice(0,startAt)+existing.slice(endAt+end.length);
const next=preserved.trimEnd()+"\n"+marker+"\n"+Object.entries(settings).map(([k,v])=>k+"="+v).join("\n")+"\n"+end+"\n";
const parsed=parseEnv(next);
if(Object.entries(settings).some(([k,v])=>parsed[k]!==v))throw new Error("Configuração existente inválida. Revise .env.development.local.");
writeFileSync(filename,next,{encoding:"utf8",mode:0o600});
console.log("IZG: configuração local de homologação gravada em .env.development.local (ignorada pelo Git).");
console.log("Pare o servidor antigo e pressione F5 no VS Code.");
