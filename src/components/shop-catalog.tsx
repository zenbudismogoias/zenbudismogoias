"use client";
import Image from "next/image";
import {useState,useSyncExternalStore} from "react";
import {ShoppingBag,ArrowRight,Minus,Plus,Trash2} from "lucide-react";
export type ShopProduct={id:string;name:string;description:string;category:string;photo?:{url:string;alt:string;width:number;height:number};shop_variants:{id:string;name:string;price_cents:number;stock_quantity:number;reserved_quantity:number}[]};
type Line={id:string;quantity:number};
const brl=(n:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(n/100);
const subscribe=(callback:()=>void)=>{window.addEventListener("izg-cart",callback);window.addEventListener("storage",callback);return()=>{window.removeEventListener("izg-cart",callback);window.removeEventListener("storage",callback);}};
const read=(key:string)=>{try{return localStorage.getItem(key)||"[]"}catch{return "[]"}};
function parse(raw:string):Line[]{try{const rows=JSON.parse(raw);return Array.isArray(rows)?rows.filter(r=>r&&typeof r.id==="string"&&Number.isInteger(r.quantity)&&r.quantity>0&&r.quantity<=20).slice(0,50):[]}catch{return []}}
export function ShopCatalog({products,demo,canCheckout,serviceVersion}:{products:ShopProduct[];demo:boolean;canCheckout:boolean;serviceVersion?:string}){
 const key=demo?"izg-cart-demo-v1":"izg-cart-v1";
 const stored=useSyncExternalStore(subscribe,()=>read(key),()=>"[]");
 const [fallback,setFallback]=useState<Line[]|null>(null);
 const [category,setCategory]=useState("Todas"),[open,setOpen]=useState(false),[review,setReview]=useState(false),[finished,setFinished]=useState(false),[requestId,setRequestId]=useState("");
 const categories=["Todas",...Array.from(new Set(products.map(p=>p.category))).sort((a,b)=>a.localeCompare(b,"pt-BR"))];
 const available=new Map(products.flatMap(p=>p.shop_variants.map(v=>[v.id,{p,v,stock:Math.min(20,Math.max(0,v.stock_quantity-v.reserved_quantity))}] as const)));
 const lines=(fallback??parse(stored)).flatMap(line=>{const item=available.get(line.id);return item&&item.stock>0?[{...line,quantity:Math.min(line.quantity,item.stock),...item}]:[]});
 const save=(next:Line[])=>{try{localStorage.setItem(key,JSON.stringify(next));window.dispatchEvent(new Event("izg-cart"));}catch{setFallback(next)}setFinished(false);setRequestId(crypto.randomUUID());};
 const adjust=(id:string,quantity:number)=>{const item=available.get(id);if(!item)return;const next=lines.filter(l=>l.id!==id).map(l=>({id:l.id,quantity:l.quantity}));if(quantity>0&&item.stock>0)next.push({id,quantity:Math.min(item.stock,quantity)});save(next);};
 const add=(id:string,qty:number,now:boolean)=>{adjust(id,(lines.find(l=>l.id===id)?.quantity||0)+qty);setOpen(true);setReview(now);requestAnimationFrame(()=>document.getElementById("carrinho")?.scrollIntoView({block:"start"}));};
 const total=lines.reduce((n,l)=>n+l.quantity*l.v.price_cents,0);
 return <>
 <div className="shop-toolbar"><div className="shop-filters" aria-label="Categorias">{categories.map(c=><button type="button" key={c} aria-pressed={category===c} onClick={()=>setCategory(c)}>{c}</button>)}</div><button type="button" className="cta" onClick={()=>{setOpen(!open);setReview(false);setFinished(false)}}><ShoppingBag size={19}/> Carrinho ({lines.reduce((n,l)=>n+l.quantity,0)})</button></div>
 {open&&<section id="carrinho" aria-label="Seu carrinho" className="cart-panel"><div className="cart-heading"><h2 className="display text-3xl">{review?"Revise seu pedido":"Seu carrinho"}</h2><button className="text-link" onClick={()=>{setOpen(false);setReview(false)}}>Fechar</button></div>{finished?<p role="status">Teste concluído. Nenhum pedido ou pagamento real foi criado.</p>:lines.length===0?<p>Seu carrinho está vazio.</p>:<>
 {lines.map(l=><article className="cart-line" key={l.id}>{l.p.photo&&<Image src={l.p.photo.url} alt={l.p.photo.alt} width={72} height={72} unoptimized/>}<div><strong>{l.p.name}</strong><p className="text-sm text-muted">{l.v.name} · {brl(l.v.price_cents)}</p></div><div className="cart-qty"><button aria-label="Diminuir quantidade" onClick={()=>adjust(l.id,l.quantity-1)}><Minus size={16}/></button><span>{l.quantity}</span><button aria-label="Aumentar quantidade" disabled={l.quantity>=l.stock} onClick={()=>adjust(l.id,l.quantity+1)}><Plus size={16}/></button></div><strong>{brl(l.quantity*l.v.price_cents)}</strong><button aria-label={"Remover "+l.p.name} onClick={()=>adjust(l.id,0)}><Trash2 size={18}/></button></article>)}
 <div className="cart-total"><span>Subtotal</span><strong>{brl(total)}</strong></div><p className="text-sm text-muted">Retirada no templo.</p>
 {!review?<button className="cta" onClick={()=>{setReview(true);setRequestId(crypto.randomUUID())}}>Continuar com a compra <ArrowRight size={18}/></button>:<div className="cart-checkout"><h3 className="display text-2xl">Pagamento</h3>{demo?<><p className="text-sm text-muted">Compra simulada — não haverá cobrança.</p><button className="cta" onClick={()=>{save([]);setFinished(true)}}>Finalizar pedido de teste</button></>:canCheckout&&lines.length===1?<form action="/api/loja/checkout" method="post"><input type="hidden" name="requestId" value={requestId}/><input type="hidden" name="variantId" value={lines[0].id}/><input type="hidden" name="quantity" value={lines[0].quantity}/><input type="hidden" name="serviceVersion" value={serviceVersion}/><label className="flex items-start gap-2"><input type="checkbox" name="serviceAccept" value="yes" required/> Li e aceito os Termos de Serviço relativos a esta compra.</label><a className="text-link" href="/legal/servico" target="_blank" rel="noopener noreferrer">Consultar Termos de Serviço</a><button className="cta" disabled={!requestId||!serviceVersion}>Ir para pagamento de teste</button></form>:<p className="text-muted">{canCheckout?"O pagamento de teste aceita um produto por pedido. Você pode ajustar o carrinho.":"O checkout online ainda não está disponível."}</p>}</div>}
 </>}</section>}
 {categories.filter(c=>c!=="Todas"&&(category==="Todas"||category===c)).map(c=><section className="shop-category" key={c}><h2 className="display text-3xl">{c}</h2><div className="shop-catalog">{products.filter(p=>p.category===c).map(p=><ProductCard key={p.id} product={p} add={add}/>)}</div></section>)}
 </>;
}
function ProductCard({product:p,add}:{product:ShopProduct;add:(id:string,qty:number,now:boolean)=>void}){
 const variants=p.shop_variants;
 const [variant,setVariant]=useState(variants.find(v=>v.stock_quantity>v.reserved_quantity)?.id||variants[0]?.id||"");
 const [qty,setQty]=useState(1);
 const v=variants.find(v=>v.id===variant);
 const stock=v?Math.min(20,v.stock_quantity-v.reserved_quantity):0;
 const count=Math.min(qty,Math.max(stock,1));
 return <article className="product-card">{p.photo?<Image className="product-photo" src={p.photo.url} alt={p.photo.alt} width={p.photo.width} height={p.photo.height} unoptimized/>:<div className="product-photo product-photo-empty"><ShoppingBag size={35}/><span>Sem foto cadastrada</span></div>}
 <div className="product-card-info"><h3 className="display text-3xl">{p.name}</h3><p className="text-muted">{p.description}</p>{v&&<p className="product-price">{brl(v.price_cents)}</p>}<p className="text-sm">{stock>0?"Em estoque":"Indisponível"}</p>
 <div className="shop-buy-form">{variants.length>1&&<label>Variação<select value={variant} onChange={e=>{setVariant(e.target.value);setQty(1)}}>{variants.map(v=><option key={v.id} value={v.id}>{v.name} · {brl(v.price_cents)}</option>)}</select></label>}{stock>0&&<><label>Quantidade<input type="number" min={1} max={stock} value={count} onChange={e=>setQty(Math.max(1,Math.floor(Number(e.target.value)||1)))}/></label><button className="cta" onClick={()=>add(variant,count,true)}>Comprar agora</button><button className="cart-secondary" onClick={()=>add(variant,count,false)}><ShoppingBag size={17}/> Adicionar ao carrinho</button></>}</div></div></article>;
}
