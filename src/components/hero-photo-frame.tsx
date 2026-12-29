import Image from "next/image";
import type {Media} from "@/lib/site-content";
import {heroEffects,type HeroSlide} from "@/lib/hero-photo";
export function HeroPhotoFrame({photo,settings,priority=false}:{photo:Media;settings:HeroSlide;priority?:boolean}){
 return <div className="hero-photo-frame"><Image src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} priority={priority} unoptimized style={{objectPosition:settings.x+"% "+settings.y+"%",transformOrigin:settings.x+"% "+settings.y+"%",transform:"scale("+settings.zoom+") rotate("+settings.rotation+"deg)",filter:heroEffects[settings.effect]}}/></div>
}
