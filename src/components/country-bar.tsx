'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { FLIGHT_MS, setFocus, useFocus, useReducedMotion } from '@/particles';
import { FlagItaly } from './flags';

interface Office {
  id: string;
  name: string;
  flag: ReactNode;
  /** Grados, positivo al norte. */
  lat: number;
  /** Grados, positivo al este. */
  lon: number;
  /**
   * Sitio de la filial. Con el puesto, la bandera deja de ser un mirador y
   * pasa a ser una PUERTA: el mundo gira hasta poner la sede de frente y, ya
   * quieto sobre ella, la pagina cede el paso.
   *
   * De momento solo lo tiene España, a modo de prueba. Las demas se quedan en
   * mirador hasta que cada filial tenga sitio propio.
   */
  href?: string;
}

/** La sede: Italia. */
const OFFICES: Office[] = [
  { id: 'it', name: 'Italia', flag: <FlagItaly />, lat: 41.9, lon: 12.5 },
];

const YEAR = 2026;

/** Pixeles de scroll a partir de los cuales la franja se despliega. */
const EXPAND_AT = 24;

/**
 * Franja de sedes en cristal liquido, al modo de iOS 26/27.
 *
 * Flota SOBRE el mundo, no debajo: el efecto solo existe si hay algo que
 * desenfocar detras, asi que el lienzo del globo llega hasta el borde
 * inferior de la pagina y esta barra se superpone.
 *
 * Tiene DOS TAMANOS. En el hero va recogida —una tira de banderas, sin
 * nombres ni copyright— para no disputarle la atencion al globo, que es la
 * pieza. En cuanto el usuario hace scroll se despliega a su tamano completo,
 * porque a partir de ahi ya es ella la que manda.
 *
 * El tinte es el AZUL DE MARCA #0C376C: tiene que leerse como dinvbox y a la
 * vez dejar ver el globo por detras. Y va PLANO, sin degradado — un degradado
 * vertical delata que debajo hay un rectangulo pintado y abarata la pieza; el
 * vidrio real tiene densidad uniforme y toda su gracia esta en el canto.
 *
 * Las banderas ademas MANDAN sobre el mundo: al pulsar una, el globo deja de
 * girar y se orienta hasta poner esa sede de frente, en el centro del lienzo.
 * Se vuelve pulsandola otra vez, tocando el fondo o con Escape.
 */
export function CountryBar() {
  const [scrolled, setScrolled] = useState(false);
  const focus = useFocus();
  const reduced = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > EXPAND_AT);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape devuelve el mundo. Es la salida que espera cualquiera de un estado
  // en el que la pagina se ha quedado mirando a otra cosa.
  useEffect(() => {
    if (!focus) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFocus(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focus]);

  // El salto al sitio de la filial cuelga del FOCO, no del clic. La diferencia
  // importa: asi la navegacion es una consecuencia de que el mundo este mirando
  // ahi, y en cuanto deja de mirar —otra bandera, la misma otra vez, Escape,
  // un toque en el fondo— la limpieza del efecto cancela el salto sola. Colgado
  // del clic habria que acordarse de anular el temporizador en cada una de esas
  // salidas, y la que se olvidara mandaria al usuario a un sitio que ya no
  // habia pedido.
  useEffect(() => {
    const href = OFFICES.find((office) => office.id === focus?.id)?.href;
    if (!href) return;
    // Sin movimiento no hay giro que esperar: el mundo aparece ya puesto, asi
    // que solo se deja un respiro para que se vea donde estaba antes de salir.
    const id = window.setTimeout(() => {
      window.location.href = href;
    }, reduced ? 400 : FLIGHT_MS);
    return () => window.clearTimeout(id);
  }, [focus, reduced]);

  // Con una sede elegida la franja se despliega aunque no se haya hecho
  // scroll: recogida solo se ven las banderas, y quien acaba de pulsar una
  // necesita leer el nombre de donde esta mirando.
  const expanded = scrolled || focus !== null;

  return (
    <footer
      className={`fixed inset-x-0 bottom-0 z-10 transition-[padding] duration-500 ease-out ${
        expanded ? 'px-3 pb-3 sm:px-5 sm:pb-5' : 'px-4 pb-4 sm:px-6 sm:pb-6'
      }`}
    >
      <div
        className={`relative mx-auto overflow-hidden rounded-[1.5rem] transition-[max-width,padding] duration-500 ease-out sm:rounded-[1.75rem] ${
          expanded
            ? 'max-w-[86rem] px-3 pb-3 pt-4 sm:px-5 sm:pb-4 sm:pt-5'
            : 'max-w-[23rem] px-2.5 pb-2.5 pt-2.5'
        }`}
        style={{
          // Cristal de COLOR, no un velo azul.
          //
          // Sobre una pagina casi blanca no hay opacidad que devuelva el azul
          // pleno de marca: cualquier tinte translucido se aclara con lo que
          // tiene debajo, y a la transparencia que pedia el efecto el azul
          // salia lavado. Por eso el filtro OSCURECE el fondo antes de tenirlo
          // —que es lo que hace un vidrio de color de verdad, que transmite
          // poca luz— y sobre ese fondo ya oscuro se aplica el azul.
          //
          // Resultado medido: el cristal se queda en ~#183B65, a un paso del
          // #0C376C de la marca, y aun asi translucido — lo que pasa por
          // detras sigue modulando la pieza. El desenfoque se deja BAJO (10px)
          // a proposito: la trama de puntos del globo es de grano fino, y con
          // mucho desenfoque se promedia hasta desaparecer.
          backdropFilter: 'blur(10px) saturate(150%) brightness(0.3)',
          WebkitBackdropFilter: 'blur(10px) saturate(150%) brightness(0.3)',
          background: 'rgba(12,55,108,0.8)',
          boxShadow: [
            '0 16px 48px -14px rgba(12,55,108,0.4)',
            // Grosor del cristal: un unico filo especular arriba y su
            // contrapunto en sombra abajo. Nada mas.
            'inset 0 1px 0 rgba(255,255,255,0.3)',
            'inset 0 -1px 0 rgba(0,0,0,0.25)',
          ].join(', '),
        }}
      >
        <nav aria-label="Sedes de Dinvbox">
          <ul
            className={`grid transition-[gap] duration-500 ease-out ${
              expanded
                ? 'grid-cols-1 gap-2'
                : 'grid-cols-1 gap-1.5'
            }`}
          >
            {OFFICES.map((office) => {
              const active = focus?.id === office.id;
              return (
                <li key={office.id}>
                  {/* A dos columnas en movil el hueco util del texto ronda los
                      108 px y "Rep. Dominicana" no cabe a 14 px: de ahi que el
                      cuerpo suba de tamano solo a partir de `sm`. */}
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFocus(active ? null : office)}
                    className={`flex w-full items-center justify-center rounded-xl ring-1 ring-inset backdrop-blur-[2px] transition-[height,padding,gap,background-color] duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                      active
                        ? 'bg-white/30 ring-white/60'
                        : 'bg-white/[0.14] ring-white/25 hover:bg-white/[0.24]'
                    } ${
                      expanded
                        ? 'h-[2.875rem] gap-2 px-2.5 sm:gap-2.5 sm:px-3'
                        : 'h-[2.125rem] gap-0 px-1.5'
                    }`}
                  >
                    {office.flag}
                    {/* Recogida solo se ven las banderas. El nombre no se
                        oculta con `display`, se estrangula a ancho cero: asi
                        sigue estando en el DOM para los lectores de pantalla —y
                        es lo unico que identifica a cada bandera— y ademas la
                        apertura se puede animar. */}
                    <span
                      className={`overflow-hidden whitespace-nowrap font-semibold tracking-[-0.01em] text-white transition-[max-width,opacity,margin] duration-500 ease-out ${
                        expanded
                          ? 'ml-0 max-w-[12rem] text-[0.8125rem] opacity-100 sm:text-[0.875rem]'
                          : '-ml-px max-w-0 text-[0.8125rem] opacity-0'
                      }`}
                    >
                      {office.name}
                    </span>
                    {/* Que la bandera saque de la pagina no se ve por ningun
                        lado: quien no mira la pantalla merece el aviso. */}
                    {office.href && <span className="sr-only">Ir al sitio de la filial</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* El copyright solo aparece desplegada: recogida, la franja tiene que
            ocupar lo minimo. `grid-rows` anima el alto sin fijarlo a mano. */}
        <div
          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
            expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <p className="mt-3.5 text-center text-[0.78125rem] font-medium text-white/70">
              © Dinvbox Web Italia {YEAR}. Tutti i diritti riservati
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
