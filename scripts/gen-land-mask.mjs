// Genera la mascara equirectangular de tierra firme que consume el mundo de
// particulas. Rasteriza Natural Earth 110m (via world-atlas, vendorizado en
// scripts/data/land-110m.json) a un bitmap 1 bit por pixel y lo emite como
// base64 en src/particles/land-mask.ts.
//
//   pnpm mask:gen
//
// La salida SI se commitea: el runtime no debe depender ni de la red ni de
// sharp. Regenerar solo si cambia la resolucion o el dataset de origen.
//
// Datos: Natural Earth (dominio publico) empaquetados por world-atlas (ISC).

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { feature } from 'topojson-client';

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC = resolve(HERE, 'data/land-110m.json');
const OUT = resolve(HERE, '../src/particles/land-mask.ts');

// 1024x512 => ~0.35 grados por pixel. Sobra para una rejilla de puntos de
// 0.6 grados y el bitmap empaquetado cabe en 64 KB (~87 KB en base64).
const W = 1024;
const H = 512;

// Los anillos que cruzan el antimeridiano (Chukotka, Fiji, las Aleutianas)
// saltan de lon +179 a -179 y, proyectados sin mas, pintan una banda
// horizontal a lo ancho del mapa. Se resuelve en dos pasos:
//   1. desenrollar las longitudes de cada anillo para que sea continuo,
//      aunque acabe fuera de [-180, 180];
//   2. rasterizar en un lienzo de triple ancho (lon [-540, 540]) pintando
//      cada anillo tambien desplazado ±360, y plegar despues los tres
//      tercios con un OR.
const W3 = W * 3;
const projectX3 = (lon) => ((lon + 540) / 1080) * W3;
const projectY = (lat) => ((90 - lat) / 180) * H;

/** Longitudes continuas: cada salto > 180 se corrige con un multiplo de 360. */
function unwrapRing(ring) {
  const out = new Array(ring.length);
  let prev = ring[0][0];
  let offset = 0;
  out[0] = [prev, ring[0][1]];
  for (let i = 1; i < ring.length; i++) {
    const [lon, lat] = ring[i];
    const delta = lon - prev;
    if (delta > 180) offset -= 360;
    else if (delta < -180) offset += 360;
    prev = lon;
    out[i] = [lon + offset, lat];
  }
  return out;
}

/**
 * Un anillo de GeoJSON -> comando de path SVG. El fill-rule evenodd resuelve
 * los huecos (lagos interiores). `shift` replica el anillo a ±360 grados.
 */
function ringToPath(ring, shift) {
  let d = '';
  for (let i = 0; i < ring.length; i++) {
    const [lon, lat] = ring[i];
    d += `${i === 0 ? 'M' : 'L'}${projectX3(lon + shift).toFixed(2)},${projectY(lat).toFixed(2)}`;
  }
  return d + 'Z';
}

function geometryToPath(geometry) {
  const polygons =
    geometry.type === 'Polygon'
      ? [geometry.coordinates]
      : geometry.type === 'MultiPolygon'
        ? geometry.coordinates
        : [];
  return polygons
    .map((rings) => {
      const unwrapped = rings.map(unwrapRing);
      // Cada poligono se pinta entero tres veces: el pliegue posterior se
      // queda con la copia que caiga dentro del tercio central.
      return [-360, 0, 360]
        .map((shift) => unwrapped.map((ring) => ringToPath(ring, shift)).join(''))
        .join('');
    })
    .join('');
}

async function main() {
  const topology = JSON.parse(readFileSync(SRC, 'utf8'));
  const land = feature(topology, topology.objects.land);
  const geometries = land.type === 'FeatureCollection' ? land.features.map((f) => f.geometry) : [land.geometry];

  const d = geometries.map(geometryToPath).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W3}" height="${H}" viewBox="0 0 ${W3} ${H}">
<rect width="${W3}" height="${H}" fill="#000"/>
<path d="${d}" fill="#fff" fill-rule="evenodd"/>
</svg>`;

  const { data } = await sharp(Buffer.from(svg))
    .resize(W3, H, { fit: 'fill' })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });

  // Pliegue de los tres tercios con OR + empaquetado 1 bit por pixel,
  // MSB primero dentro de cada byte.
  const packed = new Uint8Array((W * H) / 8);
  let landPixels = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const row = y * W3;
      const on = data[row + x] > 127 || data[row + x + W] > 127 || data[row + x + 2 * W] > 127;
      if (!on) continue;
      const i = y * W + x;
      packed[i >> 3] |= 0x80 >> (i & 7);
      landPixels++;
    }
  }

  const base64 = Buffer.from(packed).toString('base64');
  const coverage = ((landPixels / (W * H)) * 100).toFixed(1);

  const ts = `// AUTO-GENERADO por scripts/gen-land-mask.mjs — no editar a mano.
//
// Mascara equirectangular de tierra firme, 1 bit por pixel, MSB primero.
// Origen: Natural Earth 110m (dominio publico) via world-atlas (ISC).
// Cobertura de tierra: ${coverage}% de la rejilla ${W}x${H}.

export const LAND_MASK_WIDTH = ${W};
export const LAND_MASK_HEIGHT = ${H};

const LAND_MASK_B64 =
  '${base64}';

let decoded: Uint8Array | null = null;

/** Bitmap empaquetado, decodificado una sola vez y memorizado. */
export function landMaskBits(): Uint8Array {
  if (decoded) return decoded;
  const binary = atob(LAND_MASK_B64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  decoded = bytes;
  return bytes;
}

/**
 * \`true\` si el punto geografico cae en tierra firme.
 * lon en [-180, 180], lat en [-90, 90].
 */
export function isLand(lon: number, lat: number): boolean {
  const bits = landMaskBits();
  let px = Math.floor(((lon + 180) / 360) * LAND_MASK_WIDTH);
  const py = Math.floor(((90 - lat) / 180) * LAND_MASK_HEIGHT);
  // El eje x envuelve (antimeridiano); el y se recorta en los polos.
  px = ((px % LAND_MASK_WIDTH) + LAND_MASK_WIDTH) % LAND_MASK_WIDTH;
  if (py < 0 || py >= LAND_MASK_HEIGHT) return false;
  const i = py * LAND_MASK_WIDTH + px;
  return (bits[i >> 3]! & (0x80 >> (i & 7))) !== 0;
}
`;

  writeFileSync(OUT, ts, 'utf8');
  console.log(`land-mask.ts escrito — ${W}x${H}, ${coverage}% tierra, ${base64.length} chars base64`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
