"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";

export function DonationAmount({suggested=[25,50,100],monthly=true}:{suggested?:number[];monthly?:boolean}) {
  const [amount, setAmount] = useState(String(suggested[1]??suggested[0]??50));
  const [frequency, setFrequency] = useState("unique");
  const [open, setOpen] = useState(false);
  const numeric = /^\d{1,7}(?:[,.]\d{1,2})?$/.test(amount.trim()) ? Number(amount.replace(",", ".")) : 0;
  const valid = Number.isFinite(numeric) && numeric > 0;
  return <article className="donation-amount">
    <CreditCard size={26} strokeWidth={1.5} aria-hidden="true"/>
    <h3 className="display text-3xl">Cartão de crédito</h3>
    <p className="text-sm text-muted">O pagamento por cartão de crédito está em preparação. Você já pode experimentar a escolha do valor e da frequência.</p>
    <fieldset>
      <legend className="font-semibold text-sm">Frequência</legend>
      <div className="donation-choices">
        {[["unique","Única"],...(monthly?[["monthly","Mensal"]]:[])].map(([value,label])=><label key={value} className="donation-option"><input type="radio" name="frequency" value={value} checked={frequency===value} onChange={()=>{setFrequency(value);setOpen(false)}}/>{label}</label>)}
      </div>
    </fieldset>
    <fieldset>
      <legend className="font-semibold text-sm">Valor sugerido</legend>
      <div className="donation-choices">
        {suggested.map(String).map(value=><button type="button" key={value} aria-pressed={amount===value} onClick={()=>{setAmount(value);setOpen(false)}}>R$ {value}</button>)}
      </div>
      <label className="donation-custom"><span>Outro valor (R$)</span><input inputMode="decimal" value={amount} onChange={event=>{setAmount(event.target.value);setOpen(false)}} placeholder="0,00" aria-invalid={!valid}/></label>
    </fieldset>
    <button type="button" className="cta" disabled={!valid} onClick={()=>setOpen(true)}>Continuar com cartão</button>
    {open && <div role="status" className="donation-preview">
      <p className="font-semibold">{numeric.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})} · {frequency==="monthly"?"Mensal":"Única"}</p>
      <p className="mt-1 text-sm">O checkout seguro será disponibilizado após a autorização e a configuração do provedor. Nenhum pagamento foi realizado; não informe dados de cartão.</p>
    </div>}
  </article>;
}
