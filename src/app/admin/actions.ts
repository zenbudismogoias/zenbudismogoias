"use server";
import {z} from "zod";
import {redirect} from "next/navigation";
import {requireAdmin} from "@/lib/supabase/access";
const id=z.string().uuid();
const name=z.string().trim().min(1).max(150);
const finish=(error:unknown)=>redirect("/admin?status="+(error?"error":"saved"));
export async function category(form:FormData){
  const {db}=await requireAdmin();
  const p=name.max(100).safeParse(form.get("name"));
  if(!p.success) return finish(true);
  const {error}=await db.from("shop_categories").insert({name:p.data});finish(error);
}
export async function product(form:FormData){
  const {db}=await requireAdmin();
  const p=z.object({name,category_id:id.nullable(),description:z.string().max(5000)}).safeParse({name:form.get("name"),category_id:form.get("category_id")||null,description:form.get("description")||""});
  if(!p.success)return finish(true);
  const {error}=await db.from("shop_products").insert(p.data);finish(error);
}
export async function variant(form:FormData){
  const {db}=await requireAdmin();
  const rawPrice=String(form.get("price")||"").replace(",",".");
  if(!/^\d{1,7}(\.\d{1,2})?$/.test(rawPrice))return finish(true);
  const [whole,fraction=""]=rawPrice.split(".");
  const cents=Number(whole)*100+Number(fraction.padEnd(2,"0"));
  const p=z.object({product_id:id,sku:z.string().trim().min(1).max(60),name:name.max(100),price_cents:z.number().int().positive(),weight_grams:z.number().int().nonnegative().nullable()}).safeParse({product_id:form.get("product_id"),sku:form.get("sku"),name:form.get("name"),price_cents:cents,weight_grams:form.get("weight")?Number(form.get("weight")):null});
  if(!p.success)return finish(true);
  const {error}=await db.from("shop_variants").insert(p.data);finish(error);
}
export async function movement(form:FormData){
  const {db}=await requireAdmin();
  const p=z.object({variant_id:id,delta:z.number().int().min(-1000000).max(1000000).refine(n=>n!==0),reason:z.string().trim().min(2).max(250)}).safeParse({variant_id:form.get("variant_id"),delta:Number(form.get("delta")),reason:form.get("reason")});
  if(!p.success)return finish(true);
  const {error}=await db.from("stock_movements").insert(p.data);finish(error);
}
export async function publish(form:FormData){
  const {db}=await requireAdmin();
  const p=id.safeParse(form.get("id"));
  if(!p.success)return finish(true);
  const {error}=await db.from("shop_products").update({published:form.get("published")==="true"}).eq("id",p.data);finish(error);
}

export async function uploadProductPhoto(form:FormData){
  const {db}=await requireAdmin();
  const p=z.object({product_id:id,alt:z.string().trim().min(1).max(200)}).safeParse({product_id:form.get("product_id"),alt:form.get("alt")});
  const file=form.get("image");
  if(!p.success || !(file instanceof File) || file.size<1 || file.size>4194304 || !["image/jpeg","image/png","image/webp"].includes(file.type) || form.get("approved")!=="yes")return finish(true);
  const {data:previous,error:lookupError}=await db.from("shop_product_images").select("path").eq("product_id",p.data.product_id).maybeSingle();
  if(lookupError)return finish(true);
  const {default:sharp}=await import("sharp");
  const {randomUUID}=await import("node:crypto");
  let result;
  try {
    result=await sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:25000000,failOn:"error"}).rotate().resize({width:1800,height:1800,fit:"inside",withoutEnlargement:true}).webp({quality:86}).toBuffer({resolveWithObject:true});
  }catch{return finish(true);}
  if(result.data.length>4194304)return finish(true);
  const path=randomUUID()+".webp";
  const bucket=db.storage.from("izg-site-media");
  const {error:uploadError}=await bucket.upload(path,result.data,{contentType:"image/webp",upsert:false});
  if(uploadError)return finish(true);
  const {error}=await db.from("shop_product_images").upsert({...p.data,path,width:result.info.width,height:result.info.height});
  if(error)await bucket.remove([path]);
  else if(previous?.path)await bucket.remove([previous.path]);
  finish(error);
}
