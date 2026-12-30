"use server";
import {requireStaffIdentity} from "@/lib/supabase/access";
import {validOtp} from "@/lib/admin-security";
import {redirect} from "next/navigation";
import {z} from "zod";
export type Enrollment={factorId?:string;qr?:string;secret?:string;error?:string};
export async function enrollAuthenticator(_previous:Enrollment,form:FormData):Promise<Enrollment>{
 const {db,user}=await requireStaffIdentity("either");
 const password=form.get("password");
 if(!user.email||typeof password!=="string"||!password||password.length>128)return {error:"Confirme sua senha."};
 const {error:passwordError}=await db.auth.signInWithPassword({email:user.email,password});
 if(passwordError)return {error:"Não foi possível confirmar a senha. Aguarde e tente novamente."};
 const {data:factors,error}=await db.auth.mfa.listFactors();
 if(error||!factors)return {error:"Não foi possível consultar os autenticadores."};
 if(factors.all.some(f=>f.status==='verified'))return {error:"Já existe um autenticador. Recarregue a página para verificar."};
 for(const f of factors.all.filter(f=>f.status==='unverified'&&f.factor_type==='totp')){
  const {error:removeError}=await db.auth.mfa.unenroll({factorId:f.id});
  if(removeError)return {error:"Não foi possível reiniciar a configuração."};
 }
 const {data,error:enrollError}=await db.auth.mfa.enroll({factorType:'totp',issuer:'IZG',friendlyName:'Administração IZG'});
 if(enrollError||!data)return {error:"Não foi possível configurar o autenticador."};
 return {factorId:data.id,qr:data.totp.qr_code,secret:data.totp.secret};
}
export async function verifyAuthenticator(form:FormData){
 const {db,isAdmin}=await requireStaffIdentity("either");
 const code=form.get("code"),id=z.uuid().safeParse(form.get("factorId"));
 if(!validOtp(code)||!id.success)redirect("/admin/verificacao?status=invalid");
 const {data:factors,error}=await db.auth.mfa.listFactors();
 if(error||!factors||!factors.all.some(f=>f.id===id.data&&f.factor_type==='totp')||(factors.totp.length>0&&!factors.totp.some(f=>f.id===id.data)))redirect("/admin/verificacao?status=invalid");
 const {error:verifyError}=await db.auth.mfa.challengeAndVerify({factorId:id.data,code});
 if(verifyError)redirect("/admin/verificacao?status=invalid");
 redirect(isAdmin?"/admin":"/admin/privacidade");
}
