import "server-only";
import {institutionalMode} from "@/lib/test-access";
import {MercadoPagoConfig,Preference,Payment} from "mercadopago";
import {createHmac,timingSafeEqual} from "node:crypto";
import {z} from "zod";
export function checkoutEnabled(){
  const url=process.env.NEXT_PUBLIC_SITE_URL;
  return !institutionalMode() && process.env.IZG_STORE_ENV==="homologacao" && process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,"")==="https://hvqrefmnfnxpyypljeat.supabase.co" && process.env.MERCADO_PAGO_TEST_ENABLED==="true" && !!process.env.MERCADO_PAGO_ACCESS_TOKEN?.startsWith("TEST-") && !!process.env.MERCADO_PAGO_WEBHOOK_SECRET && !!process.env.SUPABASE_SERVICE_ROLE_KEY && !!url && url.startsWith("https://");
}
function client(){
  if(!checkoutEnabled())throw new Error("Checkout de teste indisponível.");
  return new MercadoPagoConfig({accessToken:process.env.MERCADO_PAGO_ACCESS_TOKEN!,options:{timeout:10000}});
}
export async function preference(order:{id:string;expires_at:string;product_name:string;quantity:number;unit_price_cents:number;variant_id:string}){
  const site=new URL(process.env.NEXT_PUBLIC_SITE_URL!);
  const back=new URL("/loja/pedidos",site).href;
  const item={id:order.variant_id,title:order.product_name.slice(0,120),quantity:order.quantity,currency_id:"BRL",unit_price:order.unit_price_cents/100};
  const p=await new Preference(client()).create({body:{items:[item],external_reference:order.id,notification_url:new URL("/api/loja/webhook",site).href+"?source_news=webhooks",back_urls:{success:back,pending:back,failure:back},expires:true,expiration_date_from:new Date().toISOString(),expiration_date_to:order.expires_at,payment_methods:{excluded_payment_types:[{id:"ticket"},{id:"bank_transfer"}]}}, requestOptions:{idempotencyKey:order.id}});
  const link=p.sandbox_init_point?new URL(p.sandbox_init_point):null;
  if(!p.id||!link||link.protocol!=="https:"||!/(^|\.)mercadopago\.com\.br$/.test(link.hostname))throw new Error("Checkout de teste inválido.");
  return {id:p.id,url:link.href};
}
export function validSignature(request:Request,paymentId:string){
  const secret=process.env.MERCADO_PAGO_WEBHOOK_SECRET;
  const signature=request.headers.get("x-signature")||"";
  const requestId=request.headers.get("x-request-id");
  const parts=Object.fromEntries(signature.split(",").map(part=>part.trim().split("=")));
  if(!secret||!requestId||!/^\d{10,13}$/.test(parts.ts||"")||!/^\w{64}$/.test(parts.v1||"")||!/^[0-9a-f]{64}$/i.test(parts.v1))return false;
  const ts=Number(parts.ts)*(parts.ts.length===10?1000:1);
  if(Math.abs(Date.now()-ts)>10*60*1000)return false;
  const digest=createHmac("sha256",secret).update(`id:${paymentId.toLowerCase()};request-id:${requestId};ts:${parts.ts};`).digest();
  return timingSafeEqual(digest,Buffer.from(parts.v1,"hex"));
}
export async function readPayment(id:string){
  if(!/^\d{1,30}$/.test(id))throw new Error("Identificador inválido.");
  const p=await new Payment(client()).get({id});
  const ref=z.uuid().safeParse(p.external_reference);
  if(!ref.success||p.live_mode!==false||p.currency_id!=="BRL"||String(p.id)!==id||!p.status||typeof p.transaction_amount!=="number"||!p.date_last_updated)return null;
  const amount=Math.round(p.transaction_amount*100);
  const net=p.transaction_details?.net_received_amount;
  if(!Number.isSafeInteger(amount)||amount<0)return null;
  return {orderId:ref.data,paymentId:id,status:p.status,amount,net:typeof net==="number"&&Number.isFinite(net)&&net>=0?Math.round(net*100):null,updatedAt:p.date_last_updated};
}
