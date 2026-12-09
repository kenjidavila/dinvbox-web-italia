'use client';

import { useState, useCallback, useEffect } from 'react';
import { Hero } from '@/components/hero';
import { SiteItalia } from '@/components/site-italia';

const VISTO_KEY = 'dinvbox-italia:animacion-vista';

/**
 * Página principal de Dinvbox Web Italia.
 *
 * Flujo:
 *   - Primera visita: animación completa del globo (zoom → explosión →
 *     logo) y luego el sitio web. El globo queda de background atenuado.
 *   - Visitas siguientes (localStorage): se salta la animación del globo
 *     y se muestra directamente el sitio web con el logo ya presente.
 */
export default function Page() {
  const [fase, setFase] = useState<'cargando' | 'animacion' | 'sitio'>('cargando');

  // Al montar: decidir si mostrar la animación o ir directo al sitio
  useEffect(() => {
    try {
      if (localStorage.getItem(VISTO_KEY)) {
        setFase('sitio');
      } else {
        setFase('animacion');
      }
    } catch {
      setFase('animacion');
    }
  }, []);

  const onZoomDone = useCallback(() => {
    // Marcar que ya vio la animación para la próxima visita
    try {
      localStorage.setItem(VISTO_KEY, '1');
    } catch {}
    // Pausa para que se vea el logo antes del sitio
    setTimeout(() => setFase('sitio'), 1200);
  }, []);

  if (fase === 'cargando') return null;

  if (fase === 'sitio') {
    return (
      <main className="relative">
        <SiteItalia />
      </main>
    );
  }

  return (
    <main className="relative">
      {/* Globo a opacidad total durante la animación; al terminar, atenuado */}
      <div
        className={`fixed inset-0 transition-opacity duration-[2000ms] ease-out ${
          fase === 'sitio' ? 'opacity-[0.08] pointer-events-none' : 'opacity-100'
        }`}
        aria-hidden={fase === 'sitio'}
      >
        <Hero onZoomDone={onZoomDone} />
      </div>
      {/* Sitio web encima cuando termina */}
      {fase === 'sitio' && (
        <div className="relative z-10">
          <SiteItalia />
        </div>
      )}
    </main>
  );
}
