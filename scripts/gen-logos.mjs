// Prepara los logotipos de marca para superponerlos al mundo de particulas.
//
//   pnpm logos:gen
//
// Las fuentes (assets/logos/) vienen sobre blanco OPACO, asi que hay que
// recortarlo. Un keying "todo lo blanco a transparente" no vale: se comeria
// la banda blanca de la bandera italiana, el tramo claro de la barra del
// holding y las contraformas de la 'd', la 'o' y la 'b'. Por eso el blanco se
// elimina por FLOOD FILL desde el borde: solo desaparece el blanco EXTERIOR,
// conectado al marco de la imagen. El blanco encerrado dentro del dibujo se
// conserva.
//
// Salida en public/logos/*.png (recortados al contenido, con alfa). Se
// commitean: el runtime no depende de sharp.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC_DIR = resolve(HERE, '../assets/logos');
const OUT_DIR = resolve(HERE, '../public/logos');

// Ancho de trabajo: muy por encima del tamano de pantalla para que el
// downscale del navegador suavice el borde duro que deja el flood fill.
const RENDER_WIDTH = 2400;
// Salida final: el logo ocupa ~46vw en un hero de hasta 2560px => 1400px
// cubre pantallas retina sin inflar el bundle.
const OUT_WIDTH = 1400;
// Un pixel cuenta como "blanco de fondo" si sus tres canales superan esto.
const WHITE_CUTOFF = 232;

// Los SVG de pais comparten encaje: el disco cae siempre en el mismo sitio
// del lienzo 1920x1080. En coordenadas relativas, medido sobre los que el
// detector SI acierta (Espana, Italia, Reino Unido).
const DISC_SVG_PAIS = { cx: 0.7521, cy: 0.5, r: 0.078 };

// Tramo BLANCO del subrayado mexicano, en coordenadas relativas del lienzo.
//
// El subrayado va verde-blanco-rojo, y ese blanco central mide 240 sobre 255:
// por encima de WHITE_CUTOFF, o sea que para el relleno es fondo. Y ademas
// esta abierto por arriba y por abajo al blanco de la pagina, asi que el
// relleno entra y se lo lleva — la barra salia partida en dos, verde a un lado
// y roja al otro con un hueco en medio.
//
// No le pasa a Espana (su tramo central es amarillo) ni a Paises Bajos (el
// suyo es un gris 217, por debajo del cutoff). Es el unico logotipo con blanco
// de bandera FUERA del disco, y por eso el veto va aqui y no en el detector.
const BAR_BLANCA_MEXICO = { x0: 0.205, y0: 0.688, x1: 0.393, y1: 0.713 };

const LOGOS = [
  { src: 'holding.jpg', out: 'holding.png', label: 'dinvbox HOLDING S.A.' },
  { src: 'espana.svg', out: 'espana.png', label: 'dinvbox España' },
  { src: 'italia.png', out: 'italia.png', label: 'dinvbox Italia' },
  {
    src: 'paises-bajos.svg',
    out: 'paises-bajos.png',
    label: 'dinvbox Países Bajos',
    // El detector no lo encuentra: la banda roja neerlandesa es ancha y baja
    // (el tercio superior del circulo), y la prueba de compacidad la descarta
    // por parecer una barra. Sin proteccion se comeria la banda blanca.
    disc: DISC_SVG_PAIS,
  },
  {
    src: 'rep-dominicana.svg',
    out: 'rep-dominicana.png',
    label: 'dinvbox República Dominicana',
    // El detector lo saca pequeno y descentrado: la cruz blanca parte el disco
    // en cuadrantes y solo agrupa parte de ellos.
    disc: DISC_SVG_PAIS,
  },
  { src: 'reino-unido.svg', out: 'reino-unido.png', label: 'dinvbox Reino Unido' },
  { src: 'mexico.svg', out: 'mexico.png', label: 'dinvbox México', keep: [BAR_BLANCA_MEXICO] },
];

/**
 * Marca el FONDO alcanzable desde el borde de la imagen. Flood fill iterativo
 * (pila explicita, nada de recursion: son millones de pixeles).
 *
 * Cuenta como fondo tanto lo transparente como lo casi blanco, y el relleno
 * atraviesa ambos indistintamente. Hace falta porque las fuentes no son
 * homogeneas: el holding y Reino Unido vienen sobre blanco opaco, mientras
 * que Espana y Rep. Dominicana vienen transparentes pero con una PLACA BLANCA
 * suelta detras del rotulo del pais. Solo atravesando la transparencia se
 * llega a esa placa para quitarla; mirando unicamente el blanco, el relleno
 * se paraba en el primer pixel transparente del borde y no limpiaba nada.
 */
function floodFillExterior(data, width, height, channels, disc, keep = []) {
  const exterior = new Uint8Array(width * height);
  const stack = [];
  const discR2 = disc ? disc.r * disc.r : 0;

  const isBackground = (i) => {
    const o = i * channels;
    if (data[o + 3] < 24) return true;
    return data[o] >= WHITE_CUTOFF && data[o + 1] >= WHITE_CUTOFF && data[o + 2] >= WHITE_CUTOFF;
  };
  const push = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    // El disco de la bandera es zona vetada: su blanco es parte del dibujo.
    if (disc) {
      const dx = x - disc.cx;
      const dy = y - disc.cy;
      if (dx * dx + dy * dy < discR2) return;
    }
    // Y lo mismo para los rectangulos vetados: blanco que es dibujo y no fondo.
    for (const k of keep) {
      if (x >= k.x0 && x <= k.x1 && y >= k.y0 && y <= k.y1) return;
    }
    const i = y * width + x;
    if (exterior[i] || !isBackground(i)) return;
    exterior[i] = 1;
    stack.push(i);
  };

  for (let x = 0; x < width; x++) {
    push(x, 0);
    push(x, height - 1);
  }
  for (let y = 0; y < height; y++) {
    push(0, y);
    push(width - 1, y);
  }

  while (stack.length) {
    const i = stack.pop();
    const x = i % width;
    const y = (i / width) | 0;
    push(x - 1, y);
    push(x + 1, y);
    push(x, y - 1);
    push(x, y + 1);
  }

  return exterior;
}

/**
 * Localiza el disco de la bandera y devuelve el circulo que hay que proteger
 * del flood fill.
 *
 * Sin esto, el relleno entra en el disco por su borde y se come el blanco de
 * la bandera: la cruz de Republica Dominicana y las aspas de la Union Jack
 * desaparecian, porque su blanco toca el canto del disco y ese canto toca el
 * fondo. Con el disco vetado, el relleno lo rodea.
 *
 * Se buscan los grupos conexos de pixeles de color de BANDERA — rojo, amarillo
 * o verde, nunca el azul marino de la marca, que es justo el color del texto y
 * de las letras.
 *
 * No vale quedarse con el mayor: la cruz blanca de Republica Dominicana parte
 * su disco en cuatro cuadrantes inconexos, y el mayor de ellos es solo un
 * cuarto del circulo. Por eso se toma el mayor como semilla y se le unen los
 * fragmentos que caen CERCA — los otros cuadrantes, las dos mitades de la
 * bandera italiana, las estrellas de la europea.
 *
 * Se descartan antes las barras del pie, que tambien son rojas o verdes pero
 * son largas y planas, y el punto rojo de la 'i', que queda lejos del disco.
 */
function findFlagDisc(data, width, height, channels) {
  const isFlagColor = (i) => {
    const o = i * channels;
    if (data[o + 3] < 128) return false;
    const r = data[o];
    const g = data[o + 1];
    const b = data[o + 2];
    const red = r > 140 && g < 120 && b < 120;
    const gold = r > 170 && g > 130 && b < 120;
    const green = g > 100 && r < 120 && b < 130;
    return red || gold || green;
  };

  // Componentes conexos por barrido con pila.
  const seen = new Uint8Array(width * height);
  const stack = [];
  const parts = [];

  for (let start = 0; start < width * height; start++) {
    if (seen[start] || !isFlagColor(start)) continue;
    stack.length = 0;
    stack.push(start);
    seen[start] = 1;
    let area = 0;
    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;

    while (stack.length) {
      const i = stack.pop();
      const x = i % width;
      const y = (i / width) | 0;
      area++;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;

      for (const [dx, dy] of [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        const j = ny * width + nx;
        if (seen[j] || !isFlagColor(j)) continue;
        seen[j] = 1;
        stack.push(j);
      }
    }

    const w = maxX - minX + 1;
    const h = maxY - minY + 1;
    // Fuera las barras del pie: largas y planas.
    if (w / h > 3.5 || h / w > 3.5) continue;
    if (area < 64) continue;
    parts.push({ area, minX, minY, maxX, maxY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 });
  }

  if (!parts.length) return null;

  // Semilla: el fragmento mayor. A el se unen los que caen cerca — el resto
  // del mismo disco — y se descarta lo lejano, como el punto de la 'i'.
  parts.sort((a, b) => b.area - a.area);
  const seed = parts[0];
  const reach = Math.max(seed.maxX - seed.minX, seed.maxY - seed.minY) * 1.8;
  let minX = seed.minX;
  let minY = seed.minY;
  let maxX = seed.maxX;
  let maxY = seed.maxY;
  for (const q of parts) {
    if (Math.hypot(q.cx - seed.cx, q.cy - seed.cy) > reach) continue;
    minX = Math.min(minX, q.minX);
    minY = Math.min(minY, q.minY);
    maxX = Math.max(maxX, q.maxX);
    maxY = Math.max(maxY, q.maxY);
  }

  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  // Si lo reunido no es compacto, este logotipo no lleva disco.
  if (w < height * 0.08 || h < height * 0.08) return null;
  const ratio = w / h;
  if (ratio < 0.6 || ratio > 1.7) return null;

  return {
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
    // Un pelin mas que el semilado, para cubrir el antialias del canto.
    r: Math.max(w, h) * 0.54,
  };
}

/** Caja del contenido opaco, para recortar el aire sobrante. */
function contentBounds(alpha, width, height) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (alpha[y * width + x] < 8) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) throw new Error('logo sin contenido opaco tras el keying');
  return { left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

async function processLogo({ src, out, label, disc: override, keep = [] }) {
  const input = readFileSync(resolve(SRC_DIR, src));

  // density alta para que el SVG trazado rasterice nitido antes del resize.
  const base = sharp(input, { density: 600 }).resize({ width: RENDER_WIDTH, fit: 'inside' });
  const { data, info } = await base.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  // El override manda sobre el detector: es la salida para los logotipos en
  // los que la geometria de la bandera lo despista.
  const disc = override
    ? { cx: override.cx * width, cy: override.cy * height, r: override.r * width }
    : findFlagDisc(data, width, height, channels);
  const vetados = keep.map((k) => ({
    x0: k.x0 * width,
    y0: k.y0 * height,
    x1: k.x1 * width,
    y1: k.y1 * height,
  }));
  const exterior = floodFillExterior(data, width, height, channels, disc, vetados);

  // Alfa: fuera el fondo exterior, y donde la fuente ya traia transparencia
  // se respeta la suya. Los pixeles antialias del contorno caen dentro del
  // cutoff y se van con el fondo; el downscale posterior devuelve el borde
  // suave.
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const o = i * channels;
    rgba[i * 4] = data[o];
    rgba[i * 4 + 1] = data[o + 1];
    rgba[i * 4 + 2] = data[o + 2];
    rgba[i * 4 + 3] = exterior[i] ? 0 : data[o + 3];
  }

  const alpha = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) alpha[i] = rgba[i * 4 + 3];
  const box = contentBounds(alpha, width, height);

  const info2 = await sharp(rgba, { raw: { width, height, channels: 4 } })
    .extract(box)
    .resize({ width: OUT_WIDTH, fit: 'inside', kernel: 'lanczos3' })
    .png({ compressionLevel: 9 })
    .toFile(resolve(OUT_DIR, out));

  if (process.env.DISC_DEBUG && disc) {
    console.log(
      `   disco relativo -> cx ${(disc.cx / width).toFixed(4)} cy ${(disc.cy / height).toFixed(4)} r ${(disc.r / width).toFixed(4)}`,
    );
  }
  const removed = ((exterior.reduce((a, b) => a + b, 0) / (width * height)) * 100).toFixed(1);
  console.log(
    `${out.padEnd(20)} ${String(info2.width).padStart(5)}x${String(info2.height).padEnd(4)} ` +
      `fondo -${removed}%  disco ${override ? 'fijado' : disc ? 'detectado' : 'NO detectado'}  — ${label}`,
  );
  return { out, width: info2.width, height: info2.height };
}

/**
 * Icono de pestana: la 'd' con el punto rojo, recortada del propio logotipo
 * para no inventar una marca nueva. Se emite como src/app/icon.png, que Next
 * publica solo como favicon.
 */
async function buildIcon() {
  const src = resolve(OUT_DIR, 'holding.png');
  const { width, height } = await sharp(src).metadata();
  // La 'd' y su punto ocupan el primer ~15% del ancho del logotipo.
  const glyphWidth = Math.round(width * 0.155);
  const glyph = await sharp(src)
    .extract({ left: 0, top: 0, width: glyphWidth, height })
    .resize({ height: 340, fit: 'inside' })
    .toBuffer();

  const out = resolve(HERE, '../src/app/icon.png');
  await sharp({
    create: { width: 512, height: 512, channels: 4, background: '#FFFFFF' },
  })
    .composite([{ input: glyph, gravity: 'center' }])
    .png()
    .toFile(out);
  console.log('icon.png    512x512  — favicon desde la marca');
}

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const results = [];
  for (const logo of LOGOS) results.push(await processLogo(logo));
  await buildIcon();

  // Las tres fuentes tienen encuadres distintos. El componente necesita la
  // relacion de aspecto real de cada PNG recortado para reservar el hueco
  // sin saltos durante el fundido, asi que se emite aqui.
  const ts = `// AUTO-GENERADO por scripts/gen-logos.mjs — no editar a mano.
//
// Los PNG salen recortados al contenido, asi que cada uno tiene su propia
// relacion de aspecto. El ciclador la usa para que el fundido entre logos no
// produzca saltos de tamano.

export interface BrandLogo {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
}

export const BRAND_LOGOS: readonly BrandLogo[] = [
${LOGOS.map((l, i) => {
  const r = results[i];
  return `  { src: '/logos/${r.out}', alt: '${l.label}', width: ${r.width}, height: ${r.height} },`;
}).join('\n')}
];
`;
  writeFileSync(resolve(HERE, '../src/particles/brand-logos.ts'), ts, 'utf8');
  console.log('brand-logos.ts escrito');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
