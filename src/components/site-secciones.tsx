import { FATTURAZIONE, ERP, SAAS, CHIUSURA, ENLACES } from '@/lib/contenido-italia';

/**
 * Secciones del sitio con el copy final definitivo:
 * 2. Fatturazione elettronica
 * 3. L'ERP completo
 * 4. Il tuo conto SaaS
 * 5. Chiusura
 */

export function Fatturazione() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-24" id="fatturazione">
      <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#009246]">{FATTURAZIONE.kicker}</p>
      <h2 className="mt-4 max-w-2xl text-balance text-[var(--fs-title-1)] font-semibold tracking-[var(--tracking-display)] text-[#1d1d1f]">
        {FATTURAZIONE.titolo}
      </h2>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {FATTURAZIONE.blocchi.map((b) => (
          <div key={b.titolo} className="glass rounded-[20px] p-5 sm:rounded-[28px] sm:p-7">
            <h3 className="text-[var(--fs-title-3)] font-semibold text-[#0C376C]">{b.titolo}</h3>
            <p className="mt-2 text-[15px] leading-[var(--lh-body)] text-[#1d1d1f]/60">{b.testo}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Erp() {
  return (
    <section className="py-16 sm:py-24" id="erp" style={{ background: 'rgba(0,0,0,0.025)' }}>
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#009246]">{ERP.kicker}</p>
        <h2 className="mt-4 max-w-2xl text-balance text-[var(--fs-title-1)] font-semibold tracking-[var(--tracking-display)] text-[#1d1d1f]">
          {ERP.titolo}
        </h2>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ERP.gruppi.map((g) => (
            <div key={g.titolo} className="glass rounded-[20px] p-5 sm:rounded-[28px] sm:p-7">
              <h3 className="text-[var(--fs-title-3)] font-semibold text-[#1d1d1f]">{g.titolo}</h3>
              <ul className="mt-3 space-y-2">
                {g.punti.map((p) => (
                  <li key={p} className="flex items-start gap-2 text-[15px] leading-[var(--lh-body)] text-[#1d1d1f]/60">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#009246]" aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Saas() {
  return (
    <section className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-24" id="account">
      <div className="glass rounded-[24px] p-8 text-center sm:rounded-[32px] sm:p-12">
        <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#009246]">{SAAS.kicker}</p>
        <h2 className="mt-4 text-balance text-[var(--fs-title-1)] font-semibold tracking-[var(--tracking-display)] text-[#1d1d1f]">
          {SAAS.titolo}
        </h2>
        <ul className="mx-auto mt-8 grid max-w-2xl gap-3 text-left sm:grid-cols-2">
          {SAAS.punti.map((p) => (
            <li key={p} className="flex items-start gap-2.5 text-[15px] leading-[var(--lh-body)] text-[#1d1d1f]/70">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0C376C]" aria-hidden="true" />
              {p}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Chiusura() {
  return (
    <section className="mx-auto max-w-4xl px-5 py-20 text-center sm:px-6 sm:py-28">
      <h2 className="text-balance text-[clamp(2rem,5vw,var(--fs-display-2))] font-semibold leading-[var(--lh-display)] tracking-[var(--tracking-display)] text-[#1d1d1f]">
        {CHIUSURA.titolo}
      </h2>
      <p className="mt-5 text-pretty text-[17px] leading-[var(--lh-body)] text-[#1d1d1f]/60">
        {CHIUSURA.testo}
      </p>
      <a href={ENLACES.creaAccount} className="btn btn-primary mt-10 w-full sm:w-auto">
        {CHIUSURA.azione}
        <svg viewBox="0 0 16 16" className="h-4 w-4 stroke-white" fill="none" strokeWidth="2" aria-hidden="true">
          <path d="M5.4 10.6 10.6 5.4M6.6 5.4h4v4" />
        </svg>
      </a>
    </section>
  );
}
