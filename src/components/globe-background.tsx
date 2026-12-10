'use client';

import { GlobeCanvas } from '@/particles';

/**
 * El globo de partículas como background del sitio: fijo detrás de todo,
 * girando muy lento, a opacidad muy baja (6%) para no robar atención.
 * Sin zoom ni explosión: solo el giro libre del mundo.
 */
export function GlobeBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 opacity-[0.06]"
      aria-hidden="true"
    >
      <GlobeCanvas
        logoCount={1}
        revolutionSeconds={120}
        logoSeconds={120}
        calm
        noZoom
      />
    </div>
  );
}
