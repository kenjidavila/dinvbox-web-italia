import Image from 'next/image';
import { COPYRIGHT, PIEDE } from '@/lib/contenido-italia';

/**
 * Pie de página con logo de Italia, columnas de enlaces y datos de contacto.
 * Fondo azul marca oscuro, texto blanco — como la barra liquid glass.
 */
export function SitePie() {
  return (
    <footer className="bg-[#081835] text-white" id="contatti">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <Image
              src="/logos/italia-v2.png"
              alt="Dinvbox Italia"
              width={160}
              height={44}
              className="h-auto w-[120px] sm:w-[140px]"
            />
            <p className="mt-4 text-sm font-medium text-white/80">{PIEDE.descrittore}</p>
            <p className="mt-2 text-sm text-white/50">{PIEDE.motto}</p>
            <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Metodi di pagamento accettati">
              {PIEDE.pagamenti.map((p) => (
                <span
                  key={p}
                  className="rounded border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-white/60"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>

          <nav className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-6" aria-label="Piè di pagina">
            {PIEDE.colonne.map((c) => (
              <div key={c.titolo}>
                <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-white/90">
                  {c.titolo}
                  {'nota' in c ? <small className="block text-white/40 normal-case tracking-normal">{c.nota}</small> : null}
                </h2>
                <ul className="mt-3 space-y-2">
                  {c.link.map((e) => (
                    <li key={e.etichetta}>
                      <a href={e.href} className="text-sm text-white/60 transition-colors hover:text-white">
                        {e.etichetta}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <address className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-8 text-sm not-italic text-white/50 sm:flex-row sm:gap-6">
          <span>{PIEDE.indirizzo}</span>
          <a href={`mailto:${PIEDE.email}`} className="transition-colors hover:text-white">{PIEDE.email}</a>
          <a href={`tel:${PIEDE.telefono.replace(/\s/g, '')}`} className="transition-colors hover:text-white">{PIEDE.telefono}</a>
        </address>

        <div className="mt-6 flex flex-col gap-2 border-t border-white/10 pt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <span>{PIEDE.datiLegali}</span>
          <span>{COPYRIGHT}</span>
          <span>{PIEDE.versione}</span>
        </div>
      </div>
    </footer>
  );
}
