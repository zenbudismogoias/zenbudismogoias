import {institutionalMode} from "@/lib/test-access";
import Image from "next/image";
import Link from "next/link";
import {ArrowLeft,ExternalLink,ImagePlus,Save,FileText,Images,CalendarDays,MapPin,Heart,ShoppingBag,PanelTop} from "lucide-react";
import {requireAdmin} from "@/lib/supabase/access";
import {getSiteContent,labels,type TextKey,type Media} from "@/lib/site-content";
import {saveContent,uploadMedia,editMedia,removeMedia} from "./actions";
import {bundledGallery,defaultGallerySettings} from "@/lib/bundled-gallery";
import {ScheduleEditor} from "./schedule-editor";
import {HeroAlbumEditor} from "./hero-album-editor";
import {VisualEditor} from "./visual-editor";
import {EditorNavLink} from "./editor-nav-link";
const groups:{id:string;title:string;Icon:typeof FileText;fields:TextKey[]}[]=[
 {id:"identidade",title:"Identidade e navegação",Icon:PanelTop,fields:["templeName","instituteName","navCommunity","navDana","navShop","navMembers","navContact","footerLocation","footerContact","footerDonate","seoTitle","seoDescription","whatsappMessage"]},
 {id:"comunidade",title:"Página Comunidade",Icon:FileText,fields:["heroLocation","heroDescription","quote","historyHeading","historyLead","introduction","milestone","invitation","galleryHeading","areasHeading"]},
 {id:"visita",title:"Visitação e localização",Icon:MapPin,fields:["visitHeading","visitIntro","scheduleHeading","locationHeading","address","mapUrl","directionsButton","visitButton","visitMessage"]},
 {id:"dana",title:"Dāna e contribuições",Icon:Heart,fields:["danaTitle","danaSubtitle","danaDescription","danaButton","danaParagraph1","danaParagraph2","danaParagraph3","danaShare1","danaShare2","danaShare3","donationMethodsTitle","donationMethodsDescription","institutionalDonationIntro","institutionalPixText","institutionalBoletoText","institutionalCardText","institutionalMembershipText","donationBoletoDescription","donationSingleTitle","donationSingleDescription","donationMonthlyTitle","donationMonthlyDescription","donationMonthlyButton","donationMonthlyMessage","donationContactMessage","danaClosing"]},
 {id:"contato",title:"Contato e associação pelo Enuves",Icon:MapPin,fields:["contactTitle","contactIntro","instagramHandle","enuvesIntro","enuvesButton","enuvesStepData","enuvesStepCategory","enuvesAppText","membershipDanaText","enuvesDanaText"]},
 {id:"loja",title:"Loja e associados",Icon:ShoppingBag,fields:["shopTitle","shopDescription","shopButton","shopEmpty","memberTitle","memberDescription","memberButton"]},
];
export default async function ContentAdmin({searchParams}:{searchParams:Promise<{status?:string}>}){
 await requireAdmin();
 const {status}=await searchParams;
 const content=await getSiteContent();
 const {texts,uploadedMedia}=content;
 const visibleGroups=groups.filter(g=>!institutionalMode()||g.id!=="loja");
 const editable=new Set(visibleGroups.flatMap(g=>g.fields));
 const long=(key:TextKey)=>/Description|Paragraph|Share|Closing|^introduction$|^milestone$|^invitation$|Intro$|Message$|^enuvesStep|^enuvesAppText$|^enuvesDanaText$|^membershipDanaText$|^institutional.*(?:Text|Intro)$/.test(key);
 const bundled:Media[]=bundledGallery.map(p=>{const settings=content.gallery.find(g=>g.id===p.id)||defaultGallerySettings.find(g=>g.id===p.id)!;return {id:"bundled-"+p.id,path:p.id+".webp",kind:"gallery",alt:settings.alt,caption:settings.caption,width:p.width,height:p.height,position:settings.position,url:"/media/sangha/"+p.id+".webp"};});
 return <section className="shell py-12 cms-page">
  <div className="cms-top"><div><Link href="/admin" className="text-link inline-flex items-center gap-2"><ArrowLeft size={16}/> Administração</Link><h1 className="display text-5xl mt-5">Editor do site</h1><p className="mt-3 text-muted">Atualize o conteúdo sem alterar o código.</p></div><Link href="/" className="cta" target="_blank" rel="noopener noreferrer">Ver site <ExternalLink size={16}/></Link></div>
  {status&&<p role="status" className={"cms-status "+(status==="saved"?"cms-success":"cms-error")}>{status==="saved"?"Alterações salvas. Abra o site para conferir.":"Não foi possível concluir. Confira os campos ou recarregue a página se o conteúdo foi editado em outra aba."}</p>}
  {!content.configured?<p role="alert" className="mt-6">A conexão com o conteúdo do site ainda não está disponível.</p>:<div className="cms-layout">
   <aside className="cms-nav" aria-label="Seções do editor"><p className="font-semibold mb-3">Conteúdo</p>{visibleGroups.map(g=><EditorNavLink key={g.id} target={g.id}><g.Icon size={18}/>{g.title}</EditorNavLink>)}<EditorNavLink target="agenda"><CalendarDays size={18}/>Agenda semanal</EditorNavLink><EditorNavLink target="fotos"><Images size={18}/>Imagens e galeria</EditorNavLink><EditorNavLink target="enviar"><ImagePlus size={18}/>Enviar imagem</EditorNavLink><p className="text-sm text-muted mt-4">Dados de Dāna podem ser configurados na seção Contribuições do painel. Credenciais privadas permanecem no servidor.</p></aside>
   <div className="cms-main">
    <form action={saveContent} className="cms-edit-form">
     <input type="hidden" name="revision" value={content.revision}/>
     {(Object.keys(labels) as TextKey[]).filter(key=>!editable.has(key)).map(key=><input key={key} type="hidden" name={key} value={texts[key]}/>)}
     {visibleGroups.map(group=><details className="cms-panel" id={group.id} key={group.id} open={group.id==="comunidade"||undefined}><summary><group.Icon size={21}/><span>{group.title}</span><span className="cms-expand" aria-hidden="true">+</span></summary><div className="cms-fields">{group.fields.map(key=><label key={key} className={long(key)?"cms-field cms-field-wide":"cms-field"}>{labels[key]}{long(key)?<textarea name={key} defaultValue={texts[key]} rows={key==="introduction"?12:4} maxLength={7000} required/>:<input name={key} defaultValue={texts[key]} maxLength={7000} required/>}</label>)}</div></details>)}
     <details className="cms-panel" id="agenda"><summary><CalendarDays size={21}/><span>Agenda semanal</span><span className="cms-expand" aria-hidden="true">+</span></summary><div className="cms-fields cms-fields-single"><ScheduleEditor initial={content.schedule}/></div></details>
     <details className="cms-panel" id="fotos" open><summary><Images size={21}/><span>Imagens e galeria</span><span className="cms-expand" aria-hidden="true">+</span></summary><div className="cms-fields cms-fields-single">
      <VisualEditor initial={content.visuals} photos={[...bundled,...uploadedMedia]}/>
      <HeroAlbumEditor initial={content.visuals.heroSlides.length?content.visuals.heroSlides:content.heroSlides.map(slide=>slide.settings)} photos={[...bundled,...uploadedMedia].filter(p=>p.id!==content.entrancePhoto?.id)}/>
      <h3 className="display text-2xl mt-4">Fotos iniciais da Sangha</h3><p className="text-sm text-muted">Desmarque as fotos que não deseja exibir e organize a ordem. Para substituir uma foto, envie outra abaixo e escolha-a no campo correspondente.</p>
      <div className="cms-gallery-grid">{bundledGallery.map(photo=>{const settings=content.gallery.find(item=>item.id===photo.id)||defaultGallerySettings.find(item=>item.id===photo.id)!;return <article key={photo.id} className="cms-visual-card"><Image src={"/media/sangha/"+photo.id+".webp"} alt={settings.alt} width={photo.width} height={photo.height} unoptimized className="w-full aspect-[4/3] object-cover"/><label className="cms-check"><input type="checkbox" name={"gallery-enabled-"+photo.id} value="yes" defaultChecked={settings.enabled}/> Exibir foto</label><label>Descrição<input name={"gallery-alt-"+photo.id} defaultValue={settings.alt} maxLength={200} required/></label><label>Legenda<input name={"gallery-caption-"+photo.id} defaultValue={settings.caption} maxLength={300}/></label><label>Ordem<input type="number" name={"gallery-position-"+photo.id} min={0} max={10000} defaultValue={settings.position}/></label></article>})}</div>
      {!!uploadedMedia.length&&<><h3 className="display text-2xl mt-4">Visibilidade das imagens enviadas</h3><div className="cms-gallery-grid">{uploadedMedia.map(m=><label key={m.id} className="cms-visual-card"><Image src={m.url} alt={m.alt} width={m.width} height={m.height} unoptimized className="w-full aspect-[4/3] object-contain"/><span className="text-sm">{m.alt}</span><span className="cms-check"><input name="hidden-uploaded" type="checkbox" value={m.id} defaultChecked={content.visuals.hiddenUploaded.includes(m.id)}/> Ocultar esta imagem</span></label>)}</div></>}
     </div></details>
     <div className="cms-save-bar"><p className="text-sm text-muted">As alterações salvas ficam visíveis no site deste ambiente.</p><button className="cta" type="submit"><Save size={17}/>Salvar alterações</button></div>
    </form>
    <section className="cms-panel" id="enviar"><div className="cms-section-heading"><ImagePlus size={21}/><h2 className="font-semibold text-lg">Enviar e gerenciar imagens</h2></div><div className="cms-fields cms-fields-single">
     <form action={uploadMedia} className="admin-form"><label>Tipo<select name="kind"><option value="gallery">Foto da comunidade</option><option value="logo">Símbolo Zen</option></select></label><label>Imagem (JPG, PNG ou WebP, até 4 MB)<input name="image" type="file" accept="image/jpeg,image/png,image/webp" required/></label><label>Descrição da imagem<input name="alt" maxLength={200} required/></label><label>Legenda<input name="caption" maxLength={300}/></label><label>Ordem da galeria<input type="number" name="position" min={0} max={10000} defaultValue="100"/></label><label className="cms-check"><input type="checkbox" name="approved" value="yes" required/> Confirmo que esta imagem pode ser publicada.</label><button className="cta">Enviar imagem</button></form>
     <div className="cms-gallery-grid">{uploadedMedia.map(m=><article key={m.id} className="cms-visual-card"><Image src={m.url} alt={m.alt} width={m.width} height={m.height} unoptimized className="w-full aspect-[4/3] object-contain"/><form action={editMedia} className="grid gap-3"><input name="id" type="hidden" value={m.id}/><label>Descrição<input name="alt" defaultValue={m.alt} required maxLength={200}/></label><label>Legenda<input name="caption" defaultValue={m.caption} maxLength={300}/></label><label>Ordem<input name="position" type="number" defaultValue={m.position} min={0} max={10000}/></label><button className="cta">Salvar imagem</button></form><form action={removeMedia} className="grid gap-3"><input name="id" type="hidden" value={m.id}/><label className="cms-check"><input name="confirm" type="checkbox" value="yes" required/> Confirmo a remoção</label><button className="text-link">Remover imagem</button></form></article>)}</div>
    </div></section>
   </div>
  </div>}
 </section>;
}
