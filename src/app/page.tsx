'use client';

import { useState, useCallback, useEffect } from 'react';
import { Hero } from '@/components/hero';
import { SiteItalia } from '@/components/site-italia';

const VISTO_KEY = 'dinvbox-italia:animacion-vista';

type Fase = 'cargando' | 'animacion' | 'sitio';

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
  const [fase, setFase] = useState<Fase>('cargando');
  const [skipAnim, setSkipAnim] = useState(false);

  // Al montar: decidir si mostrar la animación o ir directo al sitio
  useEffect(() => {
    try {
      if (localStorage.getItem(VISTO_KEY)) {
        setSkipAnim(true);
        setFase('animacion');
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

  const sitioVisible = fase === 'sitio';

  return (
    <main className="relative">
      {/* Si ya vio la animación, no montar el globo: solo el sitio */}
      {!sitioVisible && (
        <div className="fixed inset-0">
          <Hero onZoomDone={onZoomDone} skipAnimation={skipAnim} />
        </div>
      )}
      {/* Sitio web (directo si ya vio la animación, o tras el ciclo) */}
      {sitioVisible && <SiteItalia />}
    </main>
  );
}
