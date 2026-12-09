import { VERBOS, NORMATIVA, PASSI, FAQ, CHIUSURA, ENLACES, PIANI, PREZZI } from '@/lib/contenido-italia';

/**
 * Secciones con la distribución de elise-web: tarjetas .glass con canto
 * refractado, botones pill .btn-primary / .btn-glass, tipografía con
 * tokens --fs-* y --tracking-*.
 */

function Flecha() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2.5 8h11M9.2 3.7 13.5 8l-4.3 4.3" />
    </svg>
  );
}

export function Verbos() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-24" id="soluzioni">
      <div className="grid gap-5 md:grid-cols-3">
        {VERBOS.map((v) => (
          <a
            key={v.verbo}
            href={v.href}
            className="glass group flex flex-col rounded-[var(--radius-pill)] !rounded-[28px] p-8 transition-transform hover:-translate-y-1"
          >
            <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#009246]">{v.verbo}</p>
            <h3 className="mt-3 text-[var(--fs-title-3)] font-semibold tracking-[var(--tracking-ui)] text-[#1d1d1f]">{v.titolo}</h3>
            <p className="mt-2 flex-1 text-[15px] leading-[var(--lh-body)] text-[#1d1d1f]/60">{v.testo}</p>
            <p className="mt-4 text-[13px] font-medium text-[#1d1d1f]/40">{v.prodotto}</p>
            <span className="mt-4 inline-flex items-center gap-2 text-[15px] font-medium text-[#0C376C]">
              <b>{v.da}</b>
              <span className="transition-transform group-hover:translate-x-1"><Flecha /></span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

export function Normativa() {
  return (
    <section className="py-16 sm:py-24" style={{ background: 'rgba(0,0,0,0.025)' }}>
      <div className="mx-auto max-w-4xl px-5 text-center sm:px-6">
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#009246]">{NORMATIVA.cappello}</p>
        <h2 className="mt-4 text-balance text-[var(--fs-title-1)] font-semibold tracking-[var(--tracking-display)] text-[#1d1d1f]">
          {NORMATIVA.titolo[0]}
          <span className="text-[#0C376C]">{NORMATIVA.titolo[1]}</span>
        </h2>
        <p className="mt-5 text-pretty text-[17px] leading-[var(--lh-body)] text-[#1d1d1f]/60">{NORMATIVA.introduzione}</p>
        <div className="mt-12 grid gap-5 text-left sm:grid-cols-3">
          {NORMATIVA.sigilli.map((s) => (
            <div key={s.titolo} className="glass rounded-[20px] p-5 sm:rounded-[28px] sm:p-7">
              <h3 className="text-[15px] font-semibold text-[#0C376C]">{s.titolo}</h3>
              <p className="mt-2 text-[15px] leading-[var(--lh-body)] text-[#1d1d1f]/60">{s.testo}</p>
            </div>
          ))}
        </div>
        <a href={ENLACES.creaAccount} className="btn btn-primary mt-10">
          {NORMATIVA.azione}
        </a>
      </div>
    </section>
  );
}

export function Pasos() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-16 sm:px-6 sm:py-24">
      <h2 className="text-center text-[var(--fs-title-1)] font-semibold tracking-[var(--tracking-display)] text-[#1d1d1f]">
        {PASSI.titolo}
      </h2>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {PASSI.passi.map((p, i) => (
          <div key={p.titolo} className="glass relative rounded-[20px] p-6 sm:rounded-[28px] sm:p-8">
            <span className="absolute -top-4 left-8 flex h-8 w-8 items-center justify-center rounded-[var(--radius-pill)] bg-[#009246] text-[15px] font-semibold text-white">
              {i + 1}
            </span>
            <h3 className="mt-2 text-[var(--fs-title-3)] font-semibold text-[#1d1d1f]">{p.titolo}</h3>
            <p className="mt-2 text-[15px] leading-[var(--lh-body)] text-[#1d1d1f]/60">{p.testo}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Preguntas() {
  return (
    <section className="py-16 sm:py-24" id="faq" style={{ background: 'rgba(0,0,0,0.025)' }}>
      <div className="mx-auto max-w-3xl px-5 sm:px-6">
        <h2 className="text-center text-[var(--fs-title-1)] font-semibold tracking-[var(--tracking-display)] text-[#1d1d1f]">
          {FAQ.titolo}
        </h2>
        <div className="mt-12 space-y-4">
          {FAQ.domande.map((q) => (
            <details key={q.d} className="glass group rounded-[20px] p-6 open:shadow-[var(--vidrio-poso)]">
              <summary className="cursor-pointer list-none text-[17px] font-medium text-[#1d1d1f] [&::-webkit-details-marker]:hidden">
                {q.d}
              </summary>
              <p className="mt-3 text-[15px] leading-[var(--lh-body)] text-[#1d1d1f]/60">{q.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Cierre() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-20 text-center sm:px-6 sm:py-28">
      <h2 className="text-balance text-[clamp(2rem,5vw,var(--fs-display-2))] font-semibold leading-[var(--lh-display)] tracking-[var(--tracking-display)] text-[#1d1d1f]">
        {CHIUSURA.titolo}
      </h2>
      <a href={ENLACES.creaAccount} className="btn btn-primary mt-10">
        {CHIUSURA.titolo.split('.')[0]}.
        <svg viewBox="0 0 16 16" className="h-4 w-4 stroke-white" fill="none" strokeWidth="2" aria-hidden="true">
          <path d="M5.4 10.6 10.6 5.4M6.6 5.4h4v4" />
        </svg>
      </a>
    </section>
  );
}


export function Precios() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-24" id="prezzi">
      <h2 className="text-center text-balance text-[var(--fs-title-1)] font-semibold tracking-[var(--tracking-display)] text-[#1d1d1f]">
        {PREZZI.titolo}
      </h2>
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PIANI.map((p) => (
          <div
            key={p.nome}
            className={`glass flex flex-col rounded-[20px] p-5 sm:rounded-[28px] sm:p-7 ${
              'evidenziato' in p && p.evidenziato ? 'ring-2 ring-[#0C376C]' : ''
            }`}
          >
            <h3 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#1d1d1f]/50">{p.nome}</h3>
            <p className="mt-3 text-[var(--fs-title-1)] font-semibold text-[#1d1d1f]">
              {p.prezzo}
              <span className="text-[15px] font-normal text-[#1d1d1f]/50">{p.periodo}</span>
            </p>
            <p className="mt-1 text-[13px] text-[#1d1d1f]/50">{p.per}</p>
            <p className="mt-4 text-[15px] font-medium text-[#009246]">{p.spedizioni}</p>
            <ul className="mt-3 flex-1 space-y-2">
              {p.chiavi.map((k) => (
                <li key={k} className="text-[15px] text-[#1d1d1f]/70">{k}</li>
              ))}
            </ul>
            <a href={ENLACES.creaAccount} className="btn btn-glass mt-6 w-full !text-[15px]">
              {PREZZI.azione}
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}
