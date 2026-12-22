import type {Metadata} from "next";
import {getSiteContent} from "@/lib/site-content";
import {contactLink} from "@/lib/institution";
import {isConfigured} from "@/lib/supabase/access";
import {createServerSupabase} from "@/lib/supabase/server";
export const metadata:Metadata={title:"Loja"};
export default async function Loja(){
  const {texts}=await getSiteContent();
  let products:{id:string;name:string;description:string;shop_variants:{price_cents:number;stock_quantity:number}[]}[]=[];
  let failed=false;
  if(isConfigured()){
    const db=await createServerSupabase();
    const {data,error}=await db.from("shop_products").select("id,name,description,shop_variants(price_cents,stock_quantity)").eq("published",true).eq("shop_variants.active",true).order("name");
    if(error)failed=true;else products=data||[];
  }
  return <section className="shell py-16"><h1 className="display text-5xl md:text-6xl">{texts.shopTitle}</h1>
    {products.length>0?<div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{products.map(p=>{const variants=p.shop_variants||[];const prices=variants.map(v=>v.price_cents);return <article className="border border-[var(--line)] bg-white p-6" key={p.id}><h2 className="display text-2xl">{p.name}</h2><p className="mt-3 text-muted">{p.description}</p>{prices.length>0&&<p className="mt-4 font-semibold">{new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(Math.min(...prices)/100)}</p>}<p className="mt-3 text-sm text-muted">{variants.some(v=>v.stock_quantity>0)?"Consulte disponibilidade e compra com a comunidade.":"Sem estoque no momento."}</p>{contactLink("Olá! Gostaria de saber mais sobre "+p.name+".")&&<a className="text-link mt-4 inline-block" href={contactLink("Olá! Gostaria de saber mais sobre "+p.name+".")!}>Consultar produto</a>}</article>})}</div>:<div className="mt-10 border border-[var(--line)] p-8 md:p-12"><h2 className="display text-3xl">{failed?"Catálogo indisponível":"Em preparação"}</h2><p className="mt-4 text-muted">{failed?"Tente novamente mais tarde.":texts.shopEmpty}</p>{contactLink("Olá! Gostaria de saber mais sobre a loja.")&&<a className="text-link mt-5 inline-block" href={contactLink("Olá! Gostaria de saber mais sobre a loja.")!}>Fale com a comunidade</a>}</div>}
  </section>;
}
