"use server";
import {validOtp} from "@/lib/admin-security";
import {requireAdmin} from "@/lib/supabase/access";
import {getSiteContent,contentSchema} from "@/lib/site-content";
import {donationSchema} from "@/lib/donation-config";
import {redirect} from "next/navigation";
import {randomUUID} from "node:crypto";
import sharp from "sharp";
const finish=(ok:boolean)=>redirect("/admin/dana?status="+(ok?"saved":"error"));
export async function saveDonation(form:FormData){
 const {db}=await requireAdmin();
 const current=await getSiteContent();
 if(!current.configured||String(form.get("revision")||"")!==current.revision)return finish(false);
 const checked=form.get("confirm")==="yes";
 const pixEnabled=form.get("pixEnabled")==="yes",transferEnabled=form.get("transferEnabled")==="yes";
 if((pixEnabled||transferEnabled)&&!checked)return finish(false);
 const value=(key:string)=>String(form.get(key)||"").trim();
 const raw={pixEnabled,transferEnabled,pix:value("pix"),pixCopyPaste:value("pixCopyPaste"),pixQrImage:form.get("removeQr")==="yes"?"":current.donations.pixQrImage,bank:value("bank"),agency:value("agency"),account:value("account"),suggested:value("suggested").split(",").map(Number),monthly:form.get("monthly")==="yes"};
 const otp=form.get("otp");
 if(!validOtp(otp))return finish(false);
 const {data:factors,error:factorError}=await db.auth.mfa.listFactors();
 const factor=factors?.totp[0];
 if(factorError||!factor)return finish(false);
 const {error:verifyError}=await db.auth.mfa.challengeAndVerify({factorId:factor.id,code:otp});
 if(verifyError)return finish(false);
 const file=form.get("qr");
 if(raw.pixCopyPaste!==current.donations.pixCopyPaste)raw.pixQrImage="";
 if(!donationSchema.safeParse(raw).success)return finish(false);
 if(file instanceof File&&file.size>0){
  if(!checked||!raw.pixCopyPaste||file.size>4194304||!["image/png","image/jpeg","image/webp"].includes(file.type))return finish(false);
  let image:Buffer;try{image=await sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:4000000}).webp({lossless:true}).toBuffer();}catch{return finish(false);}
  const path=randomUUID()+".webp";const {error}=await db.storage.from("izg-site-media").upload(path,image,{contentType:"image/webp",upsert:false});if(error)return finish(false);
  raw.pixQrImage=db.storage.from("izg-site-media").getPublicUrl(path).data.publicUrl;
 }
 if(raw.pixQrImage&&!raw.pixCopyPaste)return finish(false);
 const parsed=donationSchema.safeParse(raw);if(!parsed.success)return finish(false);
 const content=contentSchema.parse({texts:current.texts,schedule:current.schedule,gallery:current.gallery,visuals:current.visuals,donations:parsed.data});
 const updated_at=new Date().toISOString();
 if(!current.revision){const {error}=await db.from("site_content").insert({key:"site",content,updated_at});return finish(!error);}
 const {data,error}=await db.from("site_content").update({content,updated_at}).eq("key","site").eq("updated_at",current.revision).select("key").maybeSingle();return finish(!error&&!!data);
}
