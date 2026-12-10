import { FATTURAZIONE, ERP, SAAS, FAQ, CHIUSURA, ENLACES, PIANI, PREZZI } from '@/lib/contenido-italia';

/**
 * Secciones del sitio con distribución densa: layout de dos columnas
 * (texto a la izquierda, contenido a la derecha) en desktop, apilado
 * en móvil. Sin vacíos verticales entre bloques.
 */

function Kicker({ children }: { children: string }) {
  return (
    <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#009246]">{children}</p>
  );
}

export function Fatturazione() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20" id="fatturazione">
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div className="lg:sticky lg:top-28">
          <Kicker>{FATTURAZIONE.kicker}</Kicker>
          <h2 className="mt-3 text-balance text-[var(--fs-title-1)] font-semibold leading-[var(--lh-display)] tracking-[var(--tracking-display)] text-[#1d1d1f]">
            {FATTURAZIONE.titolo}
          </h2>
          <a href={ENLACES.creaAccount} className="btn btn-primary mt-6 hidden lg:inline-flex !text-[15px]">
            {CHIUSURA.azione}
          </a>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {FATTURAZIONE.blocchi.map((b) => (
            <div key={b.titolo} className="glass rounded-[20px] p-6 transition-transform hover:-translate-y-0.5 sm:rounded-[24px]">
              <h3 className="text-[var(--fs-title-3)] font-semibold text-[#0C376C]">{b.titolo}</h3>
              <p className="mt-2 text-[15px] leading-[var(--lh-body)] text-[#1d1d1f]/60">{b.testo}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Erp() {
  return (
    <section className="py-14 sm:py-20" id="erp" style={{ background: 'rgba(0,0,0,0.025)' }}>
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid items-start gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div className="lg:sticky lg:top-28">
            <Kicker>{ERP.kicker}</Kicker>
            <h2 className="mt-3 text-balance text-[var(--fs-title-1)] font-semibold leading-[var(--lh-display)] tracking-[var(--tracking-display)] text-[#1d1d1f]">
              {ERP.titolo}
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ERP.gruppi.map((g) => (
              <div key={g.titolo} className="glass rounded-[20px] p-6 sm:rounded-[24px]">
                <h3 className="text-[15px] font-semibold text-[#1d1d1f]">{g.titolo}</h3>
                <ul className="mt-3 space-y-2">
                  {g.punti.map((p) => (
                    <li key={p} className="flex items-start gap-2 text-[14px] leading-[var(--lh-body)] text-[#1d1d1f]/60">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#009246]" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Saas() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-14 sm:px-6 sm:py-20" id="account">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <Kicker>{SAAS.kicker}</Kicker>
          <h2 className="mt-3 text-balance text-[var(--fs-title-1)] font-semibold leading-[var(--lh-display)] tracking-[var(--tracking-display)] text-[#1d1d1f]">
            {SAAS.titolo}
          </h2>
          <a href={ENLACES.accedi} className="btn btn-glass mt-6 !text-[15px]">
            Accedi al tuo account
          </a>
        </div>
        <div className="glass rounded-[24px] p-7 sm:rounded-[28px] sm:p-8">
          <ul className="grid gap-4 sm:grid-cols-2">
            {SAAS.punti.map((p) => (
              <li key={p} className="flex items-start gap-2.5 text-[15px] leading-[var(--lh-body)] text-[#1d1d1f]/70">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0C376C]" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Domande() {
  return (
    <section className="py-14 sm:py-20" id="faq" style={{ background: 'rgba(0,0,0,0.025)' }}>
      <div className="mx-auto max-w-4xl px-5 sm:px-6">
        <Kicker>{FAQ.titolo}</Kicker>
        <div className="mt-8 space-y-3">
          {FAQ.domande.map((q) => (
            <details key={q.d} className="glass group rounded-[16px] p-5 open:shadow-[var(--vidrio-poso)] sm:rounded-[20px] sm:p-6">
              <summary className="cursor-pointer list-none text-[16px] font-medium text-[#1d1d1f] [&::-webkit-details-marker]:hidden">
                {q.d}
              </summary>
              <p className="mt-2.5 text-[15px] leading-[var(--lh-body)] text-[#1d1d1f]/60">{q.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Chiusura() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-24">
      <div className="glass flex flex-col items-center gap-6 rounded-[24px] p-10 text-center sm:rounded-[32px] sm:p-16 lg:flex-row lg:justify-between lg:text-left">
        <div className="max-w-xl">
          <h2 className="text-balance text-[clamp(1.6rem,4vw,var(--fs-title-1))] font-semibold leading-[var(--lh-display)] tracking-[var(--tracking-display)] text-[#1d1d1f]">
            {CHIUSURA.titolo}
          </h2>
          <p className="mt-3 text-[16px] leading-[var(--lh-body)] text-[#1d1d1f]/60">
            {CHIUSURA.testo}
          </p>
        </div>
        <a href={ENLACES.creaAccount} className="btn btn-primary shrink-0">
          {CHIUSURA.azione}
          <svg viewBox="0 0 16 16" className="h-4 w-4 stroke-white" fill="none" strokeWidth="2" aria-hidden="true">
            <path d="M5.4 10.6 10.6 5.4M6.6 5.4h4v4" />
          </svg>
        </a>
      </div>
    </section>
  );
}


export function Prezzi() {
  return (
    <section className="py-14 sm:py-20" id="prezzi" style={{ background: 'rgba(0,0,0,0.025)' }}>
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <Kicker>Prezzi IVA esclusa</Kicker>
          <h2 className="mt-3 text-balance text-[var(--fs-title-1)] font-semibold tracking-[var(--tracking-display)] text-[#1d1d1f]">
            {PREZZI.titolo}
          </h2>
          <p className="mt-3 text-[15px] leading-[var(--lh-body)] text-[#1d1d1f]/60">{PREZZI.subtitulo}</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PIANI.map((p) => (
            <div
              key={p.codice}
              className={`glass flex flex-col rounded-[24px] p-7 ${
                'evidenziato' in p && p.evidenziato ? 'ring-2 ring-[#0C376C]' : ''
              }`}
            >
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#1d1d1f]/50">{p.nome}</h3>
              <p className="mt-3 text-[var(--fs-title-1)] font-semibold text-[#1d1d1f]">
                {p.prezzoAnnuale}
                <span className="text-[14px] font-normal text-[#1d1d1f]/50">/mese</span>
              </p>
              <p className="mt-1 text-[12px] font-medium text-[#009246]">
                {PREZZI.notaAnnuale}: {p.totaleAnnuale}
              </p>
              <p className="mt-1 text-[13px] text-[#1d1d1f]/50">
                {PREZZI.notaMensile}: {p.prezzoMensile}/mese (senza sconto)
              </p>
              <p className="mt-3 text-[14px] leading-[var(--lh-body)] text-[#1d1d1f]/60">{p.per}</p>
              <ul className="mt-4 flex-1 space-y-2.5 border-t border-black/[0.06] pt-4">
                {p.funzionalita.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[14px] leading-[var(--lh-body)] text-[#1d1d1f]/70">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#009246]" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href={`https://app.rondo.technology/registro?plan=${p.codice}`}
                className={`btn mt-6 w-full ${'evidenziato' in p && p.evidenziato ? 'btn-primary' : 'btn-glass'}`}
              >
                Scegli {p.nome}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
