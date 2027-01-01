import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {before,after,test} from "node:test";
import {setTimeout as delay} from "node:timers/promises";
const base="http://127.0.0.1:3109";
let server;
const request=(path,options={})=>fetch(base+path,{redirect:"manual",signal:AbortSignal.timeout(10000),...options});
before(async()=>{
 server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","--hostname","127.0.0.1","--port","3109"],{env:{...process.env,NODE_ENV:"production",IZG_SITE_MODE:"institucional",NEXT_PUBLIC_SITE_URL:base,NEXT_PUBLIC_SUPABASE_URL:"",NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:"",IZG_CONTACT_EMAIL:"test@example.invalid",IZG_WHATSAPP_NUMBER:"5562996142536",IZG_DEMO_CATALOG_ENABLED:"true",MERCADO_PAGO_TEST_ENABLED:"false"},stdio:"ignore"});
 for(let i=0;i<60;i++){try{if((await request("/api/health")).ok)return;}catch{}await delay(350);}
 assert.fail("Servidor institucional não iniciou");
});
after(()=>server?.kill("SIGTERM"));
test("navegação institucional com contato, Dana e Enuves; sem loja",async()=>{
 const html=await (await request("/")).text();
 for(const path of ["/comunidade","/dana","/associados","/contato"])assert.ok(html.includes('href="'+path+'"'));
 assert.doesNotMatch(html, /href="\/loja"/);
 assert.doesNotMatch(html, /href="#visite"|href="#historia"/);
 assert.match(html,/Álbum de fotos da Sangha/);assert.match(html,/Foto anterior/);assert.match(html,/Próxima foto/);
 assert.match(html,/<iframe[^>]+title="Mapa da localização/);
});
test("associação pública orienta formulário, aplicativo e doações",async()=>{
 const response=await request("/associados");assert.equal(response.status,200);
 const html=await response.text();
 for(const s of ["https://www.enuv.es/Uy7I8yi","Associado(a)","com.enuves.tech","Acessar Dāna","Quero me associar ao templo"])assert.ok(html.includes(s),s);
 assert.doesNotMatch(html,/name="password"|Você será direcionado ao Enuves|Dana \(Generosidade\)/);
 assert.match(html,/href="\/dana"/);assert.match(html,/href="https:\/\/wa.me\/5562996142536/);
});
test("Dana distingue doação espontânea, boleto mensal, cartão e associação",async()=>{
 const html=await (await request("/dana")).text();
 for(const text of ["Pix","Boleto mensal","Cadastrar no Enuves","Cartão de crédito","aprovação da Mesa Diretora","contribuição espontânea","Solicitar chave Pix"])assert.ok(html.includes(text),text);
 assert.doesNotMatch(html,/Continuar com cartão|name="card-number"|Copiar chave Pix/);
 assert.match(html,/https:\/\/www.enuv.es\/Uy7I8yi/);
});
test("contato exibe canais e endereço",async()=>{
 const html=await (await request("/contato")).text();
 for(const s of ["instagram.com/zenbudismogoiania","wa.me/5562996142536","mailto:test@example.invalid","Jardim Goiás"])assert.ok(html.includes(s),s);
});
test("rotas da loja e ingresso indisponíveis; APIs de cobrança bloqueadas",async()=>{
 for(const path of ["/loja","/loja/pedidos","/ingresso","/admin/financeiro"])assert.equal((await request(path)).status,404,path);
 for(const path of ["/api/loja/checkout","/api/loja/webhook"])assert.equal((await request(path,{method:"POST"})).status,503,path);
});
test("login institucional não permite cadastro público",async()=>{
 const html=await (await request("/entrar?modo=cadastro")).text();
 assert.match(html,/Administração/);assert.doesNotMatch(html,/Primeiro acesso · Criar cadastro|Criar cadastro<\/button>/);
});
test("rodapé não divulga administração e rota direta permanece protegida",async()=>{
 const html=await(await request("/")).text();
 assert.match(html,/class="site-footer"/);assert.doesNotMatch(html,/Acesso administrativo/);
 assert.doesNotMatch(html,/href="\/admin"/);assert.match(html,/href="\/legal\/privacidade"/);
 assert.match(html,/instagram.com\/zenbudismogoiania/);
 for(const path of ["/admin/verificacao","/admin/auditoria","/admin/dana","/admin/conteudo"]){const protectedResponse=await request(path);assert.equal(protectedResponse.status,307,path);assert.match(protectedResponse.headers.get("location"),/\/entrar/);}
 const admin=await request("/admin");assert.equal(admin.status,307);
 assert.match(admin.headers.get("location"),/\/entrar/);
});
test("modo completo limitado a ambiente autorizado",async()=>{
 const {institutionalMode}=await import("../src/lib/test-access.ts");
 const env={NODE_ENV:"production",IZG_SITE_MODE:"desenvolvimento",NEXT_PUBLIC_SITE_URL:"https://zenbudismogoias.org.br",NEXT_PUBLIC_SUPABASE_URL:"https://yyilycwcfygzhfxzrjnr.supabase.co"};
 assert.equal(institutionalMode(env),true);
 assert.equal(institutionalMode({...env,NODE_ENV:"development"}),false);
 assert.equal(institutionalMode({...env,NEXT_PUBLIC_SITE_URL:"https://zenbudismogoias-previa.onrender.com",NEXT_PUBLIC_SUPABASE_URL:"https://hvqrefmnfnxpyypljeat.supabase.co"}),false);
 assert.equal(institutionalMode({...env,IZG_SITE_MODE:"institucional",NODE_ENV:"development"}),true);
});
