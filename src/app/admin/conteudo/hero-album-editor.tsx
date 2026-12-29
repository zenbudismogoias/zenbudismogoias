"use client";
import {useState} from "react";
import {ArrowUp,ArrowDown,RotateCcw,RotateCw,Trash2,Plus} from "lucide-react";
import type {Media} from "@/lib/site-content";
import {defaultHeroSlide,type HeroSlide,heroEffects} from "@/lib/hero-photo";
import {HeroPhotoFrame} from "@/components/hero-photo-frame";
export function HeroAlbumEditor({photos,initial}:{photos:Media[];initial:HeroSlide[]}){
 const [slides,setSlides]=useState(initial);
 const [choice,setChoice]=useState("");
 const update=(id:string,patch:Partial<HeroSlide>)=>setSlides(prev=>prev.map(s=>s.id===id?{...s,...patch}:s));
 const move=(i:number,d:number)=>setSlides(prev=>{const next=[...prev];[next[i],next[i+d]]=[next[i+d],next[i]];return next});
 const available=photos.filter(p=>p.kind==="gallery"&&!slides.some(s=>s.id===p.id));
 const add=()=>{if(!available.some(p=>p.id===choice)||slides.length>=8)return;setSlides(prev=>[...prev,defaultHeroSlide(choice)]);setChoice("")};
 return <div className="album-editor">
 <input type="hidden" name="hero-slides" value={JSON.stringify(slides)}/>
 <h3 className="display text-2xl">Álbum de abertura</h3><p className="text-sm text-muted">Selecione até 8 fotos, organize a ordem e ajuste cada enquadramento. O recorte é visual e não modifica os arquivos originais. Envie novas fotos na seção abaixo; fotos ocultas não aparecem no álbum.</p>
 <div className="album-add"><label>Adicionar foto<select value={choice} onChange={e=>setChoice(e.target.value)}><option value="">Escolha uma imagem</option>{available.map(p=><option key={p.id} value={p.id}>{p.alt}</option>)}</select></label><button type="button" className="cta" disabled={!choice||slides.length>=8} onClick={add}><Plus size={17}/> Adicionar</button></div>
 {!slides.length&&<p className="text-sm text-muted">Sem seleção específica: será usada a imagem de abertura definida acima.</p>}
 {slides.map((s,i)=>{const photo=photos.find(p=>p.id===s.id);return <article key={s.id} className="album-edit-card"><div>{photo?<HeroPhotoFrame photo={photo} settings={s}/>:<p>Foto indisponível.</p>}<p className="text-sm mt-2">{photo?.alt||s.id}</p><div className="album-edit-actions"><button type="button" disabled={i===0} aria-label="Mover foto para cima" onClick={()=>move(i,-1)}><ArrowUp size={18}/></button><button type="button" disabled={i===slides.length-1} aria-label="Mover foto para baixo" onClick={()=>move(i,1)}><ArrowDown size={18}/></button><button type="button" aria-label="Remover foto do álbum" onClick={()=>setSlides(prev=>prev.filter(x=>x.id!==s.id))}><Trash2 size={18}/></button></div></div>
 <div className="album-adjust"><label>Zoom / recorte: {s.zoom.toFixed(1)}×<input type="range" min="1" max="3" step=".1" value={s.zoom} onChange={e=>update(s.id,{zoom:Number(e.target.value)})}/></label><label>Centro horizontal: {s.x}%<input type="range" min="0" max="100" value={s.x} onChange={e=>update(s.id,{x:Number(e.target.value)})}/></label><label>Centro vertical: {s.y}%<input type="range" min="0" max="100" value={s.y} onChange={e=>update(s.id,{y:Number(e.target.value)})}/></label><label>Rotação: {s.rotation}°<input type="range" min="-180" max="180" step="1" value={s.rotation} onChange={e=>update(s.id,{rotation:Number(e.target.value)})}/></label><div className="album-edit-actions"><button type="button" aria-label="Girar 90 graus à esquerda" onClick={()=>update(s.id,{rotation:((s.rotation-90+540)%360)-180})}><RotateCcw size={18}/></button><button type="button" aria-label="Girar 90 graus à direita" onClick={()=>update(s.id,{rotation:((s.rotation+90+540)%360)-180})}><RotateCw size={18}/></button></div><label>Efeito<select value={s.effect} onChange={e=>update(s.id,{effect:e.target.value as HeroSlide["effect"]})}>{Object.keys(heroEffects).map(effect=><option value={effect} key={effect}>{{natural:"Natural",monochrome:"Preto e branco",warm:"Quente",soft:"Suave"}[effect]}</option>)}</select></label><button type="button" className="text-link" onClick={()=>update(s.id,defaultHeroSlide(s.id))}>Restaurar enquadramento</button></div></article>})}
 </div>
}
