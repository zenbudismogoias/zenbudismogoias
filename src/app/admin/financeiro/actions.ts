"use server";
import {z} from "zod";
import {redirect} from "next/navigation";
import {requireShopAdmin} from "@/lib/supabase/access";
import {serviceDatabase} from "@/lib/supabase/service";
import {checkoutEnabled} from "@/lib/payments/shop-checkout";
const finish=(error:unknown)=>redirect("/admin/financeiro?status="+(error?"error":"saved"));
export async function recordExpense(form:FormData){
  const {db}=await requireShopAdmin();
  const raw=String(form.get("amount")||"").replace(",",".");
  if(!/^\d{1,7}(\.\d{1,2})?$/.test(raw))return finish(true);
  const [whole,fraction=""]=raw.split(".");
  const p=z.object({description:z.string().trim().min(1).max(250),amount_cents:z.number().int().positive().max(100000000),incurred_on:z.iso.date()}).safeParse({description:form.get("description"),amount_cents:Number(whole)*100+Number(fraction.padEnd(2,"0")),incurred_on:form.get("date")});
  if(!p.success||process.env.IZG_STORE_ENV!=="homologacao")return finish(true);
  const {error}=await db.from("shop_expenses").insert(p.data);finish(error);
}
export async function fulfill(form:FormData){
  const {db}=await requireShopAdmin();
  const p=z.object({id:z.uuid(),status:z.enum(["awaiting","ready","collected"])}).safeParse({id:form.get("id"),status:form.get("status")});
  if(!p.success)return finish(true);
  const {error}=await db.from("shop_orders").update({fulfillment_status:p.data.status}).eq("id",p.data.id).eq("status","paid");finish(error);
}
export async function cancelExpired(form:FormData){
  await requireShopAdmin();
  const p=z.uuid().safeParse(form.get("id"));
  if(!p.success||!checkoutEnabled()||form.get("confirmed")!=="yes")return finish(true);
  const {error}=await serviceDatabase().rpc("shop_cancel_expired_test_order",{p_order:p.data});finish(error);
}
