import Image from "next/image";
import { CommunityHistory, CommunityGallery, CommunityVisit } from "@/components/community-sections";
import Link from "next/link";
import { ArrowUpRight, HeartHandshake, ShoppingBag, UsersRound } from "lucide-react";
import {Card, CardHeader, CardTitle, CardContent, CardFooter} from "@/components/ui/card";

const areas = [
  {href:"/loja",title:"Loja da Sangha",description:"Conheça os produtos que apoiarão a manutenção do templo.",action:"Visitar a loja",Icon:ShoppingBag,style:"card-shop"},
  {href:"/dana",title:"Dāna",description:"Generosidade e partilha. Ajude a sustentar a prática e o espaço que acolhe a comunidade.",action:"Apoiar o templo",Icon:HeartHandshake,style:"card-dana"},
  {href:"/associados",title:"Área dos associados",description:"Um espaço para acompanhar seu vínculo com o Instituto e manter seu cadastro atualizado.",action:"Acessar minha área",Icon:UsersRound,style:"card-member"},
] as const;

export default function Home() {
  return <>
    <section className="shell home-hero">
      <div className="hero-copy">
        <p className="hero-location">Soto Zen em Goiânia</p>
        <h1 className="display hero-title">Templo<br/>Yūkō-Ji</h1>
        <p className="hero-description">Instituto Zen-Budista de Goiás. Um espaço aberto a todas as pessoas que desejam conhecer e vivenciar a prática do Soto Zen.</p>
        <Link href="#historia" className="cta">Conheça nossa história <ArrowUpRight size={19} aria-hidden="true"/></Link>
      </div>
      <aside className="hero-quote" aria-label="No Buddha, no Dharma, na Sangha">
        <Image src="/izg-logo.webp" alt="Símbolo do IZG: círculo de pincelada preto com selo Zen em vermelho" width={510} height={401} className="hero-symbol" priority unoptimized/>
        <p className="display quote-type">No Buddha, no Dharma, na Sangha.</p>
        <div className="quote-rule" aria-hidden="true"/>
      </aside>
    </section>
    <CommunityHistory/>
    <CommunityGallery/>
    <CommunityVisit/>
    <section className="shell home-areas" aria-labelledby="home-areas-title">
      <h2 id="home-areas-title" className="display section-title">Faça parte da comunidade.</h2>
      <div className="home-card-grid">
        {areas.map(({href,title,description,action,Icon,style})=><Card key={href} className={`feature-card ${style}`}>
          <CardHeader><Icon className="feature-icon" size={28} strokeWidth={1.65} aria-hidden="true"/><CardTitle>{title}</CardTitle></CardHeader>
          <CardContent><p>{description}</p></CardContent>
          <CardFooter><Link className="card-link" href={href}>{action}<ArrowUpRight size={19} aria-hidden="true"/></Link></CardFooter>
        </Card>)}
      </div>
    </section>
  </>;
}
