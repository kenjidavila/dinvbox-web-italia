'use client';

/**
 * Efecto navideño: nevada en canvas + copos y destellos dorados flotando
 * en las esquinas. Port 1:1 del componente `navidad.tsx` de dinvbox-web
 * (mismos 44 copos con semilla determinista 1225, mismos colores y decos).
 *
 * - Ocupa el viewport entero (`position:fixed`) y no intercepta clicks
 *   (`pointer-events:none`); fuera del árbol accesible.
 * - `prefers-reduced-motion`: dibuja un fotograma fijo, sin animación.
 * - Se limpia solo al desmontar (rAF + resize).
 *
 * Retiro programado: el efecto se auto-desactiva a partir de `EXPIRA`
 * (07 de enero, fin de día, hora local). Para quitarlo antes, basta borrar
 * este componente y su uso en `app/layout.tsx`.
 */

import { useEffect, useRef, useState } from 'react';

/** Fin de día 7 de enero (hora local): tras esta fecha no se renderiza nada. */
const EXPIRA = new Date(2027, 0, 7, 23, 59, 59);

type NavidadProps = {
  /** Capa del efecto. Por encima del contenido (40); ajusta si tapa modales. */
  zIndex?: number;
  /** Número de copos. La referencia usa 44. */
  flakes?: number;
  /** Cuántos de esos copos son "bokeh" (grandes y desenfocados). La referencia usa 7. */
  bokeh?: number;
  /** Copos planos y destellos dorados flotando en las esquinas. */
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
  left?: string;
  right?: string;
  top: string;
  tipo: 'copo' | 'destello';
  size: number;
  op: number;
  rot: string;
  delay: string;
};

/** Las cuatro esquinas de la referencia (solo mitad superior del encuadre). */
const DECOS: Deco[] = [
  { left: '70px', top: '150px', tipo: 'copo', size: 56, op: 0.55, rot: '-12deg', delay: '0s' },
  { right: '110px', top: '210px', tipo: 'destello', size: 44, op: 0.85, rot: '8deg', delay: '-2.4s' },
  { left: '46px', top: '44%', tipo: 'destello', size: 26, op: 0.6, rot: '0deg', delay: '-4.2s' },
  { right: '150px', top: '54%', tipo: 'copo', size: 34, op: 0.45, rot: '-6deg', delay: '-2.4s' },
];

export function Navidad({ zIndex = 40, flakes = 44, bokeh = 7, decos = true }: NavidadProps) {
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
        r: esBokeh ? 9 + rand() * 9 : 1.6 + rand() * 3.4,
        sp: 26 + rand() * 44,
        amp: 12 + rand() * 26,
        ph: rand() * Math.PI * 2,
        a: esBokeh ? 0.08 + rand() * 0.08 : 0.22 + rand() * 0.38,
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
          @keyframes navidad-flota {
            from { transform: translateY(0) rotate(var(--navidad-rot, 0deg)); }
            to   { transform: translateY(-14px) rotate(var(--navidad-rot, 0deg)); }
          }
          .navidad-deco {
            position: fixed;
            pointer-events: none;
            animation: navidad-flota 7s ease-in-out infinite alternate;
            z-index: ${zIndex};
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
              right: d.right,
              top: d.top,
              opacity: d.op,
              animationDelay: d.delay,
              ['--navidad-rot' as string]: d.rot,
            }}
            dangerouslySetInnerHTML={{
              __html: d.tipo === 'copo' ? copoSvg(d.size) : destelloSvg(d.size),
            }}
          />
        ))}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex }}
      />
    </>
  );
}
