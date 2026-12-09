'use client';

import { useState, useCallback } from 'react';
import { Hero } from '@/components/hero';
import { SiteItalia } from '@/components/site-italia';

/**
 * Página principal de Dinvbox Web Italia.
 *
 * Flujo:
 *   1. Hero con el globo de partículas que hace zoom absorbente hacia
 *      Italia, explota y muestra el logo.
 *   2. Cuando termina el ciclo (onZoomDone), el Hero se DESMONTA (el loop
 *      de requestAnimationFrame se cancela en el cleanup del useEffect) y
 *      aparece el sitio web completo. La animación para exactamente ahí:
 *      el globo ya no consume CPU ni GPU.
 */
export default function Page() {
  const [cicloTerminado, setCicloTerminado] = useState(false);

  const onZoomDone = useCallback(() => {
    // Pequeña pausa para que el logo se vea antes de mostrar el sitio
    setTimeout(() => setCicloTerminado(true), 1200);
  }, []);

  return (
    <main className="relative">
      {/* Fase 1: el globo absorbente — se desmonta al terminar, el RAF se cancela */}
      {!cicloTerminado && <Hero onZoomDone={onZoomDone} />}
      {/* Fase 2: el sitio web (aparece tras el ciclo, el globo ya no renderiza) */}
      {cicloTerminado && <SiteItalia />}
    </main>
  );
}
