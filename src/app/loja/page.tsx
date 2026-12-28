import type {Metadata} from "next";
import Image from "next/image";
import { ShoppingBag, ArrowUpRight } from "lucide-react";
import {getSiteContent} from "@/lib/site-content";
import {contactLink} from "@/lib/institution";
import {isConfigured} from "@/lib/supabase/access";
import {createServerSupabase} from "@/lib/supabase/server";
export const metadata:Metadata={title:"Loja"};
type Product={id:string;name:string;description:string;shop_variants:{price_cents:number;stock_quantity:number}[]};
type Photo={url:string;alt:string;width:number;height:number};
const demoProducts:Product[]=[
  {id:"demo-1",name:"Zafu — exemplo",description:"Produto fictício para testar o catálogo.",shop_variants:[{price_cents:12900,stock_quantity:5}]},
  {id:"demo-2",name:"Livro — exemplo",description:"Produto fictício para testar a apresentação e o preço.",shop_variants:[{price_cents:4500,stock_quantity:2}]},
  {id:"demo-3",name:"Incenso — exemplo",description:"Produto fictício para testar o estado sem estoque.",shop_variants:[{price_cents:1800,stock_quantity:0}]}
];
const money=new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
export default async function Loja(){
  const {texts}=await getSiteContent();
  let products:Product[]=[];
  const photos=new Map<string,Photo>();
  let failed=false;
  const demo=process.env.NODE_ENV==="development" && process.env.IZG_DEMO_CATALOG_ENABLED==="true";
  if(demo) products=demoProducts;
  else if(isConfigured()){
    const db=await createServerSupabase();
    const {data,error}=await db.from("shop_products").select("id,name,description,shop_variants(price_cents,stock_quantity)").eq("published",true).eq("shop_variants.active",true).order("name");
    if(error)failed=true;else products=data||[];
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
    </div>
    {demo&&<p role="status" className="shop-demo">Catálogo de demonstração local. Produtos e preços fictícios; nenhuma compra será realizada.</p>}
    {products.length>0?<div className="shop-catalog">{products.map(p=>{
      const variants=p.shop_variants||[];
      const available=variants.filter(v=>v.stock_quantity>0);
      const prices=(available.length?available:variants).map(v=>v.price_cents);
      const photo=photos.get(p.id);
      const link=!demo&&available.length>0?contactLink("Olá! Gostaria de saber mais sobre "+p.name+"."):null;
      return <article className="product-card" key={p.id}>
        {photo?<Image className="product-photo" src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} unoptimized/>:<div className="product-photo product-photo-empty"><ShoppingBag size={35} strokeWidth={1.2} aria-hidden="true"/><span>Sem foto cadastrada</span></div>}
        <div className="product-card-info"><h2 className="display text-3xl">{p.name}</h2><p className="text-muted">{p.description}</p>
        {prices.length>0&&<p className="product-price">{new Set(prices).size>1?"A partir de ":""}{money.format(Math.min(...prices)/100)}</p>}
        <p className="text-sm">{available.length?"Em estoque":"Sem estoque no momento"}</p>
        {link&&<a className="text-link product-link" href={link}>Consultar produto <ArrowUpRight size={17} aria-hidden="true"/></a>}
        </div>
      </article>
    })}</div>:<div className="shop-empty"><ShoppingBag size={30} strokeWidth={1.4} aria-hidden="true"/><h2 className="display text-3xl">{failed?"Catálogo indisponível":"Em preparação"}</h2><p className="text-muted">{failed?"Tente novamente mais tarde.":texts.shopEmpty}</p>{contactLink("Olá! Gostaria de saber mais sobre a loja.")&&<a className="text-link" href={contactLink("Olá! Gostaria de saber mais sobre a loja.")!}>Fale com a comunidade</a>}</div>}
  </section>;
}
