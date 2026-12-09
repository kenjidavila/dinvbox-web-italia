'use client';

import { useEffect, useState } from 'react';

/**
 * `true` si el sistema pide reducir el movimiento. Todo efecto animado de la
 * landing lo consulta: el mundo se queda en un fotograma fijo y el logo deja
 * de rotar.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  return reduced;
}
