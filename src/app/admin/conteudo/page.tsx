import Image from "next/image";
import Link from "next/link";
import {requireAdmin} from "@/lib/supabase/access";
import {getSiteContent,labels,type TextKey} from "@/lib/site-content";
import {saveContent,uploadMedia,editMedia,removeMedia} from "./actions";
import {ScheduleEditor} from "./schedule-editor";
export default async function ContentAdmin({searchParams}:{searchParams:Promise<{status?:string}>}){
 await requireAdmin();
 const {status}=await searchParams;
 const content=await getSiteContent();
 const {texts,media}=content;
 const fields=Object.keys(labels) as TextKey[];
 const long=(key:TextKey)=>/Description|Paragraph|Share|Closing|^introduction$|^milestone$|^invitation$|Intro$|^heroDescription$/.test(key);
 return <section className="shell py-12">
  <Link href="/admin" className="text-link">Voltar à administração</Link>
  <h1 className="display text-5xl mt-5">Conteúdo do site</h1>
  <p className="mt-3 text-muted">Edite os textos, horários, endereço e imagens publicados no site. As alterações são exibidas após salvar.</p>
  {status&&<p role="status" className="mt-4">{status==="saved"?"Alteração salva.":"Não foi possível salvar. Confira os campos e tente novamente."}</p>}
  {!content.configured?<p role="alert" className="mt-6">A conexão com o conteúdo do site ainda não está disponível.</p>:<>
  <form className="mt-8 grid gap-6" action={saveContent}>
    <div className="grid gap-5 md:grid-cols-2">{fields.map(key=><label className="admin-form" key={key}>{labels[key]}{long(key)?<textarea name={key} defaultValue={texts[key]} rows={4} maxLength={7000} required/>:<input name={key} defaultValue={texts[key]} maxLength={7000} required/>}</label>)}</div>
    <ScheduleEditor initial={content.schedule}/><button className="cta justify-self-start">Salvar conteúdo e agenda</button>
  </form>
  <h2 className="display mt-14 text-4xl" id="imagens">Imagens do site</h2>
  <p className="mt-3 text-muted">A primeira foto da galeria será a imagem de abertura. Para identificar a entrada do templo, use a palavra Entrada na descrição ou legenda da foto; ela aparecerá ao lado do mapa.</p>
  <form action={uploadMedia} className="admin-form mt-5">
   <label>Tipo<select name="kind"><option value="gallery">Galeria da Sangha</option><option value="logo">Símbolo zen (reserva)</option></select></label>
   <label>Imagem (JPG, PNG ou WebP, até 4 MB)<input name="image" type="file" accept="image/jpeg,image/png,image/webp" required/></label>
   <label>Descrição para acessibilidade<input name="alt" maxLength={200} required/></label>
   <label>Legenda<input name="caption" maxLength={300}/></label>
   <label>Ordem de exibição (menor primeiro)<input name="position" type="number" min="0" max="10000" defaultValue="0"/></label>
   <label className="flex! items-center gap-3!"><input className="w-auto!" type="checkbox" name="approved" value="yes" required/> Confirmo que esta imagem pode ser publicada na internet.</label>
   <button className="cta">Publicar imagem</button>
  </form>
  <div className="grid gap-5 mt-6 sm:grid-cols-2 lg:grid-cols-3">{media.map(m=><article key={m.id} className="admin-form">
   <Image src={m.url} alt={m.alt} width={m.width} height={m.height} unoptimized className="w-full aspect-[4/3] object-contain"/>
   <p className="text-sm">{m.kind==="logo"?"Símbolo":"Galeria"}</p>
   <form action={editMedia} className="grid gap-3"><input name="id" type="hidden" value={m.id}/><label>Descrição<input name="alt" defaultValue={m.alt} required maxLength={200}/></label><label>Legenda<input name="caption" defaultValue={m.caption} maxLength={300}/></label><label>Ordem<input name="position" type="number" defaultValue={m.position} min={0} max={10000}/></label><button className="cta">Salvar imagem</button></form>
   <form action={removeMedia} className="grid gap-3"><input name="id" type="hidden" value={m.id}/><label className="flex! items-center gap-3!"><input className="w-auto!" name="confirm" type="checkbox" value="yes" required/> Confirmo a remoção</label><button className="text-link">Remover imagem</button></form>
  </article>)}</div>
  </>}
 </section>;
}
