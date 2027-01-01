"use client";
import {useEffect,useState} from "react";
import {ChevronLeft,ChevronRight,Pause,Play} from "lucide-react";
import {HeroPhotoFrame} from "./hero-photo-frame";
import type {HeroSlide} from "@/lib/hero-photo";
import type {Media} from "@/lib/site-content";
export function HeroAlbum({slides}:{slides:{photo:Media;settings:HeroSlide}[]}){
 const [index,setIndex]=useState(0);
 const [playing,setPlaying]=useState(false);
 const [paused,setPaused]=useState(false);
 const [focused,setFocused]=useState(false);
 const count=slides.length;
 useEffect(()=>{const preference=window.matchMedia("(prefers-reduced-motion: reduce)");const sync=()=>setPlaying(!preference.matches);sync();preference.addEventListener("change",sync);return()=>preference.removeEventListener("change",sync);},[]);
 useEffect(()=>{if(!playing||paused||focused||count<2)return;const timer=window.setInterval(()=>setIndex(i=>(i+1)%count),6500);return()=>window.clearInterval(timer)},[playing,paused,focused,count]);
 if(!count)return null;
 const active=index%count;
 const {photo,settings}=slides[active];
 const move=(delta:number)=>{setPlaying(false);setIndex(i=>(i+delta+count)%count)};
 return <figure className="community-hero-photo" aria-label="Álbum de fotos da Sangha" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocusCapture={()=>setFocused(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(false)}}>
  <div className="hero-album-stage"><HeroPhotoFrame photo={photo} settings={settings} priority={active===0}/>
  {count>1&&<><button type="button" className="album-arrow album-prev" aria-label="Foto anterior" onClick={()=>move(-1)}><ChevronLeft size={24}/></button><button type="button" className="album-arrow album-next" aria-label="Próxima foto" onClick={()=>move(1)}><ChevronRight size={24}/></button></>}</div>
  <div className="album-meta"><figcaption aria-live={playing?"off":"polite"}>{photo.caption||photo.alt}</figcaption>{count>1&&<div className="album-controls"><span aria-label={"Foto "+(active+1)+" de "+count}>{active+1} / {count}</span><button type="button" aria-label={playing?"Pausar álbum":"Reproduzir álbum"} onClick={()=>setPlaying(p=>!p)}>{playing?<Pause size={17}/>:<Play size={17}/>}</button></div>}</div>
 </figure>
}
