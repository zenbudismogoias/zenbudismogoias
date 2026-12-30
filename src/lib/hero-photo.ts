import {z} from "zod";
export const heroSlideSchema=z.object({
 id:z.string().max(70).refine(v=>/^bundled-[a-z0-9-]+$/.test(v)||z.uuid().safeParse(v).success),
 x:z.number().min(0).max(100).default(50),
 y:z.number().min(0).max(100).default(50),
 zoom:z.number().min(1).max(3).default(1),
 rotation:z.number().min(-180).max(180).default(0),
 effect:z.enum(["natural","monochrome","warm","soft"]).default("natural"),
});
export const heroSlidesSchema=z.array(heroSlideSchema).max(8).refine(slides=>new Set(slides.map(s=>s.id)).size===slides.length);
export type HeroSlide=z.infer<typeof heroSlideSchema>;
export const defaultHeroSlide=(id:string):HeroSlide=>({id,x:50,y:50,zoom:1,rotation:0,effect:"natural"});
export const heroEffects={natural:"none",monochrome:"grayscale(1)",warm:"sepia(.28) saturate(.9)",soft:"saturate(.78) contrast(.92)"} as const;
// All measurements use the fixed 4:3 preview frame. Cover the inverse-rotated
// frame, then pan only within the remaining image area: no exposed corners.
export function heroGeometry(width:number,height:number,settings:Pick<HeroSlide,'zoom'|'rotation'|'x'|'y'>){
 const frameW=4,frameH=3,angle=settings.rotation*Math.PI/180;
 const c=Math.cos(angle),s=Math.sin(angle);
 const requiredW=Math.abs(c)*frameW+Math.abs(s)*frameH;
 const requiredH=Math.abs(s)*frameW+Math.abs(c)*frameH;
 const scale=Math.max(requiredW/width,requiredH/height)*settings.zoom;
 const w=width*scale,h=height*scale,travelX=Math.max(0,w-requiredW),travelY=Math.max(0,h-requiredH);
 return {widthPct:w/frameW*100,heightPct:h/frameH*100,shiftX:(.5-settings.x/100)*travelX/w*100,shiftY:(.5-settings.y/100)*travelY/h*100,travelX,travelY,c,s};
}
export function panHero(width:number,height:number,settings:HeroSlide,frameWidth:number,dx:number,dy:number){
 const g=heroGeometry(width,height,settings),unit=4/frameWidth;
 const clamp=(n:number)=>Math.round(Math.max(0,Math.min(100,n))*10)/10;
 return {x:g.travelX>1e-6?clamp(settings.x-(dx*g.c+dy*g.s)*unit/g.travelX*100):settings.x,y:g.travelY>1e-6?clamp(settings.y-(-dx*g.s+dy*g.c)*unit/g.travelY*100):settings.y};
}
