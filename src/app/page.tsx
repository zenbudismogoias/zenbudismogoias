import Link from "next/link";
export default function Home() {
  return <>
    <section className="shell grid gap-12 py-16 md:grid-cols-[1.5fr_1fr] md:items-center md:py-28">
      <div><p className="kicker mb-5">Soto Zen · Goiânia</p>
        <h1 className="display text-6xl md:text-8xl">Templo<br/>Yūkō-Ji</h1>
        <p className="mt-6 max-w-lg text-lg text-muted">Um caminho de prática em comunidade. Conheça o Instituto Zen-Budista de Goiás, um espaço dedicado ao cultivo da prática e à vida da Sangha.</p>
        <Link href="/comunidade" className="cta mt-8">Conheça a comunidade <span aria-hidden="true">→</span></Link>
      </div>
      <aside className="flex min-h-72 flex-col justify-end border border-[var(--line)] bg-[var(--warm)] p-8 md:min-h-96 md:p-10">
        <p className="display max-w-md text-4xl md:text-5xl">No Buddha,<br/>no Dharma,<br/>na Sangha.</p>
        <div className="mt-8 w-14 border-t border-forest"/>
      </aside>
    </section>
    <section aria-label="Conheça e participe" className="border-y border-[var(--line)]"><div className="shell grid md:grid-cols-2">
      <article className="py-10 md:border-r md:border-[var(--line)] md:pr-12">
        <h2 className="display text-4xl">Loja da Sangha</h2><p className="mt-3 max-w-md text-muted">O espaço de produtos da comunidade está em preparação.</p>
        <Link className="text-link mt-5 inline-block" href="/loja">Acessar a loja →</Link>
      </article>
      <article className="border-t border-[var(--line)] py-10 md:border-t-0 md:pl-12">
        <h2 className="display text-4xl">Sustentar a prática</h2><p className="mt-3 max-w-md text-muted">A contribuição voluntária ajuda a manter vivo o espaço de prática e a vida comunitária.</p>
        <Link className="text-link mt-5 inline-block" href="/dana">Como contribuir →</Link>
      </article>
    </div></section>
  </>;
}
