'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { NAV, ENLACES, HERO } from '@/lib/contenido-italia';

/**
 * Barra de navegación con LIQUID GLASS de elise-web: capsula pill con
 * .glass (vidrio esmerilado con canto refractado), logo a la izquierda,
 * enlaces al centro, acciones a la derecha con .btn y .btn-primary.
 *
 * Al hacer scroll hacia abajo se aparta (como en elise-web): el disparador
 * es la DIRECCIÓN del scroll, no la posición. Umbral de 10px para que el
 * rebote elástico de iOS no la haga parpadear, y los primeros 90px no la
 * esconden (ahí todavía se lee como parte de la portada).
 */
export function SiteNav() {
  const [apartada, setApartada] = useState(false);

  useEffect(() => {
    let ultimo = window.scrollY;
    let pendiente = false;
    const UMBRAL = 10;
    const ZONA_ALTA = 90;

    const alRodar = () => {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(() => {
        pendiente = false;
        const y = window.scrollY;
        if (y < ZONA_ALTA) {
          ultimo = y;
          setApartada(false);
          return;
        }
        const delta = y - ultimo;
        if (Math.abs(delta) < UMBRAL) return;
        ultimo = y;
        setApartada(delta > 0);
      });
    };

    window.addEventListener('scroll', alRodar, { passive: true });
    return () => window.removeEventListener('scroll', alRodar);
  }, []);

  return (
    <div
      className={`site-nav-marco fixed inset-x-0 top-0 z-20 px-3 pt-3 sm:px-6 sm:pt-5${apartada ? ' nav-apartada' : ''}`}
    >
      <nav
        className="glass mx-auto flex max-w-5xl items-center justify-between gap-2 rounded-[24px] px-4 py-2.5 sm:gap-4 sm:rounded-[var(--radius-pill)] sm:px-5 sm:py-3"
        aria-label="Navigazione principale"
      >
        <a href="#" aria-label="Dinvbox Web Italia — home" className="shrink-0">
          <Image
            src="/logos/italia.png"
            alt="Dinvbox Italia"
            width={120}
            height={33}
            priority
            className="h-auto w-[90px] sm:w-[120px]"
          />
        </a>

        <div className="hidden items-center gap-1 md:flex">
          {NAV.map((s) => (
            <a
              key={s.etichetta}
              href={s.href}
              className="rounded-[var(--radius-pill)] px-4 py-2 text-[15px] text-[#1d1d1f]/70 transition-colors hover:bg-black/[0.04] hover:text-[#1d1d1f]"
            >
              {s.etichetta}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <a href={ENLACES.accedi} className="btn btn-glass hidden !px-5 !py-2.5 !text-[15px] sm:inline-flex">
            Accedi
          </a>
          <a href={ENLACES.creaAccount} className="btn btn-primary !px-4 !py-2 !text-[13px] sm:!px-5 sm:!py-2.5 sm:!text-[15px]">
            {HERO.azione}
          </a>
        </div>
      </nav>
    </div>
  );
}
