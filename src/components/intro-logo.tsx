'use client';

import { useEffect, useState } from 'react';

/**
 * Intro minimalista: solo el logo de Dinvbox Italia centrado sobre el
 * fondo #FEFEFE. Aparece con un fade-in suave y se retira tras 1.6s para
 * dejar ver el sitio (con el globo de fondo girando).
 */
export function IntroLogo() {
  const [visible, setVisible] = useState(true);
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    // Fade-in del logo
    const t1 = requestAnimationFrame(() => setOpacity(1));
    // Tras 1.6s, fade-out y desmontar
    const t2 = setTimeout(() => setOpacity(0), 1600);
    const t3 = setTimeout(() => setVisible(false), 2200);
    return () => {
      cancelAnimationFrame(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#FEFEFE] transition-opacity duration-[600ms] ease-out"
      style={{ opacity }}
      aria-hidden="true"
    >
      {/* SVG vectorial original (con los contrapunzones correctos de b/d) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logos/italia.svg"
        alt="Dinvbox Italia"
        className="h-auto w-[200px] sm:w-[280px]"
      />
    </div>
  );
}
