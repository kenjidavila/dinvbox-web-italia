// Las particulas que saltan de un pais a otro.
//
// Es el UNICO movimiento de la pieza aparte del giro. El globo esta quieto —su
// trama no vibra ni respira— y todo lo que se mueve son estas: una veintena de
// particulas que salen de un pais, describen un arco por encima de la esfera y
// se posan en otro.
//
// Van por CIRCULO MAXIMO, no por linea recta entre los dos puntos: el camino
// corto sobre una esfera es un arco, y una recta que atravesara el interior se
// leeria como un cable tensado por delante del globo en vez de como un salto
// sobre su superficie.
//
// Se calculan en la CPU y se pintan en el lienzo 2D de delante. Son unas
// decenas de puntos por fotograma: subirlas a la GPU costaria un segundo
// programa y un segundo buffer para no ahorrar nada medible.

import { mulberry32 } from './globe-field';

const DEG = Math.PI / 180;

/**
 * Los paises entre los que se salta. Son ANCLAS EN TIERRA elegidas a mano y no
 * puntos al azar: un origen o un destino que cayera en mitad del oceano
 * rompeoria la lectura —la particula tiene que salir de un sitio y llegar a
 * otro—, y ademas estan repartidas por los cinco continentes para que la red
 * no se concentre en una esquina del globo.
 *
 * Las seis primeras son las sedes; el resto, plazas que sostienen el reparto.
 */
const ANCHORS: readonly (readonly [number, number])[] = [
  [40.4, -3.7], // Madrid
  [19.4, -99.1], // Ciudad de Mexico
  [52.4, 4.9], // Amsterdam
  [18.5, -69.9], // Santo Domingo
  [51.5, -0.1], // Londres
  [49.6, 6.1], // Luxemburgo
  [40.7, -74.0], // Nueva York
  [-23.5, -46.6], // Sao Paulo
  [4.7, -74.1], // Bogota
  [33.6, -7.6], // Casablanca
  [6.5, 3.4], // Lagos
  [-26.2, 28.0], // Johannesburgo
  [25.2, 55.3], // Dubai
  [19.1, 72.9], // Bombay
  [1.35, 103.8], // Singapur
  [31.2, 121.5], // Shanghai
  [35.7, 139.7], // Tokio
  [-33.9, 151.2], // Sidney
  [43.7, -79.4], // Toronto
  [-34.6, -58.4], // Buenos Aires
];

/** Cuantas viajeras hay a la vez. */
const COUNT = 48;

/**
 * Cuanto se despega el arco de la superficie, en radios.
 *
 * Es CORTO a proposito. Con un arco alto la particula sale de la silueta y se
 * lee como un satelite en orbita; con este se lee como lo que es, un salto de
 * un pais a otro por encima del globo. Y sobre todo: no rompe el contorno, que
 * es lo que mantiene limpia la pieza.
 */
const HOP = 0.055;

/** Puntos de estela detras de la viajera. */
const TRAIL = 3;
/** Separacion entre la viajera y cada punto de su estela, en fraccion del viaje. */
const TRAIL_GAP = 0.014;

export interface Traveller {
  /** Segundos que dura un salto completo. */
  duration: number;
  /** Desfase, para que no salten todas a la vez. */
  offset: number;
  /** Indices de partida dentro de ANCHORS; van rotando en cada salto. */
  seedA: number;
  seedB: number;
  /** Multiplicador de tamano, para que no sean clones. */
  size: number;
}

/**
 * Reparte las viajeras. Determinista: el mismo semillero da siempre la misma
 * red, asi que no hay diferencia entre lo que pinta el servidor y el cliente.
 */
export function buildTravellers(seed = 7): Traveller[] {
  const rand = mulberry32(seed);
  const out: Traveller[] = [];
  for (let i = 0; i < COUNT; i++) {
    out.push({
      // Duraciones dispares: con una sola, las viajeras acaban cayendo en el
      // mismo compas y la red late a la vez, que es justo lo que delata el
      // truco.
      duration: 5.5 + rand() * 6.5,
      offset: rand() * 40,
      seedA: Math.floor(rand() * ANCHORS.length),
      seedB: Math.floor(rand() * ANCHORS.length),
      size: 0.9 + rand() * 0.5,
    });
  }
  return out;
}

/** Un punto de la esfera unidad, con el convenio del campo: `y` hacia ABAJO. */
function anchorToVec(index: number): [number, number, number] {
  const [lat, lon] = ANCHORS[index % ANCHORS.length]!;
  const phi = lat * DEG;
  const lambda = lon * DEG;
  const cp = Math.cos(phi);
  return [cp * Math.sin(lambda), -Math.sin(phi), cp * Math.cos(lambda)];
}

export interface TravellerPoint {
  /** Posicion en la esfera, ya despegada por el arco. */
  x: number;
  y: number;
  z: number;
  /** Opacidad 0..1: entra al salir y se apaga al posarse. */
  alpha: number;
  /** Multiplicador de diametro. */
  size: number;
}

/**
 * Donde esta cada viajera —y su estela— en este instante.
 *
 * No guarda estado entre fotogramas: la posicion sale del reloj. El salto en
 * curso es `floor(t / duracion)`, y de ese numero salen tambien el origen y el
 * destino, asi que la ruta cambia sola en cada salto sin tener que llevar la
 * cuenta de nada ni sortear nada en caliente.
 */
export function travellerPoints(travellers: readonly Traveller[], time: number): TravellerPoint[] {
  const out: TravellerPoint[] = [];

  for (const t of travellers) {
    const clock = (time + t.offset) / t.duration;
    const jump = Math.floor(clock);
    const head = clock - jump;

    // Los saltos 7 y 11 son primos con 20 anclas: al ir sumandolos, la pareja
    // origen-destino recorre combinaciones distintas durante muchos ciclos en
    // vez de repetir la misma ruta cada dos por tres.
    const a = anchorToVec(t.seedA + jump * 7);
    const b = anchorToVec(t.seedB + jump * 11 + 3);

    const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
    const omega = Math.acos(dot);
    const sinOmega = Math.sin(omega);
    // Origen y destino coincidentes (o antipodas): no hay arco que trazar.
    if (sinOmega < 1e-4) continue;

    for (let k = 0; k < TRAIL; k++) {
      const u = head - k * TRAIL_GAP;
      if (u <= 0 || u >= 1) continue;

      // Interpolacion esferica: el punto se queda SOBRE la esfera durante todo
      // el trayecto, en vez de cortar por el interior.
      const s1 = Math.sin((1 - u) * omega) / sinOmega;
      const s2 = Math.sin(u * omega) / sinOmega;
      // El arco: sube y baja en un seno, asi que sale y aterriza rozando la
      // superficie y solo se despega a mitad de camino.
      const lift = 1 + HOP * Math.sin(Math.PI * u);

      // Se enciende al despegar y se apaga al posarse: sin esto la particula
      // aparece y desaparece de golpe sobre el pais, y el ojo lee un parpadeo
      // en vez de un viaje.
      const fade = Math.min(1, u / 0.14, (1 - u) / 0.14);

      out.push({
        x: (a[0] * s1 + b[0] * s2) * lift,
        y: (a[1] * s1 + b[1] * s2) * lift,
        z: (a[2] * s1 + b[2] * s2) * lift,
        alpha: fade * (1 - k / TRAIL) ** 1.6,
        size: t.size * (1 - k * 0.16),
      });
    }
  }

  return out;
}
