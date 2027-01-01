"use client";
import {useActionState} from "react";
import Image from "next/image";
import {enrollAuthenticator,verifyAuthenticator,type Enrollment} from "./actions";
export function EnrollmentForm(){
 const [state,action,pending]=useActionState(enrollAuthenticator,{} as Enrollment);
 return <div className="mt-6 grid gap-4">
  {state.error&&<p role="alert" className="cms-status">{state.error}</p>}
  {!state.factorId?<form action={action} className="admin-form"><label>Confirme sua senha<input name="password" type="password" autoComplete="current-password" maxLength={128} required/></label><button className="cta" disabled={pending}>{pending?"Configurando…":"Gerar QR Code do autenticador"}</button></form>:<form action={verifyAuthenticator} className="admin-form"><p>Abra um aplicativo autenticador (como Google Authenticator ou Microsoft Authenticator), adicione uma conta e escaneie este QR Code. Não compartilhe esta tela.</p>{state.qr&&<Image src={state.qr} alt="QR Code de configuração privada" width={220} height={220} unoptimized/>}<details><summary>Não consigo escanear</summary><p className="break-all">{state.secret}</p></details><input type="hidden" name="factorId" value={state.factorId}/><label>Código do autenticador<input name="code" autoComplete="one-time-code" inputMode="numeric" maxLength={6} pattern="[0-9]{6}" required/></label><button className="cta">Ativar proteção</button></form>}
 </div>;
}
