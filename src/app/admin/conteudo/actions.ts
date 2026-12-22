"use server";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/access";
import { contentSchema, defaults } from "@/lib/site-content";
const finish=(success:boolean)=>redirect("/admin/conteudo?status="+(success?"saved":"error"));
export async function saveContent(form:FormData){
 const {db}=await requireAdmin();
 const texts=Object.fromEntries(Object.keys(defaults).map(key=>[key,form.get(key)]));
 let schedule:unknown; try {schedule=JSON.parse(String(form.get("schedule")||"[]"));}catch{return finish(false);}
 const parsed=contentSchema.safeParse({texts,schedule});
 if(!parsed.success)return finish(false);
 const {error}=await db.from("site_content").upsert({key:"site",content:parsed.data,updated_at:new Date().toISOString()});
 finish(!error);
}
export async function uploadMedia(form:FormData){
 const {db}=await requireAdmin();
 const parsed=z.object({kind:z.enum(["gallery","logo"]),alt:z.string().trim().min(1).max(200),caption:z.string().max(300),position:z.coerce.number().int().min(0).max(10000)}).safeParse({kind:form.get("kind"),alt:form.get("alt"),caption:form.get("caption")||"",position:form.get("position")||0});
 const file=form.get("image");
 if(!parsed.success || !(file instanceof File) || file.size<1 || file.size>4194304 || !["image/jpeg","image/png","image/webp"].includes(file.type) || form.get("approved")!=="yes")return finish(false);
 let image:Buffer<ArrayBuffer>;
 let width=0,height=0;
 try {
  const pipeline=sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:25000000,failOn:"error"}).rotate().resize({width:1800,height:1800,fit:"inside",withoutEnlargement:true}).webp({quality:84});
  const result=await pipeline.toBuffer({resolveWithObject:true});
  image=result.data;width=result.info.width;height=result.info.height;
 } catch{return finish(false);}
 if(image.length>4194304)return finish(false);
 const path=randomUUID()+".webp";
 const {error:uploadError}=await db.storage.from("izg-site-media").upload(path,image,{contentType:"image/webp",upsert:false});
 if(uploadError)return finish(false);
 const {error}=await db.from("site_media").insert({...parsed.data,path,width,height});
 if(error)await db.storage.from("izg-site-media").remove([path]);
 finish(!error);
}
export async function editMedia(form:FormData) {
 const {db}=await requireAdmin();
 const p=z.object({id:z.uuid(),alt:z.string().trim().min(1).max(200),caption:z.string().max(300),position:z.coerce.number().int().min(0).max(10000)}).safeParse({id:form.get("id"),alt:form.get("alt"),caption:form.get("caption")||"",position:form.get("position")||0});
 if(!p.success)return finish(false);
 const {id,...values}=p.data;
 const {error}=await db.from("site_media").update(values).eq("id",id);finish(!error);
}
export async function removeMedia(form:FormData){
 const {db}=await requireAdmin();
 const p=z.uuid().safeParse(form.get("id"));
 if(!p.success||form.get("confirm")!=="yes")return finish(false);
 const {data,error}=await db.from("site_media").select("path").eq("id",p.data).single();
 if(error||!data)return finish(false);
 const {error:removeError}=await db.storage.from("izg-site-media").remove([data.path]);
 if(removeError)return finish(false);
 const {error:deleteError}=await db.from("site_media").delete().eq("id",p.data);
 finish(!deleteError);
}
