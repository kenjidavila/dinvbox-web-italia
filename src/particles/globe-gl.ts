// Capa WebGL de la tierra firme.
//
// El campo son decenas de miles de particulas y se sube UNA vez a la GPU: cada
// frame es un solo drawArrays con la rotacion como uniforme. El disco de la esfera,
// el filo del limbo y las particulas viajeras van en canvas 2D, en sendos
// lienzos por debajo y por encima de este.
//
// Todo lo que decide el aspecto —grises, rampa del limbo, paso de la rejilla,
// diametro del punto— esta MEDIDO sobre `assets/mundo-particulas-referencia.png`
// y vive en `globe-field.ts`. Aqui no hay ningun numero de aspecto inventado.

import { GLOBE_STRIDE, LIMB_FALLOFF, PALETTE, type Color3, type GlobeField } from './globe-field';

/** Distancia de la camara al centro del mundo, en radios terrestres. */
export const CAMERA_Z = 3.05;

const VERTEX_SHADER = `
precision highp float;

attribute vec3 aPos;
// x: multiplicador de tamano · y: variacion de tono · z: semilla libre
attribute vec3 aParams;

uniform vec2 uCenter;
uniform vec2 uViewport;
uniform float uScale;
uniform float uCameraZ;
uniform float uDotScale;
uniform float uDpr;
// cosY, sinY, cosX, sinX
uniform vec4 uRot;
// Techo de gl_PointSize que admite este driver.
uniform float uMaxPoint;
uniform vec3 uNear;
uniform vec3 uFar;
uniform vec3 uBack;
uniform float uBurst;

varying vec4 vColor;

void main() {
  float cosY = uRot.x, sinY = uRot.y, cosX = uRot.z, sinX = uRot.w;

  // La particula esta QUIETA sobre la esfera. Aqui hubo un ciclo que hinchaba
  // el globo, particulas que se soltaban al espacio y un temblor por punto: las
  // tres cosas movian la trama de su casilla y ensuciaban la reticula. En la
  // referencia las filas y las columnas estan perfectamente alineadas, como una
  // trama impresa, y eso solo se sostiene si nada vibra. El movimiento de la
  // pieza son las viajeras, que van aparte.
  vec3 pos = aPos;

  // ── Explosion: al llegar a Italia las particulas se dispersan ──────
  // Cada particula sale radialmente desde el centro de la esfera hacia
  // fuera, como si Italia estallara. El desplazamiento es proporcional
  // a uBurst (0..1) y a la semilla de la particula para que no salen todas
  // igual. Las del limbo (nz bajo) se mueven mas: son las que primero
  // desaparecen de la pantalla.
  float burstAmt = uBurst * (0.5 + aParams.z * 1.5);
  pos += aPos * burstAmt * 2.5;

  // Giro sobre Y (rotacion del mundo) y despues sobre X (cabeceo de camara).
  float x1 = pos.x * cosY - pos.z * sinY;
  float z1 = pos.x * sinY + pos.z * cosY;
  float y1 = pos.y * cosX - z1 * sinX;
  float z2 = pos.y * sinX + z1 * cosX;

  float denom = max(uCameraZ - z2, 0.05);
  vec2 screen = uCenter + vec2(x1, y1) * uScale / denom;

  vec2 clip = vec2(
    screen.x / uViewport.x * 2.0 - 1.0,
    1.0 - screen.y / uViewport.y * 2.0
  );
  // La profundidad va al buffer para que la cara vista tape a la oculta sin
  // tener que ordenar decenas de miles de particulas en cada frame.
  gl_Position = vec4(clip, -z2 * 0.5, 1.0);

  // La esfera es unitaria y el giro conserva la norma: la posicion girada ya es
  // la normal, asi que z2 sirve de las dos cosas —cara vista y sombreado— sin
  // calcular nada aparte.
  float nz = z2;
  float tone = aParams.y;

  // ink = cuanta carga de tinta pide esta particula, 0..1. (Sin comillas
  // invertidas: el shader vive dentro de un template literal de JS.)
  float ink;
  if (nz > 0.0) {
    // ── La rampa, tal cual sale de medir la referencia ─────────────────
    //
    // El gris depende SOLO de lo lejos que este la particula del centro del
    // disco. Se probo con un foco direccional —lambert contra una luz fija— y
    // la referencia lo desmiente: muestreada por sectores angulares, la tinta
    // varia un 15% entre el lado supuestamente iluminado y el opuesto, que es
    // ruido de reparto de continentes, no una luz. Aqui no hay foco.
    //
    // t = 0 en el centro del disco (gris uNear) y llega a 1 —el fondo de la
    // pagina— antes del filo, que es por lo que el limbo se deshace en nada en
    // vez de terminar en un anillo de puntos.
    float t = clamp(${LIMB_FALLOFF.toFixed(2)} * (1.0 - nz) * (0.92 + tone * 0.16), 0.0, 1.0);
    // Sin juegos de alfa: el punto se aclara HASTA SER la pagina. Bajar ademas
    // la opacidad dejaba un halo de puntos semitransparentes en el limbo.
    vColor = vec4(mix(uNear, uFar, t), 1.0 - uBurst * 0.85);
    ink = 1.0 - t;
  } else {
    // La cara oculta es un susurro: insinua que la esfera tiene otro lado sin
    // llegar a competir con la trama de delante.
    float t = clamp(-nz, 0.0, 1.0);
    vColor = vec4(uBack, 0.34 - t * 0.22);
    ink = 0.10 * (1.0 - t);
  }

  // El punto ENGORDA con la tinta: es el principio de la trama Ben-Day, la de
  // la impresion de comic. El tono no lo da la opacidad sino el DIAMETRO.
  //
  // El margen es CORTO porque en la referencia los puntos son casi iguales
  // entre si: engordan lo justo para que se note el relieve, sin llegar a
  // tocarse ni a desaparecer.
  float halftone = mix(0.74, 1.16, ink);

  float persp = (uCameraZ - 1.0) / denom;
  // El techo es el del propio driver (uMaxPoint), no una constante inventada:
  // en una pantalla grande y con densidad de pixeles alta el diametro del punto
  // sube, y pasarse del limite de gl_PointSize es comportamiento indefinido.
  gl_PointSize = clamp(
    uDotScale * aParams.x * halftone * persp * uDpr,
    1.0,
    uMaxPoint
  );
}
`;

const FRAGMENT_SHADER = `
precision mediump float;
varying vec4 vColor;

void main() {
  // Punto redondo; fuera del circulo se descarta para que no escriba
  // profundidad y no recorte a las particulas de detras.
  //
  // La rampa es CORTA (0.5 -> 0.40): en la referencia el punto tiene canto, no
  // halo. Lo que la hace ancha o estrecha no es el gusto sino la cuenta — con
  // una rampa larga el nucleo solido se queda en la mitad del sprite y hay que
  // inflar dotFill el doble para compensar (sin comillas invertidas: el shader
  // vive dentro de un template literal de JS).
  vec2 c = gl_PointCoord - vec2(0.5);
  float a = smoothstep(0.5, 0.32, length(c));
  if (a <= 0.01) discard;
  gl_FragColor = vec4(vColor.rgb, vColor.a * a);
}
`;

export interface DrawParams {
  centerX: number;
  centerY: number;
  width: number;
  height: number;
  /** Escala de silueta en pixeles css. */
  scale: number;
  dotScale: number;
  dpr: number;
  cosY: number;
  sinY: number;
  cosX: number;
  sinX: number;
  /** Distancia de la camara, en radios. Variable para el zoom. */
  cameraZ: number;
  /** Progreso de la explosion de particulas 0..1. */
  burst: number;
}

export interface DotRenderer {
  resize(width: number, height: number, dpr: number): void;
  draw(params: DrawParams): void;
  dispose(): void;
}

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('no se pudo crear el shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`shader no compila: ${log ?? 'sin detalle'}`);
  }
  return shader;
}

/**
 * Prepara la capa de puntos sobre `canvas`. Devuelve `null` si el navegador no
 * da WebGL, para que quien llame pueda recurrir al dibujado en 2D.
 */
export function createDotRenderer(canvas: HTMLCanvasElement, field: GlobeField): DotRenderer | null {
  const gl = (canvas.getContext('webgl', {
    alpha: true,
    // Los colores del shader NO van premultiplicados; hay que decirlo o el
    // compositor del navegador oscurece los bordes suaves de cada punto.
    premultipliedAlpha: false,
    antialias: false,
    depth: true,
    powerPreference: 'high-performance',
  }) ?? canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;

  if (!gl) return null;

  let program: WebGLProgram | null = null;
  try {
    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    program = gl.createProgram();
    if (!program) throw new Error('no se pudo crear el programa');
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`programa no enlaza: ${gl.getProgramInfoLog(program) ?? 'sin detalle'}`);
    }
  } catch {
    if (program) gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, field.data, gl.STATIC_DRAW);

  const bytes = GLOBE_STRIDE * 4;
  const aPos = gl.getAttribLocation(program, 'aPos');
  const aParams = gl.getAttribLocation(program, 'aParams');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, bytes, 0);
  gl.enableVertexAttribArray(aParams);
  gl.vertexAttribPointer(aParams, 3, gl.FLOAT, false, bytes, 3 * 4);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uCenter = u('uCenter');
  const uViewport = u('uViewport');
  const uScale = u('uScale');
  const uCameraZ = u('uCameraZ');
  const uDotScale = u('uDotScale');
  const uDpr = u('uDpr');
  const uRot = u('uRot');
  const uMaxPoint = u('uMaxPoint');
  const uNear = u('uNear');
  const uFar = u('uFar');
  const uBack = u('uBack');
  const uBurst = u('uBurst');
  gl.uniform1f(uBurst, 0);

  // uCameraZ se pasa en cada draw() para el zoom dinamico.
  // El maximo real del driver. La norma solo garantiza 1, y hay GPU integradas
  // que se quedan en 63: el globo de lejos nunca se acerca a ese techo, pero
  // volando hasta una sede si.
  const pointRange = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) as Float32Array | null;
  gl.uniform1f(uMaxPoint, Math.max(1, pointRange?.[1] ?? 64));

  // Los grises vienen de PALETTE, no escritos a mano aqui: si se duplicaran,
  // el shader y el respaldo 2D acabarian pintando globos de distinto tono.
  const rgb = (c: Color3) => [c[0] / 255, c[1] / 255, c[2] / 255] as const;
  gl.uniform3f(uNear, ...rgb(PALETTE.landNear));
  gl.uniform3f(uFar, ...rgb(PALETTE.landFar));
  gl.uniform3f(uBack, ...rgb(PALETTE.landBack));

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.clearColor(0, 0, 0, 0);

  return {
    resize(width, height, dpr) {
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    },

    draw(p) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(program);
      gl.uniform2f(uCenter, p.centerX, p.centerY);
      gl.uniform2f(uViewport, p.width, p.height);
      gl.uniform1f(uScale, p.scale);
      gl.uniform1f(uCameraZ, p.cameraZ);
      gl.uniform1f(uBurst, p.burst);
      gl.uniform1f(uDotScale, p.dotScale);
      gl.uniform1f(uDpr, p.dpr);
      gl.uniform4f(uRot, p.cosY, p.sinY, p.cosX, p.sinX);
      gl.drawArrays(gl.POINTS, 0, field.count);
    },

    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
