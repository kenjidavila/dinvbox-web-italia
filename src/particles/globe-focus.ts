'use client';

// A que sede esta mirando el mundo.
//
// La franja de banderas y el lienzo del globo son HERMANOS bajo la pagina, y
// la pagina es un componente de servidor: no hay un padre cliente donde colgar
// un contexto sin envolver media pieza. Ademas el lienzo no quiere el dato
// como estado de React —lo lee dentro de su bucle de animacion, sesenta veces
// por segundo—, y un contexto le obligaria a re-renderizar el arbol entero
// para nada.
//
// De ahi este almacen minimo: un valor de modulo y una lista de suscriptores.
// El lienzo se suscribe en crudo y lee el valor en cada fotograma; los
// componentes que solo necesitan saber si hay sede activa usan `useFocus`.

import { useSyncExternalStore } from 'react';

export interface FocusTarget {
  /** Identificador de la sede; es lo que decide que bandera se ve activa. */
  id: string;
  /** Grados, positivo al norte. */
  lat: number;
  /** Grados, positivo al este. */
  lon: number;
}

type Listener = () => void;

/** Sede por defecto: el mundo abre ya mirando a Italia (Roma). */
export const DEFAULT_FOCUS: FocusTarget = { id: 'it', lat: 41.9, lon: 12.5 };

let current: FocusTarget | null = DEFAULT_FOCUS;
const listeners = new Set<Listener>();

export function getFocus(): FocusTarget | null {
  return current;
}

/** Gira el mundo hasta esa sede, o lo devuelve al giro libre con `null`. */
export function setFocus(target: FocusTarget | null): void {
  if (target?.id === current?.id) return;
  current = target;
  for (const listener of listeners) listener();
}

export function subscribeFocus(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * La sede activa como estado de React. El servidor siempre pinta el mundo
 * entero: la seleccion nace de un clic, asi que no existe todavia.
 */
export function useFocus(): FocusTarget | null {
  return useSyncExternalStore(subscribeFocus, getFocus, () => null);
}
