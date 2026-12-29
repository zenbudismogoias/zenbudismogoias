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
