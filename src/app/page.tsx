import {institutionalMode} from "@/lib/test-access";
import {HeroAlbum} from "@/components/hero-album";
import { CommunityHistory, CommunityGallery, CommunityVisit } from "@/components/community-sections";
import Link from "next/link";
import { ArrowUpRight, HeartHandshake, ShoppingBag, UsersRound } from "lucide-react";
import {Card, CardHeader, CardTitle, CardContent, CardFooter} from "@/components/ui/card";

import { getSiteContent } from "@/lib/site-content";

export default async function Home() {
  const {texts,heroPhoto,heroSlides}=await getSiteContent();
  const templeTitle = texts.templeName.trim().match(/^(Templo)\s+(Yūkō-Ji)$/iu);
  const institutional=institutionalMode();
  const areas = [
  {href:"/dana",title:texts.danaTitle,description:texts.danaDescription,action:texts.danaButton,Icon:HeartHandshake,style:"card-dana"},
  {href:"/loja",title:texts.shopTitle,description:texts.shopDescription,action:texts.shopButton,Icon:ShoppingBag,style:"card-shop"},
  {href:"/associados",title:texts.memberTitle,description:institutional?texts.enuvesIntro:texts.memberDescription,action:institutional?texts.enuvesButton:texts.memberButton,Icon:UsersRound,style:"card-member"},
].filter(area=>!institutional||area.href!=="/loja");

  return <>
    <section className="community-hero"><div className={`shell community-hero-inner ${heroPhoto ? "with-photo" : ""}`}>
      <div className="community-hero-copy">
        <p className="hero-location">{texts.heroLocation}</p>
        <h1 className={`display community-hero-title${templeTitle ? " community-hero-title--split" : ""}`}>{templeTitle ? <><span>{templeTitle[1]}</span>{" "}<br/><span>{templeTitle[2]}</span></> : texts.templeName}</h1>
        <p className="community-hero-description">{texts.heroDescription}</p>
      </div>
      {heroSlides.length ? <HeroAlbum slides={heroSlides}/> : <p className="display community-hero-quote">{texts.quote}</p>}
    </div></section>
    <CommunityHistory/>
    <CommunityVisit/>
    <CommunityGallery/>
    <section className="shell home-areas" aria-labelledby="home-areas-title">
      <h2 id="home-areas-title" className="display section-title">{texts.areasHeading}</h2>
      <div className={"home-card-grid"+(institutional?" home-card-grid--institutional":"")}>
        {areas.map(({href,title,description,action,Icon,style})=><Card key={href} className={`feature-card ${style}`}>
          <CardHeader><Icon className="feature-icon" size={28} strokeWidth={1.65} aria-hidden="true"/><CardTitle>{title}</CardTitle></CardHeader>
          <CardContent><p>{description}</p></CardContent>
          <CardFooter><Link className="card-link" href={href}>{action}<ArrowUpRight size={19} aria-hidden="true"/></Link></CardFooter>
        </Card>)}
      </div>
    </section>
  </>;
}
