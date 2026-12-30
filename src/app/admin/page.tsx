import {institutionalMode} from "@/lib/test-access";
import Link from "next/link";
import Image from "next/image";
import {demoCatalog,demoProductImage} from "@/lib/catalog-demo";
import {requireAdmin} from "@/lib/supabase/access";
import {category,product,variant,movement,publish,uploadProductPhoto,updateProduct,updateVariant} from "./actions";
import {logout} from "@/app/entrar/actions";
const brl=(cents:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(cents/100);
export default async function Admin({searchParams}:{searchParams:Promise<{status?:string}>}){
  const {db}=await requireAdmin();
  const {status}=await searchParams;
  if(institutionalMode())return <section className="shell py-16"><h1 className="display text-5xl">Administração do site</h1><p className="mt-4 text-muted">Gerencie o conteúdo institucional, as imagens e as informações de contribuição.</p><div className="mt-8 flex flex-wrap gap-4"><Link href="/admin/conteudo" className="cta">Editar conteúdo e fotos</Link><Link href="/admin/dana" className="cta">Configurar Dāna</Link><Link href="/admin/auditoria" className="text-link">Histórico de alterações</Link><Link href="/admin/privacidade" className="text-link">Privacidade</Link><form action={logout}><button className="text-link">Sair</button></form></div></section>;
  const [cats,prods,vars,moves,memberCount]=await Promise.all([
    db.from("shop_categories").select("id,name").order("name"),
    db.from("shop_products").select("id,name,published,description,category_id").order("name"),
    db.from("shop_variants").select("id,product_id,name,sku,stock_quantity,price_cents,active").order("sku"),
    db.from("stock_movements").select("id,variant_id,delta,reason,created_at").order("created_at",{ascending:false}).limit(20),
    db.from("member_profiles").select("user_id",{count:"exact",head:true}),
  ]);
  const categories=cats.data||[],products=prods.data||[],variants=vars.data||[],movements=moves.data||[];
  const photoSchema=await db.from("shop_product_images").select("product_id,path,alt,width,height");
  const savedPhotos=new Map((photoSchema.data||[]).map(photo=>[photo.product_id,{...photo,url:db.storage.from("izg-site-media").getPublicUrl(photo.path).data.publicUrl}]));
  const error=[cats,prods,vars,moves,memberCount].some(result=>Boolean(result.error));
  return <section className="shell py-12"><div className="flex flex-wrap items-center justify-between gap-5"><div><p className="kicker">IZG · Administração</p><h1 className="display text-5xl">Gestão da loja</h1></div><div className="flex items-center gap-4"><Link href="/admin/financeiro" className="cta">Pedidos e financeiro</Link><Link href="/admin/dana" className="cta">Contribuições Dāna</Link><Link href="/admin/conteudo" className="cta">Editar conteúdo do site</Link><Link href="/admin/auditoria" className="text-link">Histórico de alterações</Link><Link href="/admin/privacidade" className="text-link">Privacidade</Link><Link href="/associados" className="text-link">Meu cadastro</Link><form action={logout}><button className="text-link">Sair</button></form></div></div>
    {status&&<p role="status" className="mt-4">{status==="saved"?"Alteração salva.":"Não foi possível salvar. Confira os dados e o estoque disponível."}</p>}
    {error?<p className="mt-6">Não foi possível carregar o painel. Verifique a conexão do banco.</p>:<>
    <div className="mt-8 grid gap-4 md:grid-cols-3">{[{label:"Produtos",value:products.length},{label:"Unidades em estoque",value:variants.reduce((s,v)=>s+v.stock_quantity,0)},{label:"Cadastros de associados",value:memberCount.count??0}].map(item=><div key={item.label} className="border border-[var(--line)] bg-white p-5"><p className="text-sm text-muted">{item.label}</p><p className="text-3xl font-semibold">{item.value}</p></div>)}</div>
    <h2 className="display mt-10 text-3xl">Cadastros</h2><div className="mt-5 grid gap-5 md:grid-cols-2">
      <form action={category} className="admin-form"><h3 className="display text-2xl">Nova categoria</h3><label>Nome<input name="name" maxLength={100} required/></label><button className="cta">Cadastrar categoria</button></form>
      <form action={product} className="admin-form"><h3 className="display text-2xl">Novo produto</h3><label>Nome<input name="name" maxLength={150} required/></label><label>Categoria<select name="category_id"><option value="">Sem categoria</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Descrição<textarea name="description" maxLength={5000} rows={3}/></label><button className="cta">Criar rascunho</button></form>
      <form action={variant} className="admin-form"><h3 className="display text-2xl">Nova variante / SKU</h3><label>Produto<select name="product_id" required><option value="">Selecione</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Nome da variação<input name="name" placeholder="Padrão" defaultValue="Padrão" required/></label><label>SKU<input name="sku" required maxLength={60}/></label><label>Preço (R$)<input name="price" inputMode="decimal" placeholder="49,90" required/></label><label>Peso (g)<input name="weight" type="number" min="0" step="1"/></label><button className="cta">Cadastrar variante</button></form>
      <form action={movement} className="admin-form"><h3 className="display text-2xl">Movimentar estoque</h3><label>SKU<select name="variant_id" required><option value="">Selecione</option>{variants.map(v=><option key={v.id} value={v.id}>{v.sku} — {v.name} (saldo {v.stock_quantity})</option>)}</select></label><label>Quantidade (+ entrada, − saída)<input name="delta" type="number" step="1" min="-1000000" max="1000000" required/></label><label>Motivo<input name="reason" maxLength={250} required/></label><button className="cta">Registrar movimentação</button></form>
    </div>
    {photoSchema.error ? <p className="mt-8 text-muted">O cadastro de fotos de produtos será liberado após a migração do banco de dados deste ambiente.</p> : <form action={uploadProductPhoto} className="admin-form mt-8"><h2 className="display text-3xl">Foto de produto</h2><label>Produto<select name="product_id" required><option value="">Selecione</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Foto (JPG, PNG ou WebP, até 4 MB)<input type="file" name="image" accept="image/jpeg,image/png,image/webp" required/></label><label>Descrição da imagem<input name="alt" required maxLength={200}/></label><label className="flex! items-center gap-3!"><input className="w-auto!" type="checkbox" name="approved" value="yes" required/> Confirmo que a foto pode ser publicada na internet.</label><button className="cta">Salvar foto do produto</button></form>}
    <h2 className="display mt-12 text-3xl">Produtos</h2>
    <p className="mt-3 text-muted">Revise cada cadastro e informe preço, estoque e foto autorizada antes de publicar.</p>
    <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{products.map(p=>{
      const reference=demoCatalog.find(item=>item.draftId===p.id);
      const savedPhoto=savedPhotos.get(p.id);
      const photo=savedPhoto||(reference?demoProductImage(reference):null);
      return <article className="admin-form" key={p.id}>
        {photo&&<><Image src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} className="w-full aspect-square object-contain bg-[#f1eee8]" unoptimized/>{!savedPhoto&&<p className="text-sm text-muted">Referência de teste; substitua por foto autorizada antes de vender.</p>}</>}
        <p className="font-medium text-sm">{p.published?"Publicado":"Rascunho"}</p>
        <form action={updateProduct} className="grid gap-3">
          <input name="id" type="hidden" value={p.id}/>
          <label>Nome<input name="name" defaultValue={p.name} maxLength={150} required/></label>
          <label>Categoria<select name="category_id" defaultValue={p.category_id||""}><option value="">Sem categoria</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label>Descrição<textarea name="description" defaultValue={p.description} maxLength={5000} rows={4}/></label>
          <button className="cta">Salvar produto</button>
        </form>
        <form action={publish}><input name="id" type="hidden" value={p.id}/><input name="published" type="hidden" value={String(!p.published)}/><button className="text-link">{p.published?"Ocultar":"Publicar"}</button></form>
      </article>
    })}</div>{products.length===0&&<p className="p-4 text-muted">Nenhum produto cadastrado.</p>}
    <h2 className="display mt-12 text-3xl">Estoque por SKU</h2><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[480px] text-left text-sm"><thead><tr>{["SKU","Variante","Preço","Saldo"].map(h=><th className="p-3" key={h}>{h}</th>)}</tr></thead><tbody>{variants.map(v=><tr key={v.id} className="border-t border-[var(--line)]"><td className="p-3">{v.sku}</td><td className="p-3">{products.find(p=>p.id===v.product_id)?.name} · {v.name}</td><td className="p-3">{brl(v.price_cents)}</td><td className="p-3">{v.stock_quantity}</td></tr>)}</tbody></table>{variants.length===0&&<p className="p-4 text-muted">Nenhuma variante cadastrada.</p>}</div>
    <h2 className="display mt-12 text-3xl">Editar preços e variações</h2><div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{variants.map(v=><form action={updateVariant} key={v.id} className="admin-form"><h3 className="display text-2xl">{products.find(p=>p.id===v.product_id)?.name}</h3><input type="hidden" name="id" value={v.id}/><label>Variação<input name="name" defaultValue={v.name} required maxLength={100}/></label><label>SKU<input name="sku" defaultValue={v.sku} required maxLength={60}/></label><label>Preço (R$)<input name="price" defaultValue={(v.price_cents/100).toFixed(2).replace(".",",")} required inputMode="decimal"/></label><label className="flex! items-center gap-3!"><input className="w-auto!" type="checkbox" name="active" value="yes" defaultChecked={v.active}/> Variante ativa</label><button className="cta">Salvar alteração</button></form>)}</div>
    <h2 className="display mt-12 text-3xl">Últimas movimentações</h2><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[480px] text-left text-sm"><thead><tr>{["SKU","Quantidade","Motivo","Data"].map(h=><th className="p-3" key={h}>{h}</th>)}</tr></thead><tbody>{movements.map(m=><tr key={m.id} className="border-t border-[var(--line)]"><td className="p-3">{variants.find(v=>v.id===m.variant_id)?.sku}</td><td className="p-3">{m.delta>0?"+":""}{m.delta}</td><td className="p-3">{m.reason}</td><td className="p-3">{new Date(m.created_at).toLocaleDateString("pt-BR",{timeZone:"America/Sao_Paulo"})}</td></tr>)}</tbody></table>{movements.length===0&&<p className="p-4 text-muted">Nenhuma movimentação registrada.</p>}</div>
    </>}
  </section>;
}
