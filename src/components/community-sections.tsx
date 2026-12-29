import Image from "next/image";
import { ArrowUpRight, Clock, MapPin } from "lucide-react";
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
      <p>{texts.milestone}</p>
      <p>{texts.invitation}</p>
    </div>
  </section>;
}

export async function CommunityGallery() {
  const {texts,media,heroSlides,entrancePhoto}=await getSiteContent();
  const photos=media.filter(m=>m.kind==="gallery"&&m.id!==entrancePhoto?.id&&!heroSlides.some(slide=>slide.photo.id===m.id));
  if (!photos.length) return null;
  return <section className="gallery-section" id="galeria" aria-labelledby="gallery-heading">
    <div className="shell">
      <h2 id="gallery-heading" className="display section-title">{texts.galleryHeading}</h2>
      <div className="gallery-grid editorial-gallery">
        {photos.map(photo => <figure key={photo.url} className="gallery-image" data-photo={photo.id}><div className="gallery-frame"><Image src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} unoptimized/></div>{photo.caption && <figcaption>{photo.caption}</figcaption>}</figure>)}
      </div>
    </div>
  </section>;
}

export async function CommunityVisit() {
  const {texts,schedule,entrancePhoto:entrance}=await getSiteContent();
  const mapEmbed="https://maps.google.com/maps?q="+encodeURIComponent(texts.address)+"&output=embed&z=16";
  const contact = contactLink(texts.visitMessage);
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
    <div className="visit-map-layout">
      <div className="visit-map-copy">
        <MapPin size={25} strokeWidth={1.6} aria-hidden="true"/>
        <h3 className="display text-4xl">{texts.locationHeading}</h3>
        <address>{texts.address}</address>
        <a className="cta" href={texts.mapUrl} target="_blank" rel="noopener noreferrer">{texts.directionsButton} <ArrowUpRight size={18} aria-hidden="true"/></a>
        {entrance && <figure className="entrance-photo"><Image src={entrance.url} alt={entrance.alt} width={entrance.width} height={entrance.height} unoptimized/><figcaption>{(entrance.caption || "Entrada do templo").replace(/ · imagem tratada$/,"")}</figcaption></figure>}
      </div>
      <div className="visit-map-panel"><iframe className="visit-map" src={mapEmbed} title="Mapa da localização do Templo Yūkō-Ji" loading="lazy" referrerPolicy="strict-origin-when-cross-origin"/><a className="text-link" href={texts.mapUrl} target="_blank" rel="noopener noreferrer">Abrir mapa no Google Maps <ArrowUpRight size={16}/></a></div>
    </div>
    {contact && <a href={contact} className="cta mt-6">{texts.visitButton} <ArrowUpRight size={19} aria-hidden="true"/></a>}
  </section>;
}
