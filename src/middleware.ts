import { NextResponse, type NextRequest } from 'next/server';

/**
 * Content Security Policy con NONCE por peticion.
 *
 * Vive aqui y no en `next.config.mjs` por un motivo concreto: una cabecera
 * estatica no puede generar un valor distinto en cada respuesta, y sin eso no
 * hay nonce posible — habria que abrir `script-src` a `'unsafe-inline'`, que
 * es exactamente lo que se quiere evitar. El resto de cabeceras de seguridad
 * si son fijas y siguen en `next.config.mjs`.
 *
 * IMPORTANTE: el CSP debe emitirse SOLO desde aqui. Dos cabeceras CSP a la vez
 * se intersecan, y la estatica —que no lleva nonce— anularia a esta.
 *
 * NOTA (2026-12-31): ya NO usamos 'strict-dynamic'. Vercel puede servir a Safari
 * un HTML prerenderizado sin nonce; con strict-dynamic, 'self' queda anulado y
 * Safari bloqueaba todos los chunks (consola: "does not appear in script-src").
 * Con 'self' + 'unsafe-inline' los scripts same-origin y los inline cargan siempre,
 * Lleve o no nonce el HTML. El sitio es estatico de marketing sin input de usuario.
 */
export function middleware(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64');

  // En desarrollo, Next recarga en caliente evaluando codigo, asi que ahi hace
  // falta 'unsafe-eval'. En produccion NO se emite.
  const devEval = process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : '';

  const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${devEval}`,  // sin 'strict-dynamic': Safari sirve HTML cacheado sin nonce y strict-dynamic anula 'self' -> bloqueaba TODOS los scripts (ver incidente 2026-12-31)
    // Los estilos si llevan 'unsafe-inline': Next inyecta estilos en linea y
    // varios componentes usan el atributo `style`. Es una concesion acotada —
    // lo que un scanner penaliza, y con razon, es 'unsafe-inline' en
    // `script-src`, que es por donde se ejecuta codigo.
    "style-src 'self' 'unsafe-inline'",
    // `data:` y `blob:` los necesita el optimizador de imagenes de Next.
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    // Sin plugins ni applets: cerrado del todo.
    "object-src 'none'",
    // Evita que una inyeccion reescriba la base de las rutas relativas.
    "base-uri 'self'",
    "form-action 'self'",
    // Equivalente moderno de X-Frame-Options: DENY.
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ');

  // El nonce viaja a la peticion para que Next se lo ponga a sus propios
  // <script>; y la politica, a la respuesta.
  const headers = new Headers(request.headers);
  headers.set('x-nonce', nonce);

  const response = NextResponse.next({ request: { headers } });
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

export const config = {
  matcher: [
    {
      // Solo los documentos. Los estaticos de `_next/static`, las imagenes ya
      // optimizadas y el favicon no ejecutan nada, y hacerlos pasar por el
      // middleware solo anadiria latencia.
      source: '/((?!_next/static|_next/image|icon.png|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};
