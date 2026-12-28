import {z} from "zod";
import {validInstitutionPix} from "./pix-validation";
export const donationDefaults={pixEnabled:false,transferEnabled:false,pix:"",pixCopyPaste:"",pixQrImage:"",bank:"",agency:"",account:"",suggested:[25,50,100],monthly:true};
export const donationSchema=z.object({
 pixEnabled:z.boolean(), transferEnabled:z.boolean(),
 pix:z.string().max(18), pixCopyPaste:z.string().max(700),
 pixQrImage:z.string().max(500).refine(s=>s===""||/^https:\/\/hvqrefmnfnxpyypljeat\.supabase\.co\/storage\/v1\/object\/public\/izg-site-media\/[a-f0-9-]{36}\.webp$/.test(s)||/^https:\/\/yyilycwcfygzhfxzrjnr\.supabase\.co\/storage\/v1\/object\/public\/izg-site-media\/[a-f0-9-]{36}\.webp$/.test(s)),
 bank:z.string().max(100),agency:z.string().max(20),account:z.string().max(30),
 suggested:z.array(z.number().int().min(1).max(100000)).min(1).max(6),monthly:z.boolean(),
}).refine(v=>!v.pixEnabled||v.pix.replace(/\D/g,"")==="58516756000178").refine(v=>!v.transferEnabled||!!(v.bank.trim()&&v.agency.trim()&&v.account.trim())).refine(v=>!v.pixCopyPaste||validInstitutionPix(v.pixCopyPaste));
