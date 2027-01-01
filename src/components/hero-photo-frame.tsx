import Image from "next/image";
import type {Media} from "@/lib/site-content";
import {heroEffects,heroGeometry,type HeroSlide} from "@/lib/hero-photo";
export function HeroPhotoFrame({photo,settings,priority=false}:{photo:Media;settings:HeroSlide;priority?:boolean}){
 const g=heroGeometry(photo.width,photo.height,settings);
 return <div className="hero-photo-frame"><Image draggable={false} src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} priority={priority} unoptimized style={{width:g.widthPct+"%",height:g.heightPct+"%",left:"50%",top:"50%",position:"absolute",objectFit:"fill",transformOrigin:"center",transform:`translate(-50%, -50%) rotate(${settings.rotation}deg) translate(${g.shiftX}%, ${g.shiftY}%)`,filter:heroEffects[settings.effect]}}/></div>
}
