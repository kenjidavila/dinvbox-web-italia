'use client';

import { useState, useCallback } from 'react';
import { Hero } from '@/components/hero';
import { SiteItalia } from '@/components/site-italia';

/**
 * Página principal de Dinvbox Web Italia.
 *
 * Flujo:
 *   1. Hero con el globo de partículas: zoom absorbente hacia Italia,
 *      explosión y logo.
 *   2. Cuando termina el ciclo, aparece el sitio web ENCIMA, pero el
 *      globo se QUEDA como background fijo, muy atenuado (opacidad 8%),
 *      para dar profundidad sin robar atención.
 */
export default function Page() {
  const [cicloTerminado, setCicloTerminado] = useState(false);

  const onZoomDone = useCallback(() => {
    setTimeout(() => setCicloTerminado(true), 1200);
  }, []);

  return (
    <main className="relative">
      {/* Globo siempre montado: durante el ciclo a opacidad total, tras el
          ciclo atenuado al 8% como background discreto del sitio. */}
      <div
        className={`fixed inset-0 transition-opacity duration-[2000ms] ease-out ${
          cicloTerminado ? 'opacity-[0.08] pointer-events-none' : 'opacity-100'
        }`}
        aria-hidden={cicloTerminado}
      >
        <Hero onZoomDone={onZoomDone} />
      </div>
      {/* Sitio web encima del globo atenuado */}
      {cicloTerminado && (
        <div className="relative z-10">
          <SiteItalia />
        </div>
      )}
    </main>
  );
}
