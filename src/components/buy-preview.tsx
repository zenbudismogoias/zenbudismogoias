"use client";
import {useState} from "react";
export function BuyPreview({name,price,stock}:{name:string;price:number;stock:number}){
  const [quantity,setQuantity]=useState(1);
  const [preview,setPreview]=useState(false);
  const format=(value:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(value/100);
  return <div className="shop-buy-form"><label>Quantidade<input type="number" min={1} max={Math.min(20,stock)} value={quantity} onChange={e=>{setQuantity(Math.max(1,Math.min(stock,20,Number(e.target.value)||1)));setPreview(false);}}/></label><button type="button" className="cta" onClick={()=>setPreview(true)}>Comprar · simulação</button>{preview&&<div role="status" className="shop-demo"><strong>{name}</strong><p>{quantity} × {format(price)} = {format(price*quantity)}</p><p>Simulação local; nenhum pedido ou cobrança foi criado.</p></div>}</div>;
}
