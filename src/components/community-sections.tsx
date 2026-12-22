import Image from "next/image";
import { ArrowUpRight, Camera, Clock, MapPin } from "lucide-react";
import { community } from "@/lib/community";
import { contactLink } from "@/lib/institution";

export function CommunityHistory() {
  return <section className="shell history-section" id="historia" aria-labelledby="history-heading">
    <div className="history-title">
      <h2 id="history-heading" className="display section-title">Nossa história</h2>
      <p className="history-lead">Um caminho construído em comunidade.</p>
    </div>
    <div className="history-copy">
      <p>{community.introduction}</p>
      <div className="history-milestone">
        <span className="milestone-year">2025</span>
        <div><h3 className="display text-3xl">Templo Yūkō-Ji</h3><p className="mt-3">{community.milestone}</p></div>
      </div>
      <p>{community.invitation}</p>
    </div>
  </section>;
}

export function CommunityGallery() {
  return <section className="gallery-section" id="galeria" aria-labelledby="gallery-heading">
    <div className="shell">
      <h2 id="gallery-heading" className="display section-title">Nossa Sangha em imagens</h2>
      {community.photos.length ? <div className="gallery-grid">
        {community.photos.map(photo => <figure key={photo.src} className="gallery-image"><Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} unoptimized/>{photo.caption && <figcaption>{photo.caption}</figcaption>}</figure>)}
      </div> : <div className="gallery-empty"><Camera strokeWidth={1.35} size={40} aria-hidden="true"/><p>Em breve, registros da prática e da vida em comunidade.</p></div>}
    </div>
  </section>;
}

export function CommunityVisit() {
  const contact = contactLink("Olá! Gostaria de conhecer o Templo Yūkō-Ji e saber mais sobre os horários de prática e o endereço.");
  return <section className="shell visit-section" id="visite" aria-labelledby="visit-heading">
    <h2 id="visit-heading" className="display section-title">Venha praticar conosco</h2>
    <p className="visit-intro">O templo está de portas abertas a quem deseja conhecer o Zen Budismo. Sua participação não está condicionada a uma contribuição financeira.</p>
    <div className="schedule-heading"><Clock size={23} strokeWidth={1.6} aria-hidden="true"/><h3 className="display text-3xl">Agenda semanal de prática</h3></div>
    <div className="weekly-grid">
      {community.schedule.map(group=><article key={group.title} className={group.beginner ? "weekly-card weekly-beginner" : "weekly-card"}>
        <p className="weekly-day">{group.day}</p>
        <h4 className="display weekly-title">{group.title}</h4>
        <dl className="weekly-times">{group.sessions.map(session=><div key={session.time}><dt>{session.time}</dt><dd>{session.activity}</dd></div>)}</dl>
        {group.detail && <p className="weekly-detail">{group.detail}</p>}
      </article>)}
    </div>
    <article className="visit-card visit-location">
      <MapPin size={28} strokeWidth={1.6} aria-hidden="true"/>
      <div><h3 className="display text-3xl">Localização</h3><address className="mt-2">{community.address}</address></div>
      <a className="cta" href={community.mapUrl} target="_blank" rel="noopener noreferrer">Como chegar <ArrowUpRight size={18} aria-hidden="true"/></a>
    </article>
    {contact && <a href={contact} className="cta mt-6">Planejar minha visita <ArrowUpRight size={19} aria-hidden="true"/></a>}
  </section>;
}
