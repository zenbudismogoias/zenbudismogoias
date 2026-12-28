"use client";
import {useState} from "react";
import Image from "next/image";
import type {EditableContent,Media} from "@/lib/site-content";
type Selected=EditableContent["visuals"];
type Choice="hero"|"entrance"|"symbol";
export function VisualEditor({initial,photos}:{initial:Selected;photos:Media[]}){
 const [selected,setSelected]=useState(initial);
 const fields:{id:Choice;title:string;description:string}[]=[{id:"hero",title:"Imagem de abertura",description:"Foto de destaque da página Comunidade."},{id:"entrance",title:"Entrada do templo",description:"Foto exibida ao lado do mapa e endereço."},{id:"symbol",title:"Símbolo Zen",description:"Pequeno símbolo no menu e ícone da aba."}];
 return <div className="cms-visual-grid">{fields.map(field=>{
  const options=photos.filter(p=>field.id==="symbol"?p.kind==="logo":p.kind==="gallery");
  const chosen=options.find(p=>p.id===selected[field.id]);
  return <div className="cms-visual-card" key={field.id}>
   <div className="cms-image-preview">{chosen?<Image src={chosen.url} alt={chosen.alt} width={chosen.width} height={chosen.height} unoptimized className="h-full w-full object-contain"/>:<p className="text-muted text-sm">{selected[field.id]==="none"?"Imagem oculta":"Seleção automática"}</p>}</div>
   <h3 className="font-semibold">{field.title}</h3><p className="text-sm text-muted">{field.description}</p>
   <label>Imagem<select name={"visual-"+field.id} value={selected[field.id]} onChange={e=>setSelected(prev=>({...prev,[field.id]:e.target.value}))}>
    <option value="auto">Automática / padrão</option><option value="none">Não exibir</option>{selected[field.id]!=="auto"&&selected[field.id]!=="none"&&!chosen&&<option value={selected[field.id]}>Imagem removida (seleção automática)</option>}{options.map(p=><option key={p.id} value={p.id}>{p.alt}</option>)}
   </select></label>
  </div>;
 })}</div>;
}
