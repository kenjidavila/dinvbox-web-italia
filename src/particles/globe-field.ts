// Generador del campo de particulas del mundo. Matematica pura, sin DOM:
// las mismas semillas producen siempre la misma escena, asi que el render
// del servidor y el del cliente no divergen.
//
// Mismo esqueleto que el motor de particulas de elise-web (mulberry32 +
// presets de calidad + proyeccion en perspectiva), pero el campo aqui no es
// un esferoide caotico: las particulas se posan sobre la TIERRA FIRME de una
// rejilla lat/lon, que es lo que dibuja los continentes.

import { isLand } from './land-mask';

const DEG = Math.PI / 180;

/**
 * Los grises del punto, MEDIDOS sobre `assets/mundo-particulas-referencia.png`.
 *
 * No estan elegidos: salen de muestrear la referencia por anillos y ajustar la
 * recta. El nucleo del punto vale gris 172 hacia la mitad del disco y 230 cerca
 * del limbo, sobre un fondo de 254. De ahi los dos extremos de abajo.
 *
 * `landFar` es EXACTAMENTE el fondo de la pagina, y eso es deliberado: en la
 * referencia el punto no se apaga bajando la opacidad, se aclara hasta ser la
 * pagina. Asi el limbo se deshace sin dejar un halo de puntos semitransparentes
 * y la silueta termina en nada, que es de donde sale la sensacion de pulcritud.
 *
 * Es la UNICA fuente de los grises de tierra: el shader los recibe como
 * uniformes desde aqui y el respaldo 2D los lee tambien, para que no puedan
 * divergir.
 */
export const PALETTE = {
  /** Nucleo del punto mirando de frente a camara. */
  landNear: [166, 166, 166] as const,
  /** El punto ya disuelto en la pagina, en el limbo. */
  landFar: [254, 254, 254] as const,
  /** Cara oculta: un susurro, casi el fondo. */
  landBack: [247, 247, 247] as const,
} as const;

/**
 * Pendiente de la rampa: cuanto se aclara el punto por unidad de `nz`.
 *
 * Ajustada a la referencia — gris 172 con nz 0,96 y gris 230 con nz 0,60, y despues afinada
 * contra el render: 1,83 dejaba el limbo diez y veinte niveles mas oscuro de la
 * cuenta. Al
 * llegar al filo del disco el valor se pasa de 254 y satura, que es justo por
 * lo que ahi ya no queda punto que ver.
 */
export const LIMB_FALLOFF = 2.05;

export type Color3 = readonly [number, number, number];

// El paso y el diametro salen de RECORTAR el mismo trozo de continente de la
// referencia y del render y ponerlos uno al lado del otro a cinco aumentos.
//
// Ampliada, la referencia es inequivoca: puntos redondos y SUELTOS, separados
// ~6,9 px con un diametro de ~3,4 px sobre un globo de 423 px de radio. O sea
// que el punto ocupa la MITAD del paso y la otra mitad es papel. De ahi salen
// las dos cifras: paso 0,0116 radianes = 0,68 grados, y un sprite de 0,68 del
// paso (lo que se ve solido es un 80% del sprite, y el medio tono se lo come
// otro poco).
//
// Se llego aqui despues de perseguir dos medidas que mentian. Contar particulas
// sueltas las subestima —al tocarse se funden en grumos—; y medir el "ciclo de
// trabajo" con un desenfoque daba un 72% que no existe: el real es ~19%. Las
// dos llevaban a apretar la trama hasta que las filas se empastaban en rayas
// horizontales, porque en una rejilla lat/lon las columnas se juntan segun sube
// la latitud y un punto dimensionado al paso VERTICAL invade a su vecino
// lateral mucho antes de tocar al de arriba.
export const QUALITY_PRESETS = {
  tiny: { gridStep: 1.3, dotFill: 0.95 },
  low: { gridStep: 0.94, dotFill: 0.95 },
  medium: { gridStep: 0.76, dotFill: 0.95 },
  high: { gridStep: 0.61, dotFill: 0.95 },
  ultra: { gridStep: 0.5, dotFill: 0.95 },
  /** Máxima densidad: 0.35° entre partículas. ~2x más puntos que ultra. */
  maximum: { gridStep: 0.35, dotFill: 0.95 },
  /** Densidad extrema: 0.25° entre partículas. ~4x más puntos que ultra. */
  extreme: { gridStep: 0.25, dotFill: 0.95 },
} as const;

/**
 * Cuantos pixeles de PANTALLA separan a dos particulas vecinas en el centro
 * del disco, por radian de rejilla y por pixel de radio.
 *
 * Sale de la propia proyeccion: la escala es radio*sqrt(D^2-1) y el
 * denominador en el centro es D-1, asi que el factor es sqrt(D^2-1)/(D-1).
 */
const PX_POR_RADIAN = Math.sqrt(3.05 * 3.05 - 1) / (3.05 - 1);

/**
 * Que fraccion del paso ocupa el punto. Medido sobre el render, no supuesto:
 * con `dotFill` 0.95 y el canto del sprite, el punto visible sale a la mitad
 * del paso — que es justo lo que hace la referencia.
 */
const PUNTO_SOBRE_PASO = 0.5;

/**
 * Diametro minimo del punto en pixeles de pantalla.
 *
 * Lo fija la propia referencia: ahi el punto mide 3,57 px sobre un globo de
 * 423 px de radio, y se ve impecable. Por debajo de unos 3 px empieza a
 * romperse, y no por falta de finura sino por ARITMETICA: `gl_PointSize` se
 * redondea a entero, y el tamano de cada punto varia un +-25% por el medio
 * tono. Con 3 px de base los tamanos caen en varios enteros y la trama
 * respira; con 2,7 caen en dos, los puntos alternan entre 2 y 3 pixeles y esa
 * alternancia se lee como un ondulado. A ese tamano, ademas, el circulo del
 * shader ya no cabe en los pixeles disponibles y el punto sale cuadrado.
 */
const PUNTO_MINIMO_PX = 3.0;

/**
 * La escalera automatica NO sube de `high`.
 *
 * `high` es la densidad medida en la referencia, asi que subir por encima no
 * seria mas fiel sino menos: en un monitor grande `ultra` daria una trama mas
 * fina que el original. La calidad se BAJA cuando la pantalla no da para mas,
 * nunca se sube. `ultra` sigue disponible pidiendola a mano.
 */
const ESCALERA: Quality[] = ['high', 'medium', 'low', 'tiny'];

export function qualityForRadius(radiusDevicePx: number): Quality {
  for (const q of ESCALERA) {
    const paso = QUALITY_PRESETS[q].gridStep * DEG * radiusDevicePx * PX_POR_RADIAN;
    if (paso * PUNTO_SOBRE_PASO >= PUNTO_MINIMO_PX) return q;
  }
  return 'tiny';
}

export type Quality = keyof typeof QUALITY_PRESETS;

/**
 * Longitud que mira a camara en reposo, o sea el primer fotograma que ve
 * cualquiera que abra la pagina.
 *
 * -18 es el encuadre de `mundo-particulas-referencia.png`: Sudamerica a la
 * izquierda del centro y Africa justo a la derecha, con Europa asomando arriba.
 * Con el -35 anterior el centro del disco caia en mitad del Atlantico y el
 * mundo se abria enseñando un vacio.
 */
export const INITIAL_LONGITUDE = 12.5;

/** Numero de floats por particula dentro del buffer entrelazado. */
export const GLOBE_STRIDE = 6;

/**
 * Campo de tierra firme listo para subir a la GPU.
 *
 * Va en un unico Float32Array entrelazado y NO como array de objetos: a la
 * densidad de la referencia son mas de 200.000 particulas, y 200.000 objetos
 * JS costarian decenas de MB y una pausa de recoleccion en cada carga.
 *
 * Disposicion por particula (`GLOBE_STRIDE` floats):
 *   0,1,2  posicion en la esfera unidad — `y` positivo va hacia ABAJO
 *   3      multiplicador de tamano
 *   4      0..1, variacion de gris para que la trama no quede plana
 *   5      semilla 0..1: de ella salen la fase y la frecuencia del temblor,
 *          para que cada particula lata a su aire y no todas a la vez
 */
export interface GlobeField {
  data: Float32Array;
  count: number;
}

/** PRNG determinista — mismo generador que usa el motor de elise-web. */
export function mulberry32(seed: number): () => number {
  let s = seed;
  return function () {
    let t = (s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Cuantos meridianos se saltan a cada latitud. Sin esto, una rejilla lat/lon
 * regular amontona las particulas en los polos, donde los meridianos convergen.
 *
 * El diezmado es SUAVE y por escalones, no por la ley exacta 1/cos(lat). Se
 * probo la ley exacta —que reparte los puntos de forma perfectamente uniforme—
 * y sale peor por dos motivos, los dos comprobados contra la referencia:
 *
 *   · el salto entero cambia de valor de golpe a ciertas latitudes, y cada
 *     cambio dibuja una BANDA horizontal de otra densidad cruzando el globo;
 *   · la referencia SI aprieta la trama hacia el polo. Esa convergencia es
 *     parte de como se lee la pieza, no un defecto que corregir.
 *
 * Con tres escalones la trama mantiene su densidad hasta Groenlandia y solo se
 * cierra muy cerca del polo, que es lo que hace la referencia.
 */
function meridianStride(cosLat: number): number {
  if (cosLat > 0.34) return 1; // hasta ~70 grados
  if (cosLat > 0.17) return 2; // hasta ~80
  return 3;
}

/**
 * Siembra la tierra firme. Recorre una rejilla lat/lon, descarta el mar y
 * proyecta lo que queda sobre la esfera unidad.
 */
export function buildGlobe(gridStep: number, seed = 21): GlobeField {
  const rand = mulberry32(seed);


  // Sin saber cuantas casillas caen en tierra, se escribe en un buffer que
  // crece al doble y se recorta al final: una sola pasada sobre la rejilla.
  let capacity = 1 << 16;
  let data = new Float32Array(capacity * GLOBE_STRIDE);
  let count = 0;

  for (let lat = -84; lat <= 84; lat += gridStep) {
    const cosLat = Math.cos(lat * DEG);
    const stride = meridianStride(cosLat);
    let column = 0;

    for (let lon = -180; lon < 180; lon += gridStep, column++) {
      if (column % stride !== 0) continue;

      // Sin temblor: en la referencia las filas y columnas estan
      // perfectamente alineadas, como una trama impresa. Cualquier jitter
      // rompe esa retícula y la convierte en una nube de motas.
      if (!isLand(lon, lat)) continue;

      if (count === capacity) {
        capacity *= 2;
        const grown = new Float32Array(capacity * GLOBE_STRIDE);
        grown.set(data);
        data = grown;
      }

      const phi = lat * DEG;
      const lambda = lon * DEG;
      const cp = Math.cos(phi);
      const o = count * GLOBE_STRIDE;

      data[o] = cp * Math.sin(lambda);
      data[o + 1] = -Math.sin(phi);
      data[o + 2] = cp * Math.cos(lambda);
      // Variacion de tamano por particula, muy corta: en la referencia los
      // puntos son practicamente iguales y el grueso lo manda el tono, que
      // calcula el shader.
      data[o + 3] = 0.92 + rand() * 0.16;
      data[o + 4] = rand();
      data[o + 5] = rand();
      count++;
    }
  }

  return { data: data.subarray(0, count * GLOBE_STRIDE), count };
}

