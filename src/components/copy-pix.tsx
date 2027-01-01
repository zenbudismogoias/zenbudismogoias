"use client";
import { useState } from "react";
import { Copy } from "lucide-react";
export function CopyPix({pix,fullCode=false}:{pix:string;fullCode?:boolean}) {
  const [message,setMessage]=useState("");
  async function copy() {
    try { await navigator.clipboard.writeText(fullCode?pix:pix.replace(/\D/g,""));setMessage(fullCode?"Código Pix copiado.":"Chave Pix copiada."); }
    catch { setMessage("Selecione e copie o código manualmente."); }
  }
  return <div className="mt-4">
    {fullCode && <button type="button" onClick={copy} className="pix-code" title="Copiar código Pix" aria-label="Copiar Pix copia e cola"><span>{pix}</span><Copy size={17} aria-hidden="true"/></button>}
    <button type="button" onClick={copy} className="cta cursor-pointer"><Copy size={16} aria-hidden="true"/>{fullCode?"Copiar Pix copia e cola":"Copiar chave Pix"}</button>
    {message && <p className="mt-2 text-sm text-muted" role="status">{message}</p>}
  </div>;
}
