'use client';

/**
 * Efecto navideño: nevada en canvas + copos y estrellas SVG que CAEN como
 * nieve por toda la pantalla. Port del componente `navidad.tsx` de
 * dinvbox-web, con los decos de esquina convertidos en partículas que caen.
 *
 * - Ocupa el viewport entero (`position:fixed`) y no intercepta clicks
 *   (`pointer-events:none`); fuera del árbol accesible.
 * - `prefers-reduced-motion`: un fotograma fijo de nieve, sin decos animados.
 * - Se limpia solo al desmontar (rAF + resize).
 *
 * Retiro programado: el efecto se auto-desactiva a partir de `EXPIRA`
 * (07 de enero, fin de día, hora local). Para quitarlo antes, basta borrar
 * este componente y su uso en el layout.
 */

import { useEffect, useRef, useState } from 'react';

/** Fin de día 7 de enero (hora local): tras esta fecha no se renderiza nada. */
const EXPIRA = new Date(2027, 0, 7, 23, 59, 59);

type NavidadProps = {
  /** Capa del efecto. Por encima del contenido (40); ajusta si tapa modales. */
  zIndex?: number;
  /** Número de copos de nieve (canvas). La referencia usa 44. */
  flakes?: number;
  /** Cuántos de esos copos son "bokeh" (grandes y desenfocados). La referencia usa 7. */
  bokeh?: number;
  /** Copos y estrellas SVG que caen como nieve. */
  decos?: boolean;
};

/** RNG determinista: la nevada inicial es idéntica en cada carga. */
function mulberry32(seed: number) {
  let s = seed;
  return function () {
    let t = (s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const copoSvg = (size: number) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><g stroke="#9abbff" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4.5 9.5L8 10.6l1.3-3.4M19.5 9.5L16 10.6l-1.3-3.4M4.5 14.5L8 13.4l1.3 3.4M19.5 14.5L16 13.4l-1.3 3.4"/></g></svg>`;

const destelloSvg = (size: number) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}"><path fill="#e9b949" d="M12 0l2.2 9.8L24 12l-9.8 2.2L12 24l-2.2-9.8L0 12l9.8-2.2z"/></svg>`;

type Deco = {
  left: string;
  tipo: 'copo' | 'destello';
  size: number;
  op: number;
  rot: string;
  dur: number;
  delay: number;
  sway: number;
  drift: number;
};

/** Copos y estrellas que caen repartidos por todo el ancho de la pantalla. */
const DECOS: Deco[] = [
  { left: '7%',  tipo: 'copo',     size: 44, op: 0.70, rot: '-12deg', dur: 14, delay: -2,  sway: 26, drift: 30 },
  { left: '19%', tipo: 'destello', size: 22, op: 0.90, rot: '8deg',   dur: 11, delay: -7,  sway: 18, drift: -24 },
  { left: '33%', tipo: 'copo',     size: 30, op: 0.55, rot: '6deg',   dur: 16, delay: -11, sway: 32, drift: 40 },
  { left: '48%', tipo: 'destello', size: 18, op: 0.85, rot: '0deg',   dur: 10, delay: -4,  sway: 14, drift: -18 },
  { left: '62%', tipo: 'copo',     size: 38, op: 0.60, rot: '-6deg',  dur: 15, delay: -9,  sway: 24, drift: 26 },
  { left: '77%', tipo: 'destello', size: 26, op: 0.85, rot: '10deg',  dur: 12, delay: -1,  sway: 20, drift: -30 },
  { left: '88%', tipo: 'copo',     size: 34, op: 0.75, rot: '14deg',  dur: 13, delay: -5,  sway: 28, drift: 22 },
  { left: '12%', tipo: 'destello', size: 20, op: 0.9,  rot: '-6deg',  dur: 9,  delay: -3,  sway: 16, drift: -20 },
  { left: '90%', tipo: 'copo',     size: 32, op: 0.50, rot: '14deg',  dur: 17, delay: -13, sway: 28, drift: 22 },
];

export function Navidad({ zIndex = 40, flakes = 64, bokeh = 8, decos = true }: NavidadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // Evita hidratar con fecha distinta entre servidor y cliente: hasta que el
  // cliente confirme que estamos dentro de la ventana, no se renderiza nada.
  const [activo, setActivo] = useState(false);

  useEffect(() => {
    setActivo(new Date() <= EXPIRA);
  }, []);

  useEffect(() => {
    if (!activo) return;
    const canvasEl = canvasRef.current;
    if (!canvasEl) return;
    const ctxEl = canvasEl.getContext('2d');
    if (!ctxEl) return;
    // Referencias ya estrechadas para las clausuras de abajo.
    const canvas: HTMLCanvasElement = canvasEl;
    const ctx: CanvasRenderingContext2D = ctxEl;

    const rand = mulberry32(1225);

    let W = window.innerWidth;
    let H = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    type Flake = {
      bx: number; y: number; r: number; sp: number;
      amp: number; ph: number; a: number; c: string;
    };
    const nieve: Flake[] = Array.from({ length: flakes }, (_, i) => {
      const esBokeh = i < bokeh;
      return {
        bx: rand() * W,
        y: rand() * H,
        r: esBokeh ? 9 + rand() * 9 : 2.4 + rand() * 3.6,
        sp: 26 + rand() * 44,
        amp: 12 + rand() * 26,
        ph: rand() * Math.PI * 2,
        a: esBokeh ? 0.18 + rand() * 0.12 : 0.55 + rand() * 0.4,
        c: rand() < 0.7 ? '154,187,255' : '207,224,255',
      };
    });

    function sizeCanvas() {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    sizeCanvas();
    window.addEventListener('resize', sizeCanvas);

    function draw(t: number) {
      ctx.clearRect(0, 0, W, H);
      for (const f of nieve) {
        const x = f.bx + Math.sin(t * 0.7 + f.ph) * f.amp;
        ctx.fillStyle = `rgba(${f.c},${f.a})`;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      draw(0);
      return () => window.removeEventListener('resize', sizeCanvas);
    }

    let raf = 0;
    let lastTs = performance.now();
    function loop(ts: number) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      for (const f of nieve) {
        f.y += f.sp * dt;
        if (f.y > H + 20) {
          f.y = -20;
          f.bx = Math.random() * W;
        }
      }
      draw(ts / 1000);
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', sizeCanvas);
    };
  }, [activo, flakes, bokeh]);

  if (!activo) return null;

  return (
    <>
      {decos && (
        <style>{`
          @keyframes navidad-caer {
            from { transform: translate3d(0, -12vh, 0); }
            to   { transform: translate3d(var(--navidad-drift, 0px), 112vh, 0); }
          }
          @keyframes navidad-balanceo {
            from { transform: translateX(calc(-1 * var(--navidad-sway, 20px))) rotate(var(--navidad-rot, 0deg)); }
            to   { transform: translateX(var(--navidad-sway, 20px)) rotate(var(--navidad-rot, 0deg)); }
          }
          .navidad-deco {
            position: fixed;
            top: 0;
            pointer-events: none;
            animation: navidad-caer var(--navidad-dur, 14s) linear infinite;
            animation-delay: var(--navidad-delay, 0s);
            z-index: ${zIndex};
          }
          .navidad-deco-inner {
            opacity: var(--navidad-op, 0.7);
            animation: navidad-balanceo 5s ease-in-out infinite alternate;
          }
          @media (prefers-reduced-motion: reduce) {
            .navidad-deco { display: none; }
          }
        `}</style>
      )}
      {decos &&
        DECOS.map((d, i) => (
          <div
            key={i}
            aria-hidden="true"
            className="navidad-deco"
            style={{
              left: d.left,
              ['--navidad-dur' as string]: `${d.dur}s`,
              ['--navidad-delay' as string]: `${d.delay}s`,
              ['--navidad-drift' as string]: `${d.drift}px`,
            }}
          >
            <div
              className="navidad-deco-inner"
              style={{
                ['--navidad-sway' as string]: `${d.sway}px`,
                ['--navidad-rot' as string]: d.rot,
                ['--navidad-op' as string]: String(d.op),
              }}
              dangerouslySetInnerHTML={{
                __html: d.tipo === 'copo' ? copoSvg(d.size) : destelloSvg(d.size),
              }}
            />
          </div>
        ))}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex }}
      />
    </>
  );
}
