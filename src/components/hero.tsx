'use client';

import Image from 'next/image';
import { useCallback, useRef, useState } from 'react';
import { BRAND_LOGOS, GlobeCanvas, setFocus, useFocus, useReducedMotion } from '@/particles';
import { BRAND_IDENTITIES, DINVBOX_BLUE } from './brand-identity';
import { WelcomeLine } from './welcome-line';

/** Segundos que tarda el mundo en dar una vuelta completa cuando gira libre. */
const REVOLUTION_SECONDS = 36;
/** Segundos que permanece cada turno en pantalla. */
const LOGO_SECONDS = 12;

/**
 * El ciclo: los logotipos y, justo despues del holding, un turno para la
 * leyenda de la casa.
 *
 * La leyenda es un TURNO PROPIO, no un acompanante del logotipo del holding.
 * Entra cuando ese logotipo se va, se deja leer y se desvanece para dar paso a
 * Espana; de ahi en adelante la rotacion de paises sigue exactamente igual que
 * antes de que existiera.
 *
 * `null` marca el turno de la leyenda; un numero es un indice en BRAND_LOGOS.
 * Se deriva de la propia lista y no se escribe a mano: dar de alta un pais
 * nuevo no deberia obligar a acordarse de tocar esto tambien.
 *
 * La leyenda va DETRAS DE CADA logotipo, no solo del holding, y en el idioma y
 * los colores de esa filial — igual que la pregunta y el saludo. El ciclo pasa
 * a durar el doble: catorce turnos de doce segundos.
 */
const SLOTS: readonly (number | null)[] = [0, null];

/**
 * Que identidad esta vigente en un turno. Durante la leyenda sigue siendo la
 * del logotipo que la precede, para que la frase de abajo no se quede sin
 * idioma ni color en mitad del ciclo.
 */
function logoOfSlot(slot: number): number {
  for (let i = slot; i >= 0; i--) {
    const logo = SLOTS[i];
    if (logo != null) return logo;
  }
  return 0;
}

/**
 * Hero: el mundo de particulas a pantalla completa con la marca encima. Va
 * FIJO al viewport: la pagina tiene algo de recorrido para que la franja de
 * sedes pueda desplegarse, pero el globo no debe moverse con el.
 *
 * El turno NO lo lleva un temporizador propio — lo marca el globo, que avisa
 * cuando toca relevo. Asi el cambio siempre cae acompasado con el giro.
 *
 * El relevo entre logotipos es un BARRIDO HACIA ABAJO, no un fundido: el nuevo
 * entra por arriba y empuja al anterior fuera por abajo, dentro de una caja que
 * los recorta. Como el vocablo "dinvbox" es identico en todos, lo unico que el
 * ojo sigue durante el barrido son la bandera, la barra y el rotulo del pais.
 *
 * La leyenda no barre: aparece y se desvanece. Es texto, no marca, y deslizarla
 * la haria pasar por un logotipo mas.
 *
 * Cuando el mundo se orienta hacia una sede, todo esto SE APARTA. El pais
 * elegido queda en el centro exacto del lienzo —es el punto que mira a camara—
 * o sea justo debajo de la marca: dejarla puesta seria tapar con ella lo unico
 * que el usuario ha pedido ver.
 */
export function Hero({ onZoomDone, skipAnimation = false }: { onZoomDone?: () => void; skipAnimation?: boolean }) {
  const [slot, setSlot] = useState(0);
  // Turno saliente. `null` mientras no hay relevo en curso.
  const [leaving, setLeaving] = useState<number | null>(null);
  // El primer logotipo no entra barriendo: ya esta ahi cuando carga la pagina.
  const [started, setStarted] = useState(false);
  const [zoomDone, setZoomDone] = useState(false);
  const currentRef = useRef(0);
  const reduced = useReducedMotion();
  // En Dinvbox Web Italia el mundo hace zoom absorbente hacia Italia.
  // El logo aparece solo cuando el zoom y la explosion terminan.
  const focused = !zoomDone;

  // Referencia estable: si cambiara en cada render, el lienzo reiniciaria su
  // bucle y perderia el giro acumulado.
  const onLogoIndexChange = useCallback((next: number) => {
    setLeaving(currentRef.current);
    currentRef.current = next;
    setSlot(next);
    setStarted(true);
  }, []);

  const currentLogo = SLOTS[slot] ?? null;
  const leavingLogo = leaving === null ? null : (SLOTS[leaving] ?? null);
  const showClaim = currentLogo === null;

  return (
    <div
      className="fixed inset-0 overflow-hidden bg-[#FEFEFE]"
      // Tocar fuera devuelve el mundo, como cerrar cualquier cosa que se ha
      // abierto encima. Solo se engancha con una sede elegida: sin ella el hero
      // no debe capturar clics de nada.
      onClick={focused ? () => setFocus(null) : undefined}
    >
      <GlobeCanvas
        logoCount={SLOTS.length}
        revolutionSeconds={REVOLUTION_SECONDS}
        logoSeconds={LOGO_SECONDS}
        onLogoIndexChange={onLogoIndexChange}
        calm={showClaim}
        skipAnimation={skipAnimation}
        onZoomDone={() => { setZoomDone(true); onZoomDone?.(); }}
      />

      {/* Vela de luz bajo el bloque de marca: aclara la trama lo justo para que
          se lea, sin llegar a borrar los continentes.
          CRECE en el turno de la leyenda y se recoge en el del logotipo. La
          leyenda ocupa seis o siete renglones de titular mas la coletilla, y la
          coletilla va en un gris claro que sobre la trama se deshace; pero
          dejar la vela grande todo el rato lavaria el globo sin necesidad seis
          de cada siete turnos, que es justo lo que ensucia la pieza. El logotipo es azul macizo
          y aguanta cualquier fondo; la coletilla en cursiva, que va fina y con
          el azul rebajado, no — apoyada sobre la trama se deshacia entre los
          puntos. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-[opacity,height,width] duration-700 ease-out ${
          focused ? 'opacity-0' : 'opacity-100'
        } ${showClaim ? 'h-[66vmin] w-[68vmin]' : 'h-[36vmin] w-[60vmin]'}`}
        style={{
          background:
            'radial-gradient(closest-side, rgba(254,254,254,0.72) 0%, rgba(254,254,254,0.34) 52%, rgba(254,254,254,0) 100%)',
        }}
      />

      <div
        className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-700 ease-out ${
          focused ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {/* El logotipo manda la posicion y NO se mueve: se queda centrado como
            siempre. La leyenda ocupa su sitio y lo escrito cuelga por debajo,
            en absoluto, para que nada de esto lo empuje ni un pixel. */}
        <div className="relative w-[min(26rem,42vw)]">
          <h1 className="relative">
            {/* Titulo accesible: el logo es una imagen, el texto queda para
                lectores de pantalla y buscadores. */}
            <span className="sr-only">Dinvbox</span>

            {/* `overflow-hidden` recorta el barrido: sin el, los dos logotipos
                se verian deslizarse por encima y por debajo de la caja. */}
            <span className="relative block overflow-hidden">
              {/* El primero fija el alto de la caja; los demas se superponen.
                  Tambien lo fija durante el turno de la leyenda, que es lo que
                  evita que la caja se cierre y el bloque pegue un salto. */}
              <BrandImage logo={BRAND_LOGOS[0]!} spacer />

              {currentLogo !== null && (
                <span
                  key={slot}
                  className={`absolute inset-0 block ${started && !reduced ? 'brand-enter' : ''}`}
                >
                  <BrandImage logo={BRAND_LOGOS[currentLogo]!} priority={slot === 0} />
                </span>
              )}

              {leavingLogo !== null && !reduced && (
                <span
                  key={`leaving-${leaving}`}
                  className="brand-exit absolute inset-0 block"
                  onAnimationEnd={() => setLeaving(null)}
                >
                  <BrandImage logo={BRAND_LOGOS[leavingLogo]!} />
                </span>
              )}
            </span>
          </h1>

          <Claim show={showClaim} reduced={reduced} index={logoOfSlot(slot)} />

          {/* Mas ancha que el logotipo: el reclamo no cabe en su ancho sin
              partirse en cuatro renglones. */}
          <div className="absolute left-1/2 top-full w-[min(38rem,74vw)] -translate-x-1/2">
            <div
              className={`transition-opacity duration-500 ease-out ${
                showClaim ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <WelcomeLine index={logoOfSlot(slot)} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Lo que hace la casa. Ocupa el sitio del logotipo durante su turno.
 *
 * La maqueta sale MEDIDA de `Referencia de leyenda.png`, no estimada. Todo va
 * en `em` del propio titular, asi que las proporciones se conservan a cualquier
 * tamano de pantalla:
 *
 *   · filete de 0,024 em de alto y 0,29 em por trazo, con 0,036 em de hueco;
 *   · 0,44 em entre el filete y el titular;
 *   · interlineado 0,89 — MENOR QUE UNO. Es lo que hace la pieza: las lineas
 *     se montan casi unas sobre otras y el bloque se lee como un parrafo
 *     macizo en vez de como cinco renglones sueltos;
 *   · ancho maximo del titular 10 em. La referencia lo tiene en 5,84, que en
 *     castellano daba siete renglones y un bloque estrecho y alto; a 10 em cae
 *     a cuatro o cinco y el titular se lee de corrido, que es lo que se pidio.
 *     Es la unica proporcion de la referencia que se ha movido;
 *   · coletilla a 0,23 del titular, con interlineado 1,38 y al 74% de su ancho.
 *
 * Aparece y se desvanece, sin barrido: es texto, no marca.
 *
 * Se queda SIEMPRE en el DOM, solo con la opacidad a cero: es la unica frase de
 * la pagina que dice a que se dedica la casa, y esconderla de los lectores de
 * pantalla y de los buscadores la mitad de los turnos no tendria sentido. Va en
 * absoluto y centrada, asi que apagada no ocupa ni desplaza nada.
 *
 * Va FUERA del `<h1>`, igual que el saludo: el modelo de contenido de un
 * encabezado solo admite contenido de frase, y un `<p>` dentro es invalido.
 */
function Claim({ show, reduced, index }: { show: boolean; reduced: boolean; index: number }) {
  const { claim, rule, accent } = BRAND_IDENTITIES[index] ?? BRAND_IDENTITIES[0]!;
  return (
    <div
      className={`absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center ${
        reduced ? '' : 'transition-opacity duration-700 ease-out'
      } ${show ? 'opacity-100' : 'opacity-0'}`}
      style={{
        // El cuerpo del titular manda sobre todo lo demas, que va en `em`
        // suyos. Se mide en `vmin` y no en `vw` porque lo que limita al bloque
        // es el lado CORTO: en un movil apaisado sobra ancho y falta alto.
        fontSize: 'clamp(1.4rem, 8vmin, 5.4rem)',
        // ANCHO EXPLICITO, y no un `max-width` en el titular. La leyenda cuelga
        // de la caja del logotipo, que mide 26rem, y un absoluto sin ancho
        // propio se ajusta al contenido con el ancho del contenedor como techo:
        // por mucho que el titular pidiera diez em, se quedaba en los 416 px de
        // la caja y seguian saliendo siete renglones. Con ancho declarado si
        // puede desbordarla.
        width: 'min(10em, 92vw)',
      }}
    >
      {/* El filete de la bandera. El tramo blanco del centro no se pinta: la
          pagina ya es blanca, igual que en el subrayado de los logotipos.
          Cada trazo va al doble de lo medido en la referencia (0,62 em en vez
          de 0,29): con el titular ya tendido a lo ancho, el filete corto se
          quedaba en una marca suelta en mitad del hueco. */}
      <div aria-hidden="true" className="flex" style={{ gap: '0.036em', marginBottom: '0.44em' }}>
        <span style={{ width: '0.62em', height: '0.024em', background: rule[0] }} />
        <span style={{ width: '0.62em', height: '0.024em', background: rule[1] }} />
      </div>

      <p
        className="font-display text-center"
        style={{
          color: DINVBOX_BLUE,
          fontWeight: 700,
          lineHeight: 0.89,
          fontSize: '1em',
        }}
      >
        {claim.lead}
      </p>

      {/* El aire va en el ENVOLTORIO y no en la coletilla. Un `em` se mide
          contra el cuerpo del propio elemento, y el de la coletilla es 0,23 del
          titular: puesto ahi, el 0,49 em de la referencia se quedaba en una
          quinta parte y las dos lineas se pegaban al titular. */}
      <div style={{ paddingTop: '0.49em', maxWidth: '74%' }}>
        <p
          className="text-center"
          style={{
            // El acento del pais, el mismo que lleva el saludo. La referencia
            // la tenia en un gris azulado, pero asi la coletilla y el saludo
            // hablan con la misma voz: el azul de la marca para lo que se
            // afirma y el color del pais para el remate, arriba y abajo.
            //
            // El filete repite ese color, y no sobra: uno corona el bloque y la
            // otra lo cierra, que es lo que lo ata al pais de ese turno.
            color: accent,
            // 0,23 del titular es la proporcion de la referencia, pero con un
            // SUELO: en un movil el titular baja a 32 px y ese 0,23 dejaba la
            // coletilla en siete pixeles, ilegible. La proporcion manda mientras
            // se pueda leer, y por debajo manda el suelo.
            fontSize: 'max(0.78rem, 0.23em)',
            lineHeight: 1.38,
          }}
        >
          {claim.tail}
        </p>

        {/* La pregunta con la que cierra. Vuelve al AZUL de la marca, no al
            acento: el bloque queda azul arriba, color del pais en el inciso y
            azul otra vez abajo — la misma pareja de voces que la pregunta y el
            saludo, y lo que evita que la parte de abajo se lea como un pie
            suelto en vez de como el cierre del bloque.

            Ni cursiva ni negrita: es una pregunta directa, y adornarla la
            convertiria en un reclamo publicitario. */}
        <p
          className="text-center"
          style={{
            color: DINVBOX_BLUE,
            fontSize: 'max(0.78rem, 0.23em)',
            lineHeight: 1.38,
            marginTop: '0.9em',
            fontStyle: 'normal',
            fontWeight: 500,
          }}
        >
          {claim.ask}
        </p>
      </div>
    </div>
  );
}

/**
 * Un logotipo del ciclo. `spacer` lo deja invisible pero ocupando sitio: es lo
 * que da alto a la caja del barrido, ya que los otros van absolutos.
 */
function BrandImage({
  logo,
  priority,
  spacer,
}: {
  logo: (typeof BRAND_LOGOS)[number];
  priority?: boolean;
  spacer?: boolean;
}) {
  return (
    <Image
      src={logo.src}
      alt=""
      width={logo.width}
      height={logo.height}
      priority={priority}
      aria-hidden="true"
      sizes="(max-width: 640px) 42vw, 26rem"
      className="h-auto w-full"
      style={spacer ? { visibility: 'hidden' } : undefined}
    />
  );
}
