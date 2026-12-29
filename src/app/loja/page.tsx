import {notFound} from "next/navigation";
import {institutionalMode} from "@/lib/test-access";
import {currentDocuments} from "@/lib/legal";
import type {Metadata} from "next";
import Link from "next/link";
import {checkoutEnabled} from "@/lib/payments/shop-checkout";
import {ShopCatalog,type ShopProduct} from "@/components/shop-catalog";
import { ShoppingBag } from "lucide-react";
import {getSiteContent} from "@/lib/site-content";
import {contactLink} from "@/lib/institution";
import {isConfigured} from "@/lib/supabase/access";
import {createServerSupabase} from "@/lib/supabase/server";
import {demoCatalogEnabled} from "@/lib/test-access";
import {demoCatalog,demoProductImage} from "@/lib/catalog-demo";
export const metadata:Metadata={title:"Loja"};
type Product={id:string;name:string;description:string;category_id?:string|null;category?:string;shop_variants:{id:string;name:string;price_cents:number;stock_quantity:number;reserved_quantity:number}[]};
type Photo={url:string;alt:string;width:number;height:number};

export default async function Loja(){
  if(institutionalMode())notFound();
  const {texts}=await getSiteContent();
  let products:Product[]=[];
  const photos=new Map<string,Photo>();
  let failed=false;
  const categories=new Map<string,string>();
  const serviceDoc=(await currentDocuments()).servico;
  let canCheckout=checkoutEnabled()===true&&!!serviceDoc;
  const demo=demoCatalogEnabled();
  if(demo){
    canCheckout=false;
    products=demoCatalog.map(item=>({id:item.slug,name:item.name,description:item.description,category:item.category,shop_variants:[{price_cents:item.price,stock_quantity:item.stock,id:item.slug,name:"Padrão",reserved_quantity:0}]}));
    for(const product of demoCatalog) photos.set(product.slug,demoProductImage(product));
  }
  else if(isConfigured()){
    const db=await createServerSupabase();
    const categoryResult=await db.from("shop_categories").select("id,name");
    for(const c of categoryResult.data||[])categories.set(c.id,c.name);
    const {data,error}=await db.from("shop_products").select("id,name,description,category_id,shop_variants(id,name,price_cents,stock_quantity,reserved_quantity)").eq("published",true).eq("shop_variants.active",true).order("name");
    if(error){
      // Preserve browsing until the migration is installed, but fail closed for purchases.
      canCheckout=false;
      const legacy=await db.from("shop_products").select("id,name,description,category_id,shop_variants(id,name,price_cents,stock_quantity)").eq("published",true).eq("shop_variants.active",true).order("name");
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
      {demo&&<p className="text-sm text-muted">Prévia da loja · preços e estoque ilustrativos.</p>}
      <Link href="/loja/pedidos" className="text-link mt-4">Meus pedidos</Link>
    </div>
    {products.length>0?<ShopCatalog products={products.map(p=>({...p,category:p.category||categories.get(p.category_id||"")||"Outros",photo:photos.get(p.id)} satisfies ShopProduct))} demo={demo} canCheckout={canCheckout} serviceVersion={serviceDoc?.id}/>:<div className="shop-empty"><ShoppingBag size={30} strokeWidth={1.4} aria-hidden="true"/><h2 className="display text-3xl">{failed?"Catálogo indisponível":"Em preparação"}</h2><p className="text-muted">{failed?"Tente novamente mais tarde.":texts.shopEmpty}</p>{contactLink("Olá! Gostaria de saber mais sobre a loja.")&&<a className="text-link" href={contactLink("Olá! Gostaria de saber mais sobre a loja.")!}>Fale com a comunidade</a>}</div>}
  </section>;
}
