'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from '@/particles';
import { BRAND_IDENTITIES, DINVBOX_BLUE } from './brand-identity';

export interface WelcomeLineProps {
  /** Indice del logotipo en pantalla; decide idioma y color. */
  index: number;
}

/**
 * La linea bajo la marca: la pregunta a la izquierda, en azul dinvbox, y el
 * saludo a la derecha, en el color del logotipo que este en pantalla.
 *
 * Entran en DOS TIEMPOS —primero la pregunta, despues la respuesta— porque es
 * lo que convierte dos rotulos sueltos en una frase: si aparecieran a la vez
 * se leerian como una etiqueta doble y se perderia el sentido.
 *
 * Las dos mitades van SIEMPRE en el mismo idioma: el holding recorre aleman,
 * frances e ingles (el grupo no tiene un solo idioma) y cada filial se queda
 * en el suyo.
 */
export function WelcomeLine({ index }: WelcomeLineProps) {
  const identity = BRAND_IDENTITIES[index] ?? BRAND_IDENTITIES[0]!;
  const reduced = useReducedMotion();
  const [turn, setTurn] = useState(0);

  // Al cambiar de logotipo la frase vuelve al primer idioma de ese pais.
  useEffect(() => setTurn(0), [index]);

  useEffect(() => {
    if (identity.phrases.length < 2 || reduced) return;
    const id = setInterval(
      () => setTurn((t) => (t + 1) % identity.phrases.length),
      identity.phraseSeconds * 1000,
    );
    return () => clearInterval(id);
  }, [identity, reduced]);

  const phrase = identity.phrases[turn] ?? identity.phrases[0]!;

  return (
    <p
      // `key` por frase: al cambiar de idioma o de pais el bloque se vuelve a
      // montar y las dos entradas arrancan otra vez desde cero, en vez de
      // sustituirse en seco.
      key={`${index}-${turn}`}
      className="mt-[5%] flex flex-wrap items-baseline justify-center gap-x-[0.5em] gap-y-1 text-[clamp(0.8rem,2.1vw,1.35rem)] font-medium tracking-[-0.01em]"
    >
      <span className={reduced ? undefined : 'ready-in'} style={{ color: DINVBOX_BLUE }}>
        {phrase.question}
      </span>
      <span
        className={reduced ? undefined : 'welcome-in'}
        style={{ color: identity.accent, fontWeight: 700 }}
      >
        {phrase.greeting}
      </span>
    </p>
  );
}
