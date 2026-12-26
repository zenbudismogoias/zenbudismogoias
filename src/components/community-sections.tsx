import Image from "next/image";
import { ArrowUpRight, Camera, Clock, MapPin } from "lucide-react";
import { getSiteContent } from "@/lib/site-content";
import { contactLink } from "@/lib/institution";

export async function CommunityHistory() {
  const {texts}=await getSiteContent();
  return <section className="shell history-section" id="historia" aria-labelledby="history-heading">
    <div className="history-title">
      <h2 id="history-heading" className="display section-title">{texts.historyHeading}</h2>
      <p className="history-lead">{texts.historyLead}</p>
    </div>
    <div className="history-copy">
      {texts.introduction.split(/\n\s*\n/).map((paragraph,index)=><p key={index} className="whitespace-pre-line">{paragraph}</p>)}
      <div className="history-milestone">
        <span className="milestone-year">{texts.milestoneYear}</span>
        <div><h3 className="display milestone-title">{texts.milestoneTitle}</h3><p className="milestone-copy">{texts.milestone}</p></div>
      </div>
      <p>{texts.invitation}</p>
    </div>
  </section>;
}

export async function CommunityGallery() {
  const {texts,media}=await getSiteContent();
  const photos=media.filter(m=>m.kind==="gallery");
  return <section className={photos.length ? "gallery-section" : "gallery-section gallery-is-empty"} id="galeria" aria-labelledby="gallery-heading">
    <div className="shell">
      <h2 id="gallery-heading" className="display section-title">{texts.galleryHeading}</h2>
      {photos.length ? <div className="gallery-grid">
        {photos.map(photo => <figure key={photo.url} className="gallery-image"><Image src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} unoptimized/>{photo.caption && <figcaption>{photo.caption}</figcaption>}</figure>)}
      </div> : <div className="gallery-empty"><Camera strokeWidth={1.35} size={40} aria-hidden="true"/><p>{texts.galleryEmpty}</p></div>}
    </div>
  </section>;
}

export async function CommunityVisit() {
  const {texts,schedule}=await getSiteContent();
  const contact = contactLink("Olá! Gostaria de conhecer o Templo Yūkō-Ji e saber mais sobre os horários de prática e o endereço.");
  return <section className="shell visit-section" id="visite" aria-labelledby="visit-heading">
    <h2 id="visit-heading" className="display section-title">{texts.visitHeading}</h2>
    <p className="visit-intro">{texts.visitIntro}</p>
    <div className="schedule-heading"><Clock size={23} strokeWidth={1.6} aria-hidden="true"/><h3 className="display text-3xl">{texts.scheduleHeading}</h3></div>
    <div className="weekly-grid">
      {schedule.map(group=><article key={group.title} className={group.beginner ? "weekly-card weekly-beginner" : "weekly-card"}>
        <p className="weekly-day">{group.day}</p>
        <h4 className="display weekly-title">{group.title}</h4>
        <dl className="weekly-times">{group.sessions.map(session=><div key={session.time}><dt>{session.time}</dt><dd>{session.activity}</dd></div>)}</dl>
        {group.detail && <p className="weekly-detail">{group.detail}</p>}
      </article>)}
    </div>
    <article className="visit-card visit-location">
      <MapPin size={28} strokeWidth={1.6} aria-hidden="true"/>
      <div><h3 className="display text-3xl">Localização</h3><address className="mt-2">{texts.address}</address></div>
      <a className="cta" href={texts.mapUrl} target="_blank" rel="noopener noreferrer">Como chegar <ArrowUpRight size={18} aria-hidden="true"/></a>
    </article>
    {contact && <a href={contact} className="cta mt-6">Planejar minha visita <ArrowUpRight size={19} aria-hidden="true"/></a>}
  </section>;
}
