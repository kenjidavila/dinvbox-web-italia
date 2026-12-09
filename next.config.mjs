// Cabeceras de seguridad FIJAS. El Content-Security-Policy NO esta aqui a
// proposito: necesita un nonce distinto en cada respuesta y eso una cabecera
// estatica no puede darlo, asi que lo emite `src/middleware.ts`. Anadirlo
// tambien aqui seria contraproducente — dos cabeceras CSP se intersecan y la
// estatica, sin nonce, anularia a la del middleware.
const securityHeaders = [
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: [
      'camera=()',
      'microphone=()',
      'geolocation=()',
      'payment=()',
      'usb=()',
      'bluetooth=()',
      'serial=()',
      'midi=()',
      'accelerometer=()',
      'gyroscope=()',
      'magnetometer=()',
      'display-capture=()',
      'picture-in-picture=()',
      'autoplay=()',
    ].join(', '),
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // `next dev` y `next build` escriben en el MISMO directorio. Lanzar una
  // build con el servidor de desarrollo levantado le pisa los chunks y deja
  // "Cannot find module './NNN.js'" hasta borrar .next a mano. Con esto se
  // puede verificar la build sin tocar el dev:
  //   NEXT_DIST_DIR=.next-build pnpm build
  distDir: process.env.NEXT_DIST_DIR || '.next',
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
};

export default nextConfig;
