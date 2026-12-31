import type { ViewCamera } from '../render/view-camera';
import { measureFrames } from '../render/gpu-timer';
import type { Place } from './chart';
import { ATLAS_LEVELS, type Atlas } from './atlas';
import { SHADOW_MUL } from './palette';

/**
 * Desenho da vista de perto em pixel 2D (`docs/M3-estilo.md`). Numa ordem só:
 * 1. o chão de cada pedaço, já pintado numa textura (pixel de arte ampliado sem suavizar). A malha de 9 × 9 pontos de cada pedaço vai do mapa plano
 *    até a esfera pela mistura `uMorph`: a passagem para o globo é contínua;
 * 2. a sombra de plantas e bichos: todas numa máscara e o chão escurecido uma vez só (sombra sobre sombra não fica mais escura, como no vídeo);
 * 3. plantas e bichos como desenhos de pé, todos na mesma grade de pixel; quem está mais embaixo na tela cobre quem está atrás (profundidade = linha do pé).
 * Plantas e sombras são desenhos soltos, não pintados no chão: ficam sempre em pé e com a sombra para a direita e para baixo, venha o pedaço girado ou não.
 */
export const GRID = 9;
/** Floats por desenho de pé: pé (2), recorte do atlas (4), âncora (2), espelho e esmaecer (2). */
export const SPRITE_FLOATS = 10;

const GROUND_VS = `#version 300 es
in vec2 aLocal;
in vec3 aSphere;
in vec2 aUv;
uniform vec4 uPlace;
uniform vec2 uCenter;
uniform vec2 uFlatO;
uniform vec4 uFlatM;
uniform mat3 uToView;
uniform float uRadius;
uniform float uMorph;
uniform vec2 uViewport;
out vec2 vUv;
void main() {
  vec2 d = vec2(uPlace.x + uPlace.z * aLocal.x + uPlace.w * aLocal.y, uPlace.y - uPlace.w * aLocal.x + uPlace.z * aLocal.y) - uFlatO;
  vec2 flatP = uCenter + vec2(uFlatM.x * d.x + uFlatM.z * d.y, uFlatM.y * d.x + uFlatM.w * d.y);
  vec3 v = uToView * aSphere;
  vec2 sph = uCenter + vec2(v.x, -v.y) * uRadius;
  vec2 p = mix(flatP, sph, uMorph);
  gl_Position = vec4(p.x / uViewport.x * 2.0 - 1.0, 1.0 - p.y / uViewport.y * 2.0, 0.999, 1.0);
  vUv = aUv;
}`;

/** Estações e noite (M8): o mesmo ajuste de cor no chão e nos desenhos (uma cópia só). */
const GRADE = `
// Estações e noite (M8): ajuste de cor no fim, igual para o chão e os desenhos. uGrade = (outono, inverno, noite), de 0 a 1.
// Outono: o verde puxa para laranja e marrom, em manchas (k varia por lugar); inverno: o verde e a terra clareiam para a neve;
// noite: tudo azulado e escuro, menos o que é quente e claro (janela acesa, fogo, brasa), que continua aceso.
uniform vec3 uGrade;
vec3 grade(vec3 c, float k, float sprite) {
  if (uGrade.x + uGrade.y + uGrade.z < 0.001) return c;
  // Aceso: vermelho quase no máximo (janela, miolo do fogo) ou laranja-avermelhado (chama, brasa); o trigo e a palha não.
  float warm = max(smoothstep(0.93, 0.99, c.r) * step(c.b, 0.75), smoothstep(0.66, 0.5, c.g / max(c.r, 0.01)) * smoothstep(0.55, 0.7, c.r));
  float lum = dot(c, vec3(0.3, 0.59, 0.11));
  float green = clamp((c.g - max(c.r, c.b)) * 10.0, 0.0, 1.0);
  // Laranja apagado puxado para o marrom (o do vídeo é menos vivo).
  vec3 fall = mix(vec3(lum * 1.32, lum * 0.95, lum * 0.56), vec3(lum * 1.12, lum * 0.74, lum * 0.5), k);
  c = mix(c, fall, green * uGrade.x * (0.6 + 0.4 * k) * mix(0.55, 1.0, sprite));
  // Neve: todo o chão que não é água fica quase branco-acinzentado; as copas ficam claras, mas o escuro (tronco, sombra,
  // pinheiro fechado) continua lendo; a água fica azul-petróleo apagada.
  float water = clamp((c.b - max(c.r, c.g)) * 5.0, 0.0, 1.0);
  float earth = clamp(1.0 - abs(c.r - c.g) * 3.0, 0.0, 1.0) * step(c.b, c.g);
  float straw = clamp((min(c.r, c.g) - c.b) * 3.0, 0.0, 1.0) * step(c.g, c.r) * (1.0 - warm);
  vec3 snow = vec3(0.84, 0.86, 0.87) * (0.86 + 0.25 * lum);
  // Nos desenhos só o verde (copa, mato) e a palha clara do telhado; madeira, gente e bicho ficam com a cor deles.
  float cover = mix(0.92 * step(0.14, lum), max(green, straw * 0.85 * smoothstep(0.45, 0.6, lum)), sprite) * (1.0 - water);
  // Desenho (copa, telhado): vira neve guardando o claro e o escuro dele, para a copa e a sombra continuarem lendo.
  vec3 tone = mix(snow, vec3(0.78, 0.82, 0.86) * (0.45 + 1.6 * lum), sprite);
  c = mix(c, min(tone, vec3(0.95)), uGrade.y * cover * mix(1.0, 0.9, sprite));
  c = mix(c, vec3(lum * 0.7, lum * 1.0, lum * 1.05) + vec3(0.02, 0.06, 0.07), uGrade.y * water * 0.7);
  // Noite: tira a cor e escurece por igual (o azul do rio e o amarelo do trigo também); o aceso continua aceso.
  float l2 = dot(c, vec3(0.3, 0.59, 0.11));
  float wet = clamp((c.b - max(c.r, c.g)) * 4.0, 0.0, 1.0);
  vec3 dark = mix(c, vec3(l2), 0.55 + 0.35 * wet) * mix(vec3(0.30, 0.34, 0.50), vec3(0.32, 0.38, 0.46), wet) * (1.0 - 0.25 * smoothstep(0.35, 0.6, l2)) + vec3(0.008, 0.012, 0.035);
  return mix(c, mix(dark, c * 1.05, warm), uGrade.z);
}
float spots(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float a = fract(sin(dot(i, vec2(12.9898, 78.233))) * 43758.5453), b = fract(sin(dot(i + vec2(1, 0), vec2(12.9898, 78.233))) * 43758.5453);
  float c = fract(sin(dot(i + vec2(0, 1), vec2(12.9898, 78.233))) * 43758.5453), d = fract(sin(dot(i + vec2(1, 1), vec2(12.9898, 78.233))) * 43758.5453);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
`;

const GROUND_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform float uAlpha;
out vec4 outColor;${GRADE}void main() { outColor = vec4(grade(texture(uTex, vUv).rgb, spots(gl_FragCoord.xy / 90.0), 0.0), uAlpha); }`;

const SPRITE_VS = `#version 300 es
in vec2 aCorner;
in vec2 aFoot;
in vec4 aRect;
in vec2 aAnchor;
in vec2 aFlags;
uniform int uMode;
uniform vec4 uPlace;
uniform vec2 uOrigin;
uniform vec2 uCenter;
uniform vec2 uFlatO;
uniform vec4 uFlatM;
uniform vec2 uCorner[4];
uniform float uScale;
uniform float uFade;
uniform vec2 uViewport;
// Formas altas do relevo (M8): o desenho de planta com mais de TALL pixels de arte (as árvores vão até 34). 0 = todas; 1 = só elas;
// 2 = todas menos elas. Elas vão depois do xadrez dos bichos, para tapar o bicho de verdade (mesa não é copa).
uniform int uTall;
out vec2 vUv;
out float vFade;
void main() {
  if (uTall != 0 && uMode == 0 && ((aRect.w >= 40.0) != (uTall == 1))) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vUv = vec2(0.0); vFade = 0.0; return; }
  vec2 foot;
  if (uMode == 0) {
    vec2 f = aFoot / 16.0;
    vec2 L = uOrigin + f;
    vec2 d = vec2(uPlace.x + uPlace.z * L.x + uPlace.w * L.y, uPlace.y - uPlace.w * L.x + uPlace.z * L.y) - uFlatO;
    foot = uCenter + vec2(uFlatM.x * d.x + uFlatM.z * d.y, uFlatM.y * d.x + uFlatM.w * d.y);
    // Curvatura da passagem para o globo: o quanto os cantos do pedaço já saíram do mapa plano.
    vec2 t = f / 32.0;
    foot += mix(mix(uCorner[0], uCorner[1], t.x), mix(uCorner[2], uCorner[3], t.x), t.y);
    foot = floor(foot + 0.5);
  } else foot = aFoot;
  bool flip = aFlags.x > 0.5;
  float ax = flip ? aRect.z - 1.0 - aAnchor.x : aAnchor.x;
  vec2 art = vec2(aCorner.x * aRect.z - ax, aCorner.y * aRect.w - aAnchor.y);
  vec2 p = foot + art * uScale;
  float depth = clamp(0.9 - 1.8 * (foot.y / uViewport.y), -0.99, 0.99);
  gl_Position = vec4(p.x / uViewport.x * 2.0 - 1.0, 1.0 - p.y / uViewport.y * 2.0, depth, 1.0);
  vUv = aRect.xy + vec2(flip ? aRect.z - aCorner.x * aRect.z : aCorner.x * aRect.z, aCorner.y * aRect.w);
  vFade = aFlags.y * uFade;
}`;

const SPRITE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
in float vFade;
uniform highp sampler2D uAtlas;
uniform int uLod;
uniform int uShadow;
uniform int uSoft;
uniform int uGhost;
out vec4 outColor;${GRADE}void main() {
  ivec2 g = ivec2(floor(vUv)) >> uLod;
  vec4 c = texelFetch(uAtlas, g, uLod);
  // Fumaça difusa: meio transparente de verdade, misturada por cima (muitas camadas cobrem a cena).
  if (uSoft == 1) {
    float a = c.a * vFade;
    if (a < 0.02) discard;
    outColor = vec4(grade(c.rgb, 0.5, 1.0), a);
    return;
  }
  if (c.a < 0.5) discard;
  // Bicho atrás de copa: aparece em xadrez de pixel de arte por cima dela, para não sumir no meio do mato.
  if (uGhost == 1 && ((g.x + g.y) & 1) == 0) discard;
  // Some aos poucos sem ficar transparente: pixels somem em padrão (pixel de arte não tem meio-tom).
  if (vFade < 0.999) {
    // Sorteio inteiro por pixel de arte (a conta antiga, com x·y, fazia anéis quando várias bolas de fumaça somem juntas).
    uint h = uint(g.x) * 73856093u ^ uint(g.y) * 19349663u;
    h ^= h >> 13; h *= 1274126177u; h ^= h >> 16;
    float b = float(h & 1023u) / 1024.0;
    if (b > vFade) discard;
  }
  // A cor de cada desenho varia com o lugar dele no atlas (cada árvore muda de cor do seu jeito no outono).
  outColor = uShadow == 1 ? vec4(1.0) : vec4(grade(c.rgb, spots(floor(vUv / 20.0) * 0.73), 1.0), 1.0);
}`;

const SHADE_VS = `#version 300 es
in vec2 aCorner;
out vec2 vUv;
void main() { vUv = aCorner; gl_Position = vec4(aCorner * 2.0 - 1.0, 0.0, 1.0); }`;

const SHADE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uMask;
uniform vec3 uMul;
uniform float uAlpha;
out vec4 outColor;
void main() {
  float m = texture(uMask, vUv).r * uAlpha;
  outColor = vec4(mix(vec3(1.0), uMul, m), 1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const s = gl.createShader(type);
  if (!s) throw new Error('Falha ao criar shader');
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`Erro no shader da vista de perto: ${gl.getShaderInfoLog(s) ?? ''}`);
  return s;
}
function program(gl: WebGL2RenderingContext, vs: string, fs: string): WebGLProgram {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`Erro ao ligar o programa da vista de perto: ${gl.getProgramInfoLog(p) ?? ''}`);
  return p;
}
function uniforms(gl: WebGL2RenderingContext, p: WebGLProgram): Record<string, WebGLUniformLocation | null> {
  const out: Record<string, WebGLUniformLocation | null> = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(p, i);
    if (info) out[info.name.replace('[0]', '')] = gl.getUniformLocation(p, info.name);
  }
  return out;
}

interface Instances { vao: WebGLVertexArrayObject; vbo: WebGLBuffer; count: number }

/** Um pedaço na GPU: a malha (fixa), as texturas por nível e as plantas. */
export interface GpuChunk {
  key: number;
  vao: WebGLVertexArrayObject;
  vbo: WebGLBuffer;
  ibo: WebGLBuffer;
  tex: (WebGLTexture | null)[];
  texSize: number[];
  bytes: number;
  plants: Instances | null;
  /** Quantas das plantas são grandes (as primeiras): de longe só elas. */
  big: number;
  shadows: Instances | null;
  origin: [number, number];
}

/** Desenhos de pé soltos (bichos), já em coordenadas de tela. */
export interface SpriteList { data: Float32Array; count: number }

/** O que desenhar de um pedaço neste quadro. */
export interface ChunkDraw { c: GpuChunk; level: number; place: Place; corner: Float32Array }

export class PixelRenderer {
  private ground: WebGLProgram;
  private sprite: WebGLProgram;
  /** Estações e noite (M8): outono, inverno e noite, de 0 a 1 (`src/pixel/seasons.ts`). */
  grade: [number, number, number] = [0, 0, 0];
  private shade: WebGLProgram;
  private gu: Record<string, WebGLUniformLocation | null>;
  private su: Record<string, WebGLUniformLocation | null>;
  private hu: Record<string, WebGLUniformLocation | null>;
  private quad: WebGLBuffer;
  private shadeVao: WebGLVertexArrayObject;
  private atlas: WebGLTexture | null = null;
  private dyn: Instances & { cap: number };
  private shadowDyn: Instances & { cap: number };
  private fxDyn: Instances & { cap: number };
  private decalDyn: Instances & { cap: number };
  private softDyn: Instances & { cap: number };
  private mask: { fbo: WebGLFramebuffer; tex: WebGLTexture; w: number; h: number } | null = null;
  private toView = new Float32Array(9);
  stats = { chunks: 0, sprites: 0, drawCalls: 0, gpuBytes: 0 };

  constructor(readonly gl: WebGL2RenderingContext) {
    this.ground = program(gl, GROUND_VS, GROUND_FS);
    this.sprite = program(gl, SPRITE_VS, SPRITE_FS);
    this.shade = program(gl, SHADE_VS, SHADE_FS);
    this.gu = uniforms(gl, this.ground);
    this.su = uniforms(gl, this.sprite);
    this.hu = uniforms(gl, this.shade);
    this.quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    this.shadeVao = gl.createVertexArray();
    gl.bindVertexArray(this.shadeVao);
    const l = gl.getAttribLocation(this.shade, 'aCorner');
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    this.dyn = { ...this.instances(null, 4096), cap: 4096 };
    this.shadowDyn = { ...this.instances(null, 1024), cap: 1024 };
    this.fxDyn = { ...this.instances(null, 2048), cap: 2048 };
    this.decalDyn = { ...this.instances(null, 256), cap: 256 };
    this.softDyn = { ...this.instances(null, 2048), cap: 2048 };
  }

  setAtlas(a: Atlas): void {
    const gl = this.gl;
    this.atlas ??= gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    for (let l = 0; l < ATLAS_LEVELS; l++) gl.texImage2D(gl.TEXTURE_2D, l, gl.RGBA8, a.width >> l, a.height >> l, 0, gl.RGBA, gl.UNSIGNED_BYTE, a.levels[l] as Uint8Array);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, ATLAS_LEVELS - 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST_MIPMAP_NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    this.stats.gpuBytes += a.width * a.height * 4 * 1.33;
  }

  /** Lista de desenhos de pé na GPU: fixa (plantas de um pedaço) ou reescrita a cada quadro (bichos). */
  private instances(data: Float32Array | null, cap: number): Instances {
    const gl = this.gl, p = this.sprite, vao = gl.createVertexArray(), vbo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    const c = gl.getAttribLocation(p, 'aCorner');
    gl.enableVertexAttribArray(c);
    gl.vertexAttribPointer(c, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    if (data) gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); else gl.bufferData(gl.ARRAY_BUFFER, cap * SPRITE_FLOATS * 4, gl.DYNAMIC_DRAW);
    const stride = SPRITE_FLOATS * 4;
    const attr = (name: string, size: number, offset: number): void => {
      const l = gl.getAttribLocation(p, name);
      if (l < 0) return;
      gl.enableVertexAttribArray(l);
      gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride, offset * 4);
      gl.vertexAttribDivisor(l, 1);
    };
    attr('aFoot', 2, 0); attr('aRect', 4, 2); attr('aAnchor', 2, 6); attr('aFlags', 2, 8);
    gl.bindVertexArray(null);
    return { vao, vbo, count: data ? data.length / SPRITE_FLOATS : 0 };
  }

  private dropInstances(i: Instances | null): void {
    if (!i) return;
    this.gl.deleteBuffer(i.vbo); this.gl.deleteVertexArray(i.vao);
    this.stats.gpuBytes -= i.count * SPRITE_FLOATS * 4;
  }

  /** Malha de um pedaço: pontos na face (X₀, Z₀), na esfera e na textura. */
  newChunk(key: number, ox: number, oz: number, sphere: Float32Array): GpuChunk {
    const gl = this.gl, data = new Float32Array(GRID * GRID * 7);
    for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
      const o = (j * GRID + i) * 7, u = i / (GRID - 1), v = j / (GRID - 1), k = (j * GRID + i) * 3;
      data[o] = ox + u * 32; data[o + 1] = oz + v * 32;
      data[o + 2] = sphere[k] as number; data[o + 3] = sphere[k + 1] as number; data[o + 4] = sphere[k + 2] as number;
      data[o + 5] = u; data[o + 6] = v;
    }
    const idx: number[] = [];
    for (let j = 0; j < GRID - 1; j++) for (let i = 0; i < GRID - 1; i++) {
      const a = j * GRID + i;
      idx.push(a, a + 1, a + GRID, a + 1, a + GRID + 1, a + GRID);
    }
    const vao = gl.createVertexArray(), vbo = gl.createBuffer(), ibo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const p = this.ground, stride = 7 * 4;
    const attr = (name: string, size: number, offset: number): void => { const l = gl.getAttribLocation(p, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, stride, offset * 4); };
    attr('aLocal', 2, 0); attr('aSphere', 3, 2); attr('aUv', 2, 5);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { key, vao, vbo, ibo, tex: [null, null, null], texSize: [0, 0, 0], bytes: 0, plants: null, big: 0, shadows: null, origin: [ox, oz] };
  }

  setTexture(c: GpuChunk, level: number, size: number, rgba: Uint8Array): void {
    const gl = this.gl;
    let t = c.tex[level] ?? null;
    if (!t || c.texSize[level] !== size) {
      this.dropTexture(c, level);
      t = gl.createTexture();
      c.tex[level] = t; c.texSize[level] = size;
      const bytes = Math.round(size * size * 4 * 1.33);
      c.bytes += bytes; this.stats.gpuBytes += bytes;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(size)) + 1, gl.RGBA8, size, size);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, rgba);
    // Ao afastar, um pixel da tela pega vários de arte: a média deles, sem cintilar.
    gl.generateMipmap(gl.TEXTURE_2D);
  }

  dropTexture(c: GpuChunk, level: number): void {
    const t = c.tex[level];
    if (!t) return;
    const bytes = Math.round((c.texSize[level] as number) ** 2 * 4 * 1.33);
    this.gl.deleteTexture(t);
    c.tex[level] = null; c.texSize[level] = 0;
    c.bytes -= bytes; this.stats.gpuBytes -= bytes;
  }

  setPlants(c: GpuChunk, plants: Float32Array, big: number, shadows: Float32Array): void {
    this.dropInstances(c.plants); this.dropInstances(c.shadows);
    c.plants = plants.length ? this.instances(plants, 0) : null;
    c.shadows = shadows.length ? this.instances(shadows, 0) : null;
    c.big = big;
    this.stats.gpuBytes += (plants.length + shadows.length) * 4;
  }

  deleteChunk(c: GpuChunk): void {
    const gl = this.gl;
    for (let l = 0; l < 3; l++) this.dropTexture(c, l);
    this.dropInstances(c.plants); this.dropInstances(c.shadows);
    c.plants = null; c.shadows = null;
    gl.deleteBuffer(c.vbo); gl.deleteBuffer(c.ibo); gl.deleteVertexArray(c.vao);
  }

  private flatUniforms(u: Record<string, WebGLUniformLocation | null>, cam: ViewCamera, w: number, h: number): void {
    const gl = this.gl, F = cam.frame();
    gl.uniform2f(u.uCenter ?? null, cam.centerX(), cam.centerY());
    gl.uniform2f(u.uFlatO ?? null, F.X0, F.Z0);
    gl.uniform4f(u.uFlatM ?? null, F.ax, F.ay, F.bx, F.by);
    gl.uniform2f(u.uViewport ?? null, w, h);
  }

  private ensureMask(w: number, h: number): { fbo: WebGLFramebuffer; tex: WebGLTexture } {
    const gl = this.gl;
    if (this.mask && this.mask.w === w && this.mask.h === h) return this.mask;
    if (this.mask) { gl.deleteFramebuffer(this.mask.fbo); gl.deleteTexture(this.mask.tex); this.stats.gpuBytes -= this.mask.w * this.mask.h; }
    const tex = gl.createTexture(), fbo = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R8, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    this.mask = { fbo, tex, w, h };
    this.stats.gpuBytes += w * h;
    return this.mask;
  }

  /**
   * Um quadro. `alpha` &lt; 1 na passagem para o globo (o globo já está desenhado por baixo). `bigOnly`: de longe, sem capim nem flor.
   */
  draw(cam: ViewCamera, w: number, h: number, chunks: readonly ChunkDraw[], alpha: number, bigOnly: boolean, animals: SpriteList, shadows: SpriteList, effects: SpriteList | null = null, decals: SpriteList | null = null, soft: SpriteList | null = null): void {
    const gl = this.gl, F = cam.frame();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(true);
    if (alpha < 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); } else gl.disable(gl.BLEND);
    this.stats.chunks = 0; this.stats.sprites = 0; this.stats.drawCalls = 0;
    // 1. Chão.
    gl.useProgram(this.ground);
    const u = this.gu;
    this.flatUniforms(u, cam, w, h);
    const m = cam.rotationMatrix(), t = this.toView;
    t[0] = m[0] as number; t[1] = m[3] as number; t[2] = m[6] as number; t[3] = m[1] as number; t[4] = m[4] as number; t[5] = m[7] as number; t[6] = m[2] as number; t[7] = m[5] as number; t[8] = m[8] as number;
    gl.uniformMatrix3fv(u.uToView ?? null, false, t);
    gl.uniform1f(u.uRadius ?? null, cam.radius());
    gl.uniform1f(u.uMorph ?? null, F.t);
    gl.uniform1f(u.uAlpha ?? null, alpha);
    gl.uniform3f(u.uGrade ?? null, this.grade[0], this.grade[1], this.grade[2]);
    gl.uniform1i(u.uTex ?? null, 0);
    gl.activeTexture(gl.TEXTURE0);
    for (const it of chunks) {
      const tex = it.c.tex[it.level];
      if (!tex) continue;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform4f(u.uPlace ?? null, it.place[0], it.place[1], it.place[2], it.place[3]);
      gl.bindVertexArray(it.c.vao);
      gl.drawElements(gl.TRIANGLES, (GRID - 1) * (GRID - 1) * 6, gl.UNSIGNED_SHORT, 0);
      this.stats.chunks++; this.stats.drawCalls++;
    }
    gl.disable(gl.BLEND);
    if (!this.atlas) { gl.bindVertexArray(null); return; }
    const lod = F.s >= 0.75 ? 0 : F.s >= 0.375 ? 1 : 2;
    gl.useProgram(this.sprite);
    const su = this.su;
    this.flatUniforms(su, cam, w, h);
    gl.uniform1f(su.uScale ?? null, F.s);
    gl.uniform3f(su.uGrade ?? null, this.grade[0], this.grade[1], this.grade[2]);
    gl.uniform1i(su.uAtlas ?? null, 0);
    gl.uniform1i(su.uLod ?? null, lod);
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);
    const perChunk = (list: (c: GpuChunk) => { i: Instances | null; n: number }): void => {
      gl.uniform1i(su.uMode ?? null, 0);
      for (const it of chunks) {
        if (!it.c.tex[it.level]) continue;
        const { i, n } = list(it.c);
        if (!i || n <= 0) continue;
        gl.uniform4f(su.uPlace ?? null, it.place[0], it.place[1], it.place[2], it.place[3]);
        gl.uniform2f(su.uOrigin ?? null, it.c.origin[0], it.c.origin[1]);
        gl.uniform2fv(su.uCorner ?? null, it.corner);
        gl.bindVertexArray(i.vao);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
        this.stats.sprites += n; this.stats.drawCalls++;
      }
    };
    // 1b. Desenhos de chão (crateras), por cima do chão, na ordem em que vieram.
    if (decals?.count) {
      gl.uniform1i(su.uShadow ?? null, 0);
      gl.uniform1f(su.uFade ?? null, alpha);
      gl.uniform1i(su.uMode ?? null, 1);
      this.drawDynamic(this.decalDyn, decals);
    }
    // 2. Sombras: máscara, e o chão escurecido uma vez.
    const mk = this.ensureMask(w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, mk.fbo);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1i(su.uShadow ?? null, 1);
    gl.uniform1f(su.uFade ?? null, 1);
    perChunk((c) => ({ i: c.shadows, n: c.shadows?.count ?? 0 }));
    if (shadows.count) { gl.uniform1i(su.uMode ?? null, 1); this.drawDynamic(this.shadowDyn, shadows); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.useProgram(this.shade);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.DST_COLOR, gl.ZERO);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, mk.tex);
    gl.uniform1i(this.hu.uMask ?? null, 1);
    gl.uniform3f(this.hu.uMul ?? null, SHADOW_MUL[0], SHADOW_MUL[1], SHADOW_MUL[2]);
    gl.uniform1f(this.hu.uAlpha ?? null, alpha);
    gl.bindVertexArray(this.shadeVao);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.disable(gl.BLEND);
    // 3. Plantas e bichos, pela linha do pé.
    gl.useProgram(this.sprite);
    gl.uniform1i(su.uShadow ?? null, 0);
    gl.uniform1f(su.uFade ?? null, alpha);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clearDepth(1);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniform1i(su.uTall ?? null, animals.count ? 2 : 0);
    perChunk((c) => ({ i: c.plants, n: bigOnly ? c.big : c.plants?.count ?? 0 }));
    gl.uniform1i(su.uTall ?? null, 0);
    if (animals.count) {
      gl.uniform1i(su.uMode ?? null, 1);
      this.drawDynamic(this.dyn, animals);
      // De novo, só onde algo da frente (copa) cobriu o bicho: em xadrez, sem gravar profundidade.
      gl.depthFunc(gl.GREATER); gl.depthMask(false); gl.uniform1i(su.uGhost ?? null, 1);
      this.drawDynamic(this.dyn, animals);
      gl.uniform1i(su.uGhost ?? null, 0); gl.depthMask(true); gl.depthFunc(gl.LEQUAL);
      // As formas altas por último, pela linha do pé: tapam o bicho de trás (e o xadrez dele) e ficam atrás do da frente.
      gl.uniform1i(su.uTall ?? null, 1);
      perChunk((c) => ({ i: c.plants, n: c.big }));
      gl.uniform1i(su.uTall ?? null, 0);
    }
    // Efeitos (fogo, fumaça, explosão): os de chão ordenados pelo pé, os de cima na frente de tudo.
    if (effects?.count) { gl.uniform1i(su.uMode ?? null, 1); this.drawDynamic(this.fxDyn, effects); }
    gl.disable(gl.DEPTH_TEST);
    // 4. Fumaça difusa por cima de tudo, na ordem em que veio (a mais nova por cima).
    if (soft?.count) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1i(su.uSoft ?? null, 1);
      gl.uniform1i(su.uMode ?? null, 1);
      this.drawDynamic(this.softDyn, soft);
      gl.uniform1i(su.uSoft ?? null, 0);
      gl.disable(gl.BLEND);
    }
    gl.bindVertexArray(null);
  }

  private drawDynamic(d: Instances & { cap: number }, list: SpriteList): void {
    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, d.vbo);
    if (list.count > d.cap) {
      d.cap = Math.max(list.count, d.cap * 2);
      gl.bufferData(gl.ARRAY_BUFFER, d.cap * SPRITE_FLOATS * 4, gl.DYNAMIC_DRAW);
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, list.data, 0, list.count * SPRITE_FLOATS);
    gl.bindVertexArray(d.vao);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, list.count);
    this.stats.sprites += list.count; this.stats.drawCalls++;
  }

  /** Tempo de GPU de um desenho, para a medição. */
  measure(frames: number, draw: () => void): Promise<{ ms: number[]; method: string }> {
    return measureFrames(this.gl, frames, draw);
  }
}
