"use client";
import { useState } from "react";
export function CopyPix({pix}:{pix:string}) {
  const [message,setMessage]=useState("");
  async function copy() {
    try { await navigator.clipboard.writeText(pix.replace(/\D/g,""));setMessage("Chave Pix copiada."); }
    catch { setMessage("Copie o CNPJ exibido acima manualmente."); }
  }
  return <div className="mt-5"><button type="button" onClick={copy} className="cta cursor-pointer">Copiar chave Pix</button><p className="mt-2 text-sm text-muted" role="status">{message}</p></div>;
}
