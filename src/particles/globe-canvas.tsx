'use client';

import { useEffect, useRef, useState } from 'react';
import {
  GLOBE_STRIDE,
  INITIAL_LONGITUDE,
  PALETTE,
  LIMB_FALLOFF,
  QUALITY_PRESETS,
  buildGlobe,
  qualityForRadius,
  type GlobeField,
  type Quality,
} from './globe-field';
import { getFocus, subscribeFocus, type FocusTarget } from './globe-focus';
import { CAMERA_Z, createDotRenderer, type DotRenderer } from './globe-gl';
import { buildTravellers, travellerPoints, type Traveller } from './travellers';
import { useReducedMotion } from './use-reduced-motion';

const DEG = Math.PI / 180;
/**
 * Cuanto ocupa el globo respecto al lado menor del viewport.
 *
 * Medido en la referencia: silueta de 846 px de ancho sobre un lienzo de
 * 941 px de alto, o sea radio 423 y 423/941 = 0,4495.
 */
const GLOBE_FILL = 0.4495;

/**
 * El fondo, tambien medido: la referencia da 254 plano en las cuatro esquinas.
 * Casi blanco pero no blanco — el par de puntos de diferencia es lo que evita
 * que la pagina se lea como un folio y deja sitio a que el globo tenga cuerpo.
 */
const PAGE = '#FEFEFE';

/**
 * Gris de la viajera. Un punto por debajo del nucleo de la trama (166) y nada
 * mas: tiene que poder seguirse entre los demas puntos sin convertirse en una
 * mota negra sobre una pagina casi blanca. Con tinta plena eran manchas que se
 * llevaban la vista y ensuciaban la pieza.
 */
/**
 * Paleta de luz de las viajeras, extraida de elise-web (corePalette):
 * degradado de azul casi blanco a azul profundo segun la profundidad.
 */
function travellerColor(t: number): [number, number, number] {
  if (t < 0.15) return [240, 250, 255];
  if (t < 0.4) return [180, 224, 255];
  if (t < 0.7) return [120, 200, 255];
  if (t < 0.9) return [60, 130, 220];
  return [30, 95, 217];
}

/**
 * Factor que lleva la esfera unidad a `radius` pixeles en pantalla.
 *
 * La silueta de una esfera NO es su ecuador: es el circulo tangente desde la
 * camara, en z = 1/D y de radio 3D sqrt(1 - 1/D^2). Proyectado en
 * perspectiva cae en 1/sqrt(D^2 - 1), asi que ese es el factor que hay que
 * compensar. Usar (D - 1) —el punto mas cercano— dejaria el globo al 71% del
 * radio pedido y lo descuadraria del disco de fondo.
 */
/** Silueta de la esfera vista desde distancia D. */
function silhouette(d: number): number {
  return Math.sqrt(d * d - 1);
}

/**
 * Distancia final del zoom: 1.08 da una silueta de ~0.4, o sea el globo
 * mide ~2.5x el lado menor de la pantalla. Italia (unos 15° de ancho)
 * llena sobradamente el lienzo sin deformar las particulas: el shader
 * ya compensa la perspectiva con persp = (cameraZ-1)/denom.
 */
const ZOOM_TARGET_Z = 1.10;
/** Distancia inicial: el encuadre clasico del mundo entero. */
const ZOOM_START_Z = CAMERA_Z;
/** Tau del zoom absorbente (segundos). Lento para que se sienta el viaje. */
const ZOOM_TAU = 1.3;
/**
 * Tau de la explosion de particulas al llegar a Italia: las particulas
 * se dispersan desde la superficie hacia fuera de la pantalla.
 */
const BURST_TAU = 0.8;
/** Momento en el que empieza la explosion (progreso del zoom 0..1). */
const BURST_AT = 0.96;

/** Inclinacion fija del eje. Sin puntero, la camara ya no cabecea. */
const TILT_X = -0.14;

/**
 * Constante de tiempo del giro hasta una sede, en segundos. Con acercamiento
 * exponencial el 95% del recorrido se cubre en 3 tau: algo mas de dos segundos,
 * que arrancan decididos y llegan posandose.
 */
const FOCUS_TAU = 0.75;

/**
 * Cuanto tarda el mundo en acabar de girar hasta una sede, en milisegundos,
 * para quien tenga que encadenar algo detras.
 *
 * Se exporta —en vez de que cada cual ponga su propio numero— porque un valor
 * copiado a ojo se desincroniza en cuanto se toque FOCUS_TAU, y lo que se
 * encadena a un giro es justo lo que peor lleva llegar antes de tiempo: el
 * usuario veria arrancar el movimiento y cortarse a media zancada.
 *
 * A 3 tau el acercamiento exponencial ha cubierto el 95% del recorrido; el
 * poco mas que se le da es para que se vea posarse, no llegando.
 */
export const FLIGHT_MS = Math.round(FOCUS_TAU * 3.2 * 1000);

/**
 * Acercamiento exponencial a `goal`, independiente de la tasa de refresco.
 *
 * Se usa esto y no una interpolacion por fotogramas porque el mismo giro debe
 * durar lo mismo a 60 Hz que a 120. Y no hace falta guardar ni el punto de
 * partida ni el reloj de la animacion: el estado es el propio valor, asi que
 * cambiar de sede a mitad de giro no corta nada — la camara sencillamente
 * cambia de destino sin dar el tiron.
 */
function approach(value: number, goal: number, dt: number, tau: number): number {
  return value + (goal - value) * (1 - Math.exp(-dt / tau));
}

/** Angulo equivalente dentro de (-PI, PI]: el camino corto para girar. */
function wrapPi(angle: number): number {
  const t = (angle + Math.PI) % (Math.PI * 2);
  return (t < 0 ? t + Math.PI * 2 : t) - Math.PI;
}

/**
 * Orientacion que deja unas coordenadas mirando de frente a la camara.
 *
 * Con el convenio de `buildGlobe` —x = cos(lat)·sin(lon), y = -sin(lat),
 * z = cos(lat)·cos(lon)— y el orden de giros del shader (primero Y, luego X),
 * imponer que el punto caiga en (0, 0, 1) sale redondo: `rotY = lon` y
 * `rotX = -lat`, sin trigonometria inversa de por medio. Lo confirma el
 * encuadre de reposo, que centra la longitud INITIAL_LONGITUDE.
 *
 * Y al proyectarse, ese punto cae exactamente en el centro del lienzo: por eso
 * el pais elegido queda siempre encuadrado, sin desplazar la camara.
 */
function aimAt(target: FocusTarget): { rotY: number; rotX: number } {
  return { rotY: target.lon * DEG, rotX: -target.lat * DEG };
}

/**
 * Techo de densidad de pixeles.
 *
 * Estaba en 2, y en un movil de densidad 3 eso era media causa del problema:
 * el lienzo se dibujaba a 2 y el navegador lo ESCALABA a 3. Una trama de
 * puntos de dos o tres pixeles reescalada a 1,5x no se suaviza, se cuartea —
 * es lo que convertia los puntos en cuadrados escalonados.
 *
 * A 3 el lienzo de un movil ronda los 3,2 millones de pixeles, menos de la
 * cuarta parte de lo que ya mueve sin despeinarse un monitor grande a
 * densidad 2. El coste no es el problema; el escalado si lo era.
 */
const DPR_CAP = 3;

/**
 * La calidad que pide ESTA pantalla, medida en el momento.
 *
 * Se mide sobre `innerWidth/innerHeight` y no sobre el lienzo porque hace falta
 * antes de construir el campo, y el lienzo todavia no existe. Da lo mismo: el
 * lienzo ocupa el viewport entero.
 */
function measuredQuality(): Quality {
  // Siempre 'extreme': densidad extrema (gridStep 0.25°). Al hacer zoom a
  // Italia necesitamos la trama mas fina posible para que el mundo se lea
  // nitido y denso, sin deformarse al acercarse.
  return 'extreme';
}

export interface GlobeCanvasProps {
  /** Fuerza una calidad. Sin ella, se elige segun el tamano de la pantalla. */
  quality?: Quality;
  /** Numero de logos del ciclo; solo se usa para repartir la vuelta. */
  logoCount?: number;
  /** Segundos que tarda el mundo en dar una vuelta completa cuando gira libre. */
  revolutionSeconds?: number;
  /** Segundos que permanece cada logotipo en pantalla. */
  logoSeconds?: number;
  /** Se invoca SOLO cuando el indice cambia, no en cada frame. */
  onLogoIndexChange?: (index: number) => void;
  /**
   * Aquieta el mundo. Con esto puesto el giro baja a una fraccion de su ritmo
   * y las viajeras se apagan casi del todo.
   */
  calm?: boolean;
  /** Se invoca una vez cuando el zoom absorbente y la explosion terminan. */
  onZoomDone?: () => void;
  /** Salta la animación: va directo al estado final (logo visible, globo en Italia). */
  skipAnimation?: boolean;
  /** Sin zoom absorbente: el globo solo gira libre, sin acercarse. Para usarlo de background. */
  noZoom?: boolean;
}

interface Scene {
  field: GlobeField;
  /** Orientacion actual del mundo, en radianes. */
  rotY: number;
  rotX: number;
  time: number;
  width: number;
  height: number;
  dpr: number;
  /** Paso de la rejilla lat/lon en RADIANES: de aqui sale el tamano del punto. */
  gridStepRad: number;
  dotFill: number;
  logoIndex: number;
  /** Las particulas que saltan de un pais a otro: el unico movimiento propio. */
  travellers: Traveller[];
  /** Sede a la que mira el mundo. `null` = giro libre. */
  focus: FocusTarget | null;
  /** Cuanto se ha aquietado el mundo, 0..1. Se interpola, no salta. */
  calm: number;
  /** Distancia actual de la camara, en radios. */
  cameraZ: number;
  /** Progreso del zoom 0..1 (para saber cuando explotar). */
  zoomT: number;
  /** Progreso de la explosion de particulas 0..1. */
  burst: number;
}

/**
 * Mundo de particulas en trama Ben-Day. No reacciona al puntero.
 *
 * Gira solo, siempre al mismo ritmo. Ademas respira: cada cierto tiempo la
 * esfera se hincha y se vuelve a cerrar, sin dejar nunca de leerse como globo,
 * y una minoria de particulas se suelta y vaga por el espacio de alrededor
 * antes de volver.
 *
 * Se pinta en tres capas apiladas, cada una con la tecnica que le conviene:
 *   1. fondo 2D — la sombra que insinua el volumen de la esfera;
 *   2. puntos WebGL — la tierra firme, ~18.000 particulas en un draw call;
 *   3. frente 2D — el filo de luz que sella el limbo por encima de los puntos.
 */
/** A que fraccion de su ritmo se queda el giro cuando el mundo se aquieta. */
const CALM_SPIN = 0.15;
/** Cuanta opacidad conservan las viajeras al aquietarse. */
const CALM_TRAVELLERS = 0.22;
/** Constante de tiempo del aquietarse y del volver, en segundos. */
const CALM_TAU = 0.9;

export function GlobeCanvas({
  quality,
  logoCount = 3,
  revolutionSeconds = 36,
  logoSeconds = 12,
  onLogoIndexChange,
  calm = false,
  onZoomDone,
  skipAnimation = false,
  noZoom = false,
}: GlobeCanvasProps) {
  const backRef = useRef<HTMLCanvasElement | null>(null);
  const dotsRef = useRef<HTMLCanvasElement | null>(null);
  const frontRef = useRef<HTMLCanvasElement | null>(null);
  const sceneRef = useRef<Scene | null>(null);
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(0);

  // El callback vive en una ref para que cambiar de identidad no reinicie la
  // escena entera (perderia el giro acumulado y reconstruiria el campo).
  const onChangeRef = useRef(onLogoIndexChange);
  onChangeRef.current = onLogoIndexChange;

  // Igual que el callback: en una ref para que cambiarlo no reinicie la escena.
  // El bucle lo lee en cada fotograma.
  const calmRef = useRef(calm);
  calmRef.current = calm;

  const onZoomDoneRef = useRef(onZoomDone);
  onZoomDoneRef.current = onZoomDone;

  const noZoomRef = useRef(noZoom);
  noZoomRef.current = noZoom;

  // La calidad se decide MIDIENDO la pantalla, no se fija de antemano. Y se
  // vuelve a decidir al redimensionar: girar el movil cambia el lado menor del
  // viewport y con el el radio del globo, o sea el tamano del punto.
  //
  // Arranca en `null` y no con un valor supuesto porque medir necesita `window`
  // y esto tambien se renderiza en el servidor. El campo se construye en cuanto
  // hay medida, un fotograma despues; construirlo dos veces —una a ciegas y
  // otra bien— costaria el doble sin ganar nada.
  const [resolved, setResolved] = useState<Quality | null>(null);

  useEffect(() => {
    const pick = () => setResolved(quality ?? measuredQuality());
    pick();
    window.addEventListener('resize', pick);
    return () => window.removeEventListener('resize', pick);
  }, [quality]);

  useEffect(() => {
    if (!resolved) return;
    const preset = QUALITY_PRESETS[resolved];
    sceneRef.current = {
      field: buildGlobe(preset.gridStep),
      rotY: INITIAL_LONGITUDE * DEG,
      rotX: TILT_X,
      time: 0,
      width: 0,
      height: 0,
      dpr: 1,
      gridStepRad: preset.gridStep * DEG,
      dotFill: preset.dotFill,
      logoIndex: 0,
      travellers: buildTravellers(),
      // La escena se reconstruye al cambiar de calidad; si para entonces ya
      // habia una sede elegida, hay que recogerla o el mundo volveria solo.
      focus: getFocus(),
      calm: 0,
      cameraZ: skipAnimation ? ZOOM_TARGET_Z : ZOOM_START_Z,
      zoomT: skipAnimation ? 1 : 0,
      burst: skipAnimation ? 1 : 0,
    };
    if (skipAnimation) {
      // Saltar directo al logo tras montar
      setTimeout(() => onZoomDoneRef.current?.(), 100);
    }
    setReady((n) => n + 1);
    // Solo cuando la calidad CAMBIA de escalon: redimensionar dentro del mismo
    // escalon no reconstruye el campo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolved, skipAnimation]);

  useEffect(() => {
    const back = backRef.current;
    const dots = dotsRef.current;
    const front = frontRef.current;
    const s = sceneRef.current;
    if (!back || !dots || !front || !s || ready === 0) return;

    const backCtx = back.getContext('2d', { alpha: false });
    const frontCtx = front.getContext('2d');
    if (!backCtx || !frontCtx) return;

    // Si el navegador no da WebGL, los puntos caen al lienzo 2D del frente
    // con una fraccion del campo: peor trama, pero la pagina no se queda sin
    // continentes.
    const renderer: DotRenderer | null = createDotRenderer(dots, s.field);

    const resize = () => {
      const rect = back.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));

      for (const [canvas, ctx] of [
        [back, backCtx],
        [front, frontCtx],
      ] as const) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      renderer?.resize(w, h, dpr);

      s.width = w;
      s.height = h;
      s.dpr = dpr;

      // Fijar el tamano de un lienzo lo BORRA, y con movimiento reducido no hay
      // bucle que lo vuelva a pintar: sin esto, girar el movil o redimensionar
      // la ventana deja el mundo en negro para siempre. Con movimiento, el
      // proximo fotograma llega solo.
      if (reduced) render(backCtx, frontCtx, renderer, s);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(back);
    window.addEventListener('resize', resize);

    let raf = 0;

    // Sin movimiento no hay giro: el mundo aparece ya puesto sobre la sede.
    // Quien pide no animarse quiere ver el resultado, no que se le ahorre.
    const snapToFocus = () => {
      if (s.focus) {
        const aim = aimAt(s.focus);
        // El giro se acumula sin normalizar, asi que no se puede asignar la
        // longitud a pelo: hay que sumarle el camino corto desde donde esta.
        s.rotY += wrapPi(aim.rotY - s.rotY);
        s.rotX = aim.rotX;
      } else {
        s.rotX = TILT_X;
      }
      s.cameraZ = ZOOM_TARGET_Z;
      s.zoomT = 1;
      s.burst = 1;
    };

    // La sede elegida se lee dentro del bucle, asi que con movimiento basta
    // con dejarla apuntada en la escena; sin el hay que repintar a mano el
    // unico fotograma que existe.
    const unsubscribe = subscribeFocus(() => {
      s.focus = getFocus();
      if (!reduced) return;
      snapToFocus();
      render(backCtx, frontCtx, renderer, s);
    });

    if (reduced) {
      // Un unico fotograma fijo: sin giro y sin bucle.
      snapToFocus();
      render(backCtx, frontCtx, renderer, s);
    } else {
      const spinRate = (Math.PI * 2) / revolutionSeconds;
      const count = Math.max(1, logoCount);
      const perLogo = Math.max(1, logoSeconds);
      let last = performance.now();

      const frame = (now: number) => {
        // dt NUNCA negativo. El primer `now` que entrega requestAnimationFrame
        // es el instante en que arranco el fotograma, y puede ser ANTERIOR al
        // performance.now() capturado al montar: eso daba un dt negativo, el
        // giro se iba un instante por debajo de cero y el indice del logo
        // salia -1.
        const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
        last = now;
        s.time += dt;

        // ── El mundo: o gira libre, o se orienta hacia una sede ────────
        if (s.focus) {
          const aim = aimAt(s.focus);
          s.rotY = approach(s.rotY, s.rotY + wrapPi(aim.rotY - s.rotY), dt, FOCUS_TAU);
          s.rotX = approach(s.rotX, aim.rotX, dt, FOCUS_TAU);
        } else {
          s.rotX = approach(s.rotX, TILT_X, dt, FOCUS_TAU);
          s.calm = approach(s.calm, calmRef.current ? 1 : 0, dt, CALM_TAU);
          s.rotY += dt * spinRate * (1 - (1 - CALM_SPIN) * s.calm);
        }

        // ── Zoom absorbente (desactivado si es background) ────────────
        if (noZoomRef.current) {
          // Solo gira libre, sin acercarse
        } else {
        // ── Zoom absorbente hacia Italia en ALTA CALIDAD ──────────────
        // La camara se acerca de 3.05 a 1.08. Las particulas NO se deforman:
        // el shader compensa la perspectiva con persp=(cameraZ-1)/denom, asi
        // que los puntos siguen siendo circulos perfectos a cualquier distancia.
        const prevZoomT = s.zoomT;
        s.cameraZ = approach(s.cameraZ, ZOOM_TARGET_Z, dt, ZOOM_TAU);
        // Progreso del zoom 0..1 (lineal en logaritmo de distancia)
        s.zoomT = Math.min(1, (Math.log(ZOOM_START_Z / s.cameraZ)) / Math.log(ZOOM_START_Z / ZOOM_TARGET_Z));

        // ── Explosion de particulas al llegar a Italia ─────────────────
        // Cuando el zoom llega al 96%, las particulas "estallan": se
        // dispersan desde la superficie hacia fuera de la pantalla.
        if (s.zoomT >= BURST_AT && prevZoomT < 1) {
          s.burst = approach(s.burst, 1, dt, BURST_TAU);
          if (s.burst > 0.99 && prevZoomT < 0.999) {
            onZoomDoneRef.current?.();
          }
        }
        }

        render(backCtx, frontCtx, renderer, s);

        // El relevo del logotipo va por TIEMPO, no por vueltas del mundo:
        // cuando el globo se detiene a ensenar un pais deja de acumular giro,
        // y colgado de el el ciclo se quedaria congelado para siempre.
        // El doble modulo no sobra: en JavaScript `-1 % 3` es -1, no 2.
        const index = ((Math.floor(s.time / perLogo) % count) + count) % count;
        if (index !== s.logoIndex) {
          s.logoIndex = index;
          onChangeRef.current?.(index);
        }

        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      unsubscribe();
      ro.disconnect();
      window.removeEventListener('resize', resize);
      renderer?.dispose();
    };
  }, [ready, reduced, revolutionSeconds, logoCount, logoSeconds]);

  const layer = 'absolute inset-0 h-full w-full';
  return (
    <>
      <canvas ref={backRef} aria-hidden="true" className={layer} style={{ pointerEvents: 'none' }} />
      <canvas ref={dotsRef} aria-hidden="true" className={layer} style={{ pointerEvents: 'none' }} />
      <canvas
        ref={frontRef}
        aria-hidden="true"
        className={layer}
        style={{ pointerEvents: 'none' }}
      />
    </>
  );
}

function render(
  backCtx: CanvasRenderingContext2D,
  frontCtx: CanvasRenderingContext2D,
  renderer: DotRenderer | null,
  s: Scene,
) {
  const { width: w, height: h } = s;
  if (w === 0 || h === 0 || s.field.count === 0) return;

  const cx = w * 0.5;
  const cy = h * 0.5;

  const radius = Math.min(w, h) * GLOBE_FILL;
  // Escala dinamica: la silueta depende de la distancia de camara actual.
  // Al acercarse, la silueta se encoge y el globo crece hasta llenar pantalla.
  const sil = silhouette(s.cameraZ);
  const scale = radius * sil;

  const cosY = Math.cos(s.rotY);
  const sinY = Math.sin(s.rotY);
  const cosX = Math.cos(s.rotX);
  const sinX = Math.sin(s.rotX);

  // Diametro base del punto: proporcional al paso de la rejilla y al radio.
  // El shader ya compensa la perspectiva con persp=(cameraZ-1)/denom, asi que
  // los puntos mantienen su forma circular a cualquier distancia de camara.
  const dotScale = s.gridStepRad * radius * s.dotFill;

  // ── Capa 1: fondo ──────────────────────────────────────────────────────
  backCtx.fillStyle = PAGE;
  backCtx.fillRect(0, 0, w, h);

  // Cuerpo del globo = el oceano. Practicamente NO se dibuja.
  //
  // Medido en la referencia: el oceano vale 254 en el centro —exactamente el
  // fondo, cero diferencia— y solo cae a 252,7 hacia el borde izquierdo y a 253
  // abajo a la derecha. Un punto y pico sobre 254 en el ultimo tercio del
  // radio, y nada mas.
  //
  // Parece demasiado poco y es justo lo que hay que respetar: con cualquier
  // gris de mas el globo deja de insinuarse y pasa a ser un disco pintado, que
  // es lo que ensucia la pieza. Ese punto y pico basta para que el ojo cierre
  // el circulo. El centro del degradado va desplazado arriba a la derecha para
  // que la sombra caiga abajo a la izquierda, como en la referencia.
  const body = backCtx.createRadialGradient(
    cx + radius * 0.22,
    cy - radius * 0.26,
    radius * 0.05,
    cx,
    cy,
    radius * 1.02,
  );
  body.addColorStop(0, 'rgba(254,254,254,1)');
  body.addColorStop(0.62, 'rgba(254,254,254,1)');
  body.addColorStop(0.84, 'rgba(253,253,253,1)');
  body.addColorStop(0.96, 'rgba(252,252,252,1)');
  body.addColorStop(1, 'rgba(252,252,252,0)');
  backCtx.fillStyle = body;
  backCtx.beginPath();
  backCtx.arc(cx, cy, radius * 1.02, 0, Math.PI * 2);
  backCtx.fill();

  // ── Capa 2: tierra firme ───────────────────────────────────────────────
  frontCtx.clearRect(0, 0, w, h);
  if (renderer) {
    renderer.draw({
      centerX: cx,
      centerY: cy,
      width: w,
      height: h,
      scale,
      dotScale,
      dpr: s.dpr,
      cosY,
      sinY,
      cosX,
      sinX,
      cameraZ: s.cameraZ,
      burst: s.burst,
    });
  } else {
    drawDotsFallback(frontCtx, s, cx, cy, scale, dotScale, cosY, sinY, cosX, sinX);
  }

  // ── Capa 3: las viajeras ───────────────────────────────────────────────
  //
  // Van DESPUES de la trama y en el lienzo de delante, que es lo que las deja
  // por encima del globo. Aqui hubo ademas un filo de luz blanco alrededor del
  // limbo: sobre una pagina de 254 no pintaba nada, y la referencia no lo
  // tiene, asi que fuera.
  drawTravellers(frontCtx, s, cx, cy, scale, dotScale, cosY, sinY, cosX, sinX);
}

/**
 * Pinta las viajeras y sus estelas.
 *
 * Solo las de la cara VISTA: una particula que sigue su arco por detras del
 * globo no debe verse: colandose por los huecos de la trama se leeria como
 * suciedad flotando, no como un viaje.
 */
function drawTravellers(
  ctx: CanvasRenderingContext2D,
  s: Scene,
  cx: number,
  cy: number,
  scale: number,
  dotScale: number,
  cosY: number,
  sinY: number,
  cosX: number,
  sinX: number,
) {
  // Efecto de luz estilo elise-web: cada viajera lleva un halo radial
  // (gradiente de azul a transparente) con composite 'lighter', y encima
  // el nucleo solido. Asi parecen energia recorriendo el globo.
  ctx.globalCompositeOperation = 'lighter';

  for (const p of travellerPoints(s.travellers, s.time)) {
    const x1 = p.x * cosY - p.z * sinY;
    const z1 = p.x * sinY + p.z * cosY;
    const y1 = p.y * cosX - z1 * sinX;
    const z2 = p.y * sinX + z1 * cosX;
    if (z2 <= 0.02) continue;

    const denom = s.cameraZ - z2;
    const px = cx + (x1 * scale) / denom;
    const py = cy + (y1 * scale) / denom;
    const size = dotScale * p.size * 0.9 * ((s.cameraZ - 1) / denom);

    // Al aquietarse el mundo, las viajeras se retiran casi del todo.
    const vida = 0.9 * (1 - (1 - CALM_TRAVELLERS) * s.calm);
    const alpha = p.alpha * vida;

    // Color segun profundidad (palette elise-web): las del frente brillan
    // casi blanco, las de atras azul profundo.
    const depthT = Math.max(0, Math.min(1, (z2 + 1) / 2));
    const [r, g, b] = travellerColor(depthT);

    // Halo radial: el efecto glow. Fino y tenue para no robar atencion.
    const haloR = size * 3.5;
    const halo = ctx.createRadialGradient(px, py, 0, px, py, haloR);
    halo.addColorStop(0, `rgba(${r},${g},${b},${(alpha * 0.45).toFixed(3)})`);
    halo.addColorStop(0.4, `rgba(${r},${g},${b},${(alpha * 0.14).toFixed(3)})`);
    halo.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(px, py, haloR, 0, Math.PI * 2);
    ctx.fill();

    // Nucleo solido fino encima del halo.
    ctx.fillStyle = `rgba(${r},${g},${b},${Math.min(1, alpha * 0.65).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, size * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalCompositeOperation = 'source-over';
}

/**
 * Respaldo sin WebGL. Dibuja una fraccion del campo con `fillRect`: el
 * navegador que llega aqui no podria con el campo entero.
 */
function drawDotsFallback(
  ctx: CanvasRenderingContext2D,
  s: Scene,
  cx: number,
  cy: number,
  scale: number,
  dotScale: number,
  cosY: number,
  sinY: number,
  cosX: number,
  sinX: number,
) {
  const { data, count } = s.field;
  // Se recorre el campo salteado hasta dejarlo en ~22.000 puntos.
  const step = Math.max(1, Math.ceil(count / 22000));
  const sizeBoost = Math.sqrt(step);

  ctx.globalAlpha = 1;

  // Un gris por peldano en vez de uno por particula: asignar `fillStyle` es
  // barato, pero construir veintidos mil cadenas rgb() por fotograma no.
  let last = -1;

  for (let i = 0; i < count; i += step) {
    const o = i * GLOBE_STRIDE;
    const ox = data[o]!;
    const oy = data[o + 1]!;
    const oz = data[o + 2]!;

    const z1 = ox * sinY + oz * cosY;
    const x1 = ox * cosY - oz * sinY;
    const y1 = oy * cosX - z1 * sinX;
    const z2 = oy * sinX + z1 * cosX;
    // La esfera es unitaria y el giro conserva la norma: z2 es a la vez la cara
    // vista y el sombreado, igual que en el shader.
    if (z2 <= 0) continue;

    const denom = s.cameraZ - z2;
    const px = cx + (x1 * scale) / denom;
    const py = cy + (y1 * scale) / denom;

    // Misma rampa que el shader: el punto se aclara hasta ser la pagina segun
    // se acerca al limbo, y engorda con la tinta.
    const t = Math.min(1, LIMB_FALLOFF * (1 - z2));
    const bucket = Math.min(FALLBACK_RAMP.length - 1, (t * FALLBACK_RAMP.length) | 0);
    if (bucket !== last) {
      ctx.fillStyle = FALLBACK_RAMP[bucket]!;
      last = bucket;
    }

    const size =
      dotScale * data[o + 3]! * (0.74 + 0.42 * (1 - t)) * sizeBoost * ((s.cameraZ - 1) / denom);
    ctx.fillRect(px - size * 0.5, py - size * 0.5, size, size);
  }
}

/**
 * La rampa del respaldo, en ocho peldanos, calculada una sola vez. Interpola
 * los MISMOS extremos que el shader para que un navegador sin WebGL no acabe
 * con un globo de otro tono.
 */
const FALLBACK_RAMP: readonly string[] = Array.from({ length: 8 }, (_, i) => {
  const t = i / 7;
  const ch = (k: 0 | 1 | 2) =>
    Math.round(PALETTE.landNear[k] + (PALETTE.landFar[k] - PALETTE.landNear[k]) * t);
  return `rgb(${ch(0)},${ch(1)},${ch(2)})`;
});
