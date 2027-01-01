import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { after, before, test } from "node:test";

const port = 3107;
const base = "http://127.0.0.1:" + port;
const fakePhone = "5500000000000";
let server;
let logs = "";

async function request(path, options = {}) {
  return fetch(base + path, { redirect: "manual", signal: AbortSignal.timeout(10000), ...options });
}

before(async () => {
  // Use a dedicated local server; never connect the smoke tests to a real database or payment provider.
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], {
    env: { ...process.env, NODE_ENV: "production", IZG_SITE_MODE: "desenvolvimento", NEXT_PUBLIC_SITE_URL: base,
      NEXT_PUBLIC_SUPABASE_URL: "", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
      IZG_REGISTRATION_ENABLED: "false", IZG_ADMIN_SETUP_EMAIL: "",
      IZG_CONTACT_EMAIL: "test@example.invalid", IZG_WHATSAPP_NUMBER: fakePhone,
      IZG_PIX_CNPJ: "", IZG_PIX_COPY_PASTE: "", IZG_PIX_QR_IMAGE: "", IZG_DEMO_CATALOG_ENABLED: "true", IZG_BANK_NAME: "", IZG_BANK_AGENCY: "", IZG_BANK_ACCOUNT: "",
      MERCADO_PAGO_TEST_ENABLED: "false", MERCADO_PAGO_ACCESS_TOKEN: "", MERCADO_PAGO_WEBHOOK_SECRET: "" },
    stdio: ["ignore", "pipe", "pipe"]
  });
  server.stdout.on("data", chunk => { logs = (logs + chunk).slice(-12000); });
  server.stderr.on("data", chunk => { logs = (logs + chunk).slice(-12000); });
  const deadline = Date.now() + 45000;
  while (Date.now() < deadline && server.exitCode === null) {
    try {
      const res = await request("/api/health");
      if (res.ok && (await res.json()).status === "ok") return;
    } catch { /* Wait for server startup. */ }
    await delay(300);
  }
  assert.fail("Servidor local não iniciou.\n" + logs);
});

after(async () => {
  if (server && server.exitCode === null && server.signalCode === null) {
    const exited = once(server, "exit");
    server.kill("SIGTERM");
    await Promise.race([exited, delay(3000)]);
    if (server.exitCode === null && server.signalCode === null) server.kill("SIGKILL");
  }
});

test("health retorna status ok e não permite cache", async () => {
  const response = await request("/api/health");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok" });
  assert.match(response.headers.get("cache-control") ?? "", /no-store/i);
});

for (const [path, expected] of [
  ["/", /Nossa história/],
  ["/comunidade", /Templo Yūkō-Ji|Sangha/],
  ["/loja", /Em preparação/],
  ["/dana", /Formas de contribuição/],
  ["/entrar", /O portal está em preparação/]
]) {
  test("página " + path + " responde com conteúdo esperado", async () => {
    const response = await request(path);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /text\/html/);
    assert.match(await response.text(), expected);
  });
}

test("home oferece navegação para loja, dana, associados e WhatsApp", async () => {
  const html = await (await request("/")).text();
  for (const path of ["/loja", "/dana", "/associados", "/comunidade"]) {
    assert.ok(html.includes('href="' + path + '"'), "Link ausente: " + path);
  }
  assert.ok(html.includes("https://wa.me/" + fakePhone + "?text="));
  assert.match(html, /Prática para iniciantes/);
  assert.match(html, /Mapa da localização do Templo/);
  assert.ok(!html.includes("Horários e localização"));
  assert.ok(html.indexOf('href="/dana"') < html.indexOf('href="/loja"'));
  assert.doesNotMatch(html,/Ver foto original|Encontros da Sangha|Sala de prática<\/figcaption>/);
  assert.match(html,/Sesshin/);
  assert.match(html,/Zendō/);
  assert.match(html, /Há registros de atividades da comunidade desde 2011/);
});

test("dana oferece contribuição mensal sem PIX ou cartão configurados", async () => {
  const html = await (await request("/dana")).text();
  assert.match(html, /Quero contribuir mensalmente/);
  assert.match(html, /Disponível após a configuração institucional/);
  assert.match(html, /pagamento por cartão de crédito está em preparação/);
  assert.match(html, /Continuar com cartão/);
  assert.doesNotMatch(html,/Se esta sugestão de colaboração|É possível cancelar sua contribuição mensal/);
  assert.doesNotMatch(html, /number-card|card-number|autocomplete="cc-number"/);
  assert.ok(html.includes("https://wa.me/" + fakePhone + "?text="));
});

for (const path of ["/associados", "/redefinir-senha", "/admin", "/admin/dana", "/admin/conteudo", "/admin/financeiro", "/loja/pedidos"]) {
  test("área restrita " + path + " redireciona visitante sem configuração de acesso", async () => {
    const response = await request(path);
    assert.ok([303, 307, 308].includes(response.status), "Esperado redirecionamento; recebido " + response.status);
    const location = new URL(response.headers.get("location") ?? "", base);
    assert.equal(location.origin, base);
    assert.equal(location.pathname, "/entrar");
    assert.equal(location.searchParams.get("status"), "config");
  });
}

test("login sem banco configurado não oferece cadastro", async () => {
  const html = await (await request("/entrar")).text();
  assert.doesNotMatch(html, /<button[^>]*>Criar cadastro<\/button>/);
});

test("rota inexistente retorna 404", async () => {
  assert.equal((await request("/rota-inexistente-teste-izg")).status, 404);
});

 test("produção não exibe catálogo de demonstração", async () => {
  const html = await (await request("/loja")).text();
  assert.doesNotMatch(html, /Catálogo de demonstração local/);
});

test("comunidade contém as fotos reais e a entrada de referência", async () => {
  const html = await (await request("/")).text();
  for (const photo of ["sala-zazen", "sangha-jardim", "jardim-templo", "entrada"]) {
    const response = await request("/media/sangha/" + photo + ".webp");
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /image\/webp/);
    assert.ok(html.includes("/media/sangha/" + photo + ".webp"));
  }
});

test("catálogo de referência contém uma imagem distinta por produto", async () => {
  const names = ["zafu", "zafu-zabuton", "banco-meditacao", "zafu-modelo-2", "samue", "oryoki", "kit-altar", "incenso", "livro-caminho-zen", "caneca-buddha", "camiseta-buddha", "ecobag-enso"];
  for (const name of names) {
    const response = await request("/media/catalogo-demo/" + name + ".webp");
    assert.equal(response.status, 200, name);
    assert.match(response.headers.get("content-type") ?? "", /image\/webp/);
  }
});

for (const path of ["/api/loja/checkout", "/api/loja/webhook"]) {
  test("pagamentos bloqueados sem configuração de teste: " + path, async () => {
    const response = await request(path, {method:"POST", headers:{"content-type":"application/json"},body:"{}"});
    assert.equal(response.status, 503);
  });
}

test("WhatsApp aparece em todas as páginas públicas",async()=>{
 for(const path of ["/","/comunidade","/dana","/loja","/entrar"]){
  const html=await (await request(path)).text();
  assert.ok(html.includes("https://wa.me/"+fakePhone+"?text="),path);
  assert.match(html,/Fale conosco pelo WhatsApp/);
 }
});
test("Pix estático valida CRC, recebedor e valor livre",async()=>{
 const {pixCrc,validInstitutionPix}=await import("../src/lib/pix-validation.ts");
 const tag=(key,value)=>key+String(value.length).padStart(2,"0")+value;
 const payload=(cnpj,amount="")=>tag("00","01")+tag("26",tag("00","br.gov.bcb.pix")+tag("01",cnpj))+tag("52","0000")+tag("53","986")+(amount?tag("54",amount):"")+tag("58","BR")+tag("59","INSTITUTO ZEN")+tag("60","GOIANIA")+tag("62",tag("05","***"))+"6304";
 const valid=payload("58516756000178");
 assert.equal(validInstitutionPix(valid+pixCrc(valid)),true);
 assert.equal(validInstitutionPix(valid+"0000"),false);
 const other=payload("11111111111111");assert.equal(validInstitutionPix(other+pixCrc(other)),false);
 const fixed=payload("58516756000178","50.00");assert.equal(validInstitutionPix(fixed+pixCrc(fixed)),false);
});

test("documentos públicos existem e não publicam minutas sem aprovação",async()=>{
 for(const slug of ["privacidade","uso","servico"]){
  const res=await request("/legal/"+slug);
  assert.equal(res.status,200);
  const html=await res.text();
  assert.match(html,/Documento em revisão/);
  assert.doesNotMatch(html,/PENDENTE:/);
  assert.equal((await request("/legal/"+slug+"/download")).status,404);
 }
 const html=await (await request("/privacidade")).text();
 assert.match(html,/mesmo sem uma conta/);
 assert.match(html,/test@example.invalid/);
 for(const path of ["/ingresso","/privacidade/meus-dados","/admin/privacidade"]){
  assert.equal((await request(path)).status,307);
 }
});
test("validação de ingresso recusa campos ausentes e versões antigas", async()=>{
 const {matchesOnboarding}=await import("../src/lib/legal-validation.ts");
 const docs=Object.fromEntries(["uso","privacidade","vinculo"].map(k=>[k,{id:k+"-v2"}]));
 const f=new FormData();
 assert.equal(matchesOnboarding(f,docs),false);
 for(const k of ["uso","privacidade","vinculo"]){f.set(k,"yes");f.set(k+"Version",k+"-v2");}
 f.set("adult","yes");
 assert.equal(matchesOnboarding(f,docs),true);
 f.delete("vinculo");assert.equal(matchesOnboarding(f,docs),false);
 f.set("vinculo","yes");f.set("usoVersion","uso-v1");assert.equal(matchesOnboarding(f,docs),false);
 assert.equal(matchesOnboarding(f,{}),false);
});
test("payload fictício de cartão não aparece na resposta nem logs com checkout desligado",async()=>{
 const marker="SYNTHETIC_CARD_MARKER_IZG";
 const res=await request("/api/loja/checkout",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:"cardNumber="+marker+"&cvv=000"});
 assert.equal(res.status,503);assert.doesNotMatch(await res.text(),new RegExp(marker));assert.doesNotMatch(logs,new RegExp(marker));
});

test("modo de primeiro acesso interno nunca libera produção",async()=>{
 const {internalTestAccess}=await import("../src/lib/test-access.ts");
 const testDb="https://hvqrefmnfnxpyypljeat.supabase.co";
 const local={NODE_ENV:"development",NEXT_PUBLIC_SITE_URL:"http://127.0.0.1:3001",NEXT_PUBLIC_SUPABASE_URL:testDb};
 assert.equal(internalTestAccess(local),true);
 assert.equal(internalTestAccess({...local,NODE_ENV:"production"}),false);
 assert.equal(internalTestAccess({...local,NEXT_PUBLIC_SUPABASE_URL:"https://yyilycwcfygzhfxzrjnr.supabase.co"}),false);
 assert.equal(internalTestAccess({...local,NEXT_PUBLIC_SITE_URL:"https://zenbudismogoias-previa.onrender.com",NODE_ENV:"production"}),true);
 assert.equal(internalTestAccess({...local,NEXT_PUBLIC_SITE_URL:"https://zenbudismogoias.org.br"}),false);
});

test("nome do templo ocupa duas linhas sem separar Yūkō-Ji",async()=>{
 const html=await (await request("/")).text();
 assert.match(html,/<h1 class="display community-hero-title community-hero-title--split"><span>Templo<\/span>\s*<br\s*\/?><span>Yūkō-Ji<\/span><\/h1>/);
});


test("catálogo demonstrativo só é habilitado localmente ou na homologação autorizada",async()=>{
 const {demoCatalogEnabled}=await import("../src/lib/test-access.ts");
 const preview={NODE_ENV:"production",IZG_DEMO_CATALOG_ENABLED:"true",NEXT_PUBLIC_SITE_URL:"https://zenbudismogoias-previa.onrender.com",NEXT_PUBLIC_SUPABASE_URL:"https://hvqrefmnfnxpyypljeat.supabase.co"};
 assert.equal(demoCatalogEnabled(preview),true);
 assert.equal(demoCatalogEnabled({...preview,IZG_DEMO_CATALOG_ENABLED:"false"}),false);
 assert.equal(demoCatalogEnabled({...preview,NEXT_PUBLIC_SITE_URL:"https://zenbudismogoias.org.br"}),false);
 assert.equal(demoCatalogEnabled({...preview,NEXT_PUBLIC_SUPABASE_URL:"https://outro-projeto.supabase.co"}),false);
 assert.equal(demoCatalogEnabled({...preview,NODE_ENV:"development",NEXT_PUBLIC_SITE_URL:"http://localhost:3001",NEXT_PUBLIC_SUPABASE_URL:""}),true);
});
