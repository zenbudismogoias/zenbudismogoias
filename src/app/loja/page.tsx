import type {Metadata} from "next";
import Image from "next/image";
import Link from "next/link";
import {randomUUID} from "node:crypto";
import {checkoutEnabled} from "@/lib/payments/shop-checkout";
import {BuyPreview} from "@/components/buy-preview";
import { ShoppingBag, ArrowUpRight } from "lucide-react";
import {getSiteContent} from "@/lib/site-content";
import {contactLink} from "@/lib/institution";
import {isConfigured} from "@/lib/supabase/access";
import {createServerSupabase} from "@/lib/supabase/server";
import {demoCatalog,demoProductImage} from "@/lib/catalog-demo";
export const metadata:Metadata={title:"Loja"};
type Product={id:string;name:string;description:string;shop_variants:{id:string;name:string;price_cents:number;stock_quantity:number;reserved_quantity:number}[]};
type Photo={url:string;alt:string;width:number;height:number};
const money=new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
export default async function Loja(){
  const {texts}=await getSiteContent();
  let products:Product[]=[];
  const photos=new Map<string,Photo>();
  let failed=false;
  let canCheckout=checkoutEnabled()===true;
  const demo=process.env.NODE_ENV==="development" && process.env.IZG_DEMO_CATALOG_ENABLED==="true";
  if(demo){
    products=demoCatalog.map(item=>({id:item.slug,name:item.name,description:item.description,shop_variants:[{price_cents:item.price,stock_quantity:item.stock,id:item.slug,name:"Padrão",reserved_quantity:0}]}));
    for(const product of demoCatalog) photos.set(product.slug,demoProductImage(product));
  }
  else if(isConfigured()){
    const db=await createServerSupabase();
    const {data,error}=await db.from("shop_products").select("id,name,description,shop_variants(id,name,price_cents,stock_quantity,reserved_quantity)").eq("published",true).eq("shop_variants.active",true).order("name");
    if(error){
      // Preserve browsing until the migration is installed, but fail closed for purchases.
      canCheckout=false;
      const legacy=await db.from("shop_products").select("id,name,description,shop_variants(id,name,price_cents,stock_quantity)").eq("published",true).eq("shop_variants.active",true).order("name");
      if(legacy.error)failed=true;else products=(legacy.data||[]).map(p=>({...p,shop_variants:p.shop_variants.map(v=>({...v,reserved_quantity:0}))}));
    }else products=data||[];
    if(products.length){
      const result=await db.from("shop_product_images").select("product_id,path,alt,width,height").in("product_id",products.map(p=>p.id));
      if(!result.error)for(const image of result.data||[]){
        photos.set(image.product_id,{...image,url:db.storage.from("izg-site-media").getPublicUrl(image.path).data.publicUrl});
      }
    }
  }
  return <section className="shell shop-section">
    <div className="shop-intro">
      <h1 className="display text-5xl md:text-7xl">{texts.shopTitle}</h1>
      <p>{texts.shopDescription}</p>
      <Link href="/loja/pedidos" className="text-link mt-4">Meus pedidos</Link>
    </div>
    {demo&&<p role="status" className="shop-demo">Catálogo de demonstração local. Imagens ilustrativas, preços e estoques de teste; nenhuma compra será realizada.</p>}
    {products.length>0?<div className="shop-catalog">{products.map(p=>{
      const variants=p.shop_variants||[];
      const available=variants.filter(v=>v.stock_quantity-v.reserved_quantity>0);
      const prices=(available.length?available:variants).map(v=>v.price_cents);
      const photo=photos.get(p.id);
      const link=!demo&&available.length>0?contactLink("Olá! Gostaria de saber mais sobre "+p.name+"."):null;
      return <article className="product-card" key={p.id}>
        {photo?<Image className="product-photo" src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} unoptimized/>:<div className="product-photo product-photo-empty"><ShoppingBag size={35} strokeWidth={1.2} aria-hidden="true"/><span>Sem foto cadastrada</span></div>}
        <div className="product-card-info"><h2 className="display text-3xl">{p.name}</h2><p className="text-muted">{p.description}</p>
        {prices.length>0&&<p className="product-price">{new Set(prices).size>1?"A partir de ":""}{money.format(Math.min(...prices)/100)}</p>}
        <p className="text-sm">{demo?(available.length?"Disponibilidade de teste":"Sem estoque (teste)"):(available.length?"Em estoque":"Sem estoque no momento")}</p>
        {demo&&available.length>0&&<BuyPreview name={p.name} price={available[0].price_cents} stock={available[0].stock_quantity}/>}
        {!demo&&available.length>0&&canCheckout&&<form action="/api/loja/checkout" method="post" className="shop-buy-form"><input type="hidden" name="requestId" value={randomUUID()}/><label>Variação<select name="variantId" required>{available.map(v=><option key={v.id} value={v.id}>{v.name} · {money.format(v.price_cents/100)}</option>)}</select></label><label>Quantidade<input name="quantity" type="number" min={1} max={20} defaultValue={1} required/></label><button className="cta">Comprar (teste)</button><p className="text-sm text-muted">Pagamento em ambiente de teste, retirada no templo.</p></form>}
        {!demo&&available.length>0&&!canCheckout&&<p className="text-sm text-muted">Compras online em preparação.</p>}
        {link&&<a className="text-link product-link" href={link}>Consultar produto <ArrowUpRight size={17} aria-hidden="true"/></a>}
        </div>
      </article>
    })}</div>:<div className="shop-empty"><ShoppingBag size={30} strokeWidth={1.4} aria-hidden="true"/><h2 className="display text-3xl">{failed?"Catálogo indisponível":"Em preparação"}</h2><p className="text-muted">{failed?"Tente novamente mais tarde.":texts.shopEmpty}</p>{contactLink("Olá! Gostaria de saber mais sobre a loja.")&&<a className="text-link" href={contactLink("Olá! Gostaria de saber mais sobre a loja.")!}>Fale com a comunidade</a>}</div>}
  </section>;
}
