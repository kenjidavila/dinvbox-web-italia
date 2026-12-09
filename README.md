# dinvbox-web

Landing de **dinvbox.com**: un mundo de partículas plateado sobre blanco, con
el logotipo de la marca encima y la franja de sedes al pie.

Stack calcado de `elise-web`: Next.js 15 (App Router), React 19, TypeScript,
Tailwind v4 con variables CSS, pnpm y Node 22.

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

## Cómo está hecho el mundo

El hero se pinta en **tres capas apiladas**, cada una con la técnica que le
conviene (`src/particles/globe-canvas.tsx`):

| Capa | Técnica | Contenido |
| --- | --- | --- |
| 1 | canvas 2D opaco | el océano — un disco dos puntos más oscuro que el fondo |
| 2 | **WebGL** | la tierra firme — ~72.000 partículas |
| 3 | canvas 2D con alfa | filo de luz que sella el limbo |

### La trama Ben-Day

Los puntos no son todos iguales: **engordan donde hay más tono y adelgazan
donde lo hay menos**. Es el principio de la trama Ben-Day, la de la impresión
de cómic que Lichtenstein convirtió en su firma — el tono no lo da la opacidad
sino el diámetro. Lo calcula el vertex shader a partir de la profundidad y la
luz.

Hay dos referencias y no dicen lo mismo: `mundo-particulas-referencia.png`
trae una rejilla holgada de ~0,97° y `hero-reference.png` una mucho más fina,
de ~0,23°. El encargo apunta a la de Hero, así que el paso se queda en 0,42°:
bastante más tupido que la primera sin llegar al extremo de la segunda, que
empastaba los puntos hasta perder la trama. La rejilla va sin jitter: en la referencia las filas y columnas
están perfectamente alineadas, y cualquier temblor la convierte en una nube de
motas. El mar queda vacío; solo hay puntos sobre tierra firme.

### Por qué WebGL

A este recuento `fillRect` también daría, pero el shader es además quien
calcula el sombreado y el engorde por tono de cada punto sin tocar el hilo
principal. El campo se sube **una sola vez** a la GPU y cada fotograma es un
único `drawArrays` con la rotación como uniforme. Medido: **60 fps** en un
Apple M2.

Si el navegador no da WebGL hay respaldo en 2D con una fracción del campo:
peor trama, pero la página no se queda sin continentes.

### De dónde salen los continentes

`scripts/gen-land-mask.mjs` rasteriza Natural Earth 110m (dominio público, vía
`world-atlas`) a una máscara equirectangular de 1 bit por píxel y la emite como
base64 en `src/particles/land-mask.ts`. El campo se siembra recorriendo una
rejilla lat/lon y quedándose con las casillas que caen en tierra.

Los polígonos que cruzan el antimeridiano (Chukotka, Fiji) pintarían una banda
horizontal a lo ancho del mapa; se resuelve desenrollando las longitudes y
rasterizando en un lienzo de triple ancho que después se pliega con un OR.

### Movimiento

- **No reacciona al puntero**: no hay ningún listener de ratón en la página.
- **Las partículas están vivas**: cada punto respira alrededor de su sitio con
  su propia fase y frecuencia. La amplitud se mide en **fracción del paso de
  la rejilla**, no en radios de esfera — por encima de un tercio del paso cada
  punto invade la celda vecina y la retícula se convierte en ruido.
- **El globo se abre y se cierra** cada 22 s: la esfera se hincha un 13 % y
  vuelve. La dispersión es radial y corta a propósito; al expandir un 29 % la
  superficie crece un 66 %, la misma trama la cubre peor y el globo se vacía.
  Por eso el punto además engorda al abrirse.
- **Una minoría de partículas (~12 %) se suelta** y vaga por el espacio de
  alrededor antes de volver, cada una con su periodo y su rumbo. La Tierra las
  contiene, pero el límite no es su superficie: es el vacío que la rodea.
- **El mundo gira solo**, siempre al mismo ritmo, y **el relevo del logotipo
  va por tiempo** (12 s).
- Con `prefers-reduced-motion` el mundo se queda en un fotograma fijo y ni el
  logotipo ni la frase ciclan.

### La frase

Bajo la marca, la pregunta a la izquierda en azul dinvbox y el saludo a la
derecha en el color del logotipo. Entran en **dos tiempos** — primero la
pregunta, después la respuesta — porque es lo que las encadena como frase en
vez de como dos etiquetas sueltas. Ambas mitades van siempre en el mismo
idioma: el holding recorre alemán, francés e inglés; cada filial se queda en
el suyo.

En francés el signo de interrogación va precedido de **espacio fino
inseparable** (U+202F), como pide la tipografía francesa: con un espacio
normal el signo puede quedarse solo al final de la línea.

### Los logotipos

Cinco: holding, España, Italia, República Dominicana y Reino Unido
(`assets/logos/`). Las fuentes no son homogéneas — unas vienen sobre blanco
opaco y otras transparentes pero con una placa blanca suelta tras el rótulo —
así que el recorte trata como fondo **tanto lo transparente como lo casi
blanco**, y el relleno atraviesa ambos.

Con una salvedad: el **disco de la bandera queda vetado**. Su blanco toca el
canto del disco y ese canto toca el fondo, así que sin protección el relleno
entraba y se comía la cruz de República Dominicana y las aspas de la Union
Jack. El disco se localiza agrupando por proximidad los fragmentos de color de
bandera — hace falta agrupar porque la cruz blanca dominicana parte su disco
en cuatro cuadrantes inconexos.

### La franja de sedes

Va en **cristal líquido**, al modo de iOS 26/27, y flota *sobre* el mundo, no
debajo: el efecto solo existe si hay algo que desenfocar detrás, así que el
lienzo del globo llega hasta el borde inferior de la página y la barra se
superpone.

Tiene **dos tamaños**. En el hero va recogida —una tira de banderas, sin
nombres ni copyright— para no disputarle la atención al globo, que es la
pieza. En cuanto el usuario hace scroll se despliega entera.

Recogida, el nombre de cada sede no se oculta con `display`: se estrangula a
ancho cero. Así sigue en el DOM para los lectores de pantalla —es lo único que
identifica cada bandera— y además la apertura se puede animar.

El tinte es el **azul de marca `#083068` a plena carga** (88 %), no un velo
claro: la franja tiene que leerse como dinvbox. Y va **plano, sin degradado**
— un degradado vertical delata que debajo hay un rectángulo pintado y abarata
la pieza; el vidrio real tiene densidad uniforme y toda su gracia está en el
canto.

> El mundo va **fijo** al viewport y la página es algo más alta que él. Ese
> margen de scroll es lo único que hace falta para que la franja se despliegue.
> Cuando haya secciones reales debajo, el espaciador de `page.tsx` sobra: el
> gesto lo dará el propio contenido.

## Assets generados

Las fuentes viven en `assets/` y lo generado se **commitea**, para que el
runtime no dependa ni de la red ni de `sharp`:

```bash
pnpm assets:gen     # máscara de continentes + logotipos + favicon
```

Los tres logotipos vienen sobre blanco opaco. `scripts/gen-logos.mjs` lo
recorta por **flood fill desde el borde**, no por keying de color: así
desaparece solo el blanco exterior y se conservan la banda blanca de la bandera
italiana, el tramo claro de la barra del holding y las contraformas de la `d`,
la `o` y la `b`.

## Seguridad

Cabeceras emitidas: `Content-Security-Policy`, `Strict-Transport-Security`
(2 años, `includeSubDomains`, `preload`), `X-Frame-Options: DENY`,
`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`
y una `Permissions-Policy` que apaga cámara, micrófono, geolocalización y el
resto.

### El CSP vive en el middleware, no en `next.config.mjs`

Necesita un **nonce distinto en cada respuesta** y eso una cabecera estática no
puede darlo: sin nonce habría que abrir `script-src` a `'unsafe-inline'`, que
es justo lo que se quiere evitar. Lo emite `src/middleware.ts`.

> No añadir el CSP también a `next.config.mjs`. Dos cabeceras CSP se
> **intersecan**, y la estática —que no lleva nonce— anularía a la del
> middleware.

`'strict-dynamic'` es imprescindible con Next: el script de arranque lleva el
nonce y va cargando el resto de fragmentos por su cuenta; sin él habría que
enumerar cada fragmento, y cambian de nombre en cada build.

En producción `script-src` queda en `'self' 'nonce-…' 'strict-dynamic'`, sin
`unsafe-inline` ni `unsafe-eval`; `object-src` en `'none'` y `base-uri`,
`form-action` y `frame-ancestors` cerrados. En desarrollo se añade
`'unsafe-eval'` porque la recarga en caliente de Next evalúa código.

**Coste**: leer una cabecera en el layout obliga a render dinámico, así que el
HTML deja de estar prerenderizado. Es lo que permite que los `<script>` lleven
el nonce de *esa* petición. Solo afecta al HTML —minúsculo—; el JS, el CSS y
las imágenes siguen siendo estáticos y cacheables en CDN.

### Subresource Integrity

**No aplica**: la página no carga ningún script de otro origen. Todo —fuentes,
imágenes, JS— se sirve desde el propio dominio, y SRI solo tiene sentido sobre
recursos de terceros.

## Verificación antes de commit

```bash
pnpm typecheck
pnpm lint
pnpm build
```

> **No lances `pnpm build` con `pnpm dev` levantado.** Ambos escriben en
> `.next`, y la build de producción pisa los chunks del servidor de
> desarrollo: la página revienta con `Cannot find module './NNN.js'` hasta
> borrar `.next` a mano. Para verificar la build sin parar el dev, usa un
> directorio aparte:
>
> ```bash
> NEXT_DIST_DIR=.next-build pnpm build
> ```

## Créditos de datos

Contornos de tierra: [Natural Earth](https://www.naturalearthdata.com/)
(dominio público), empaquetados por
[world-atlas](https://github.com/topojson/world-atlas) (ISC).
