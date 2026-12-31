/**
 * Lua e sol (M8, pedido do usuário de 2026-10-18: "simples, só para dizer que tem"). De longe, uma lua cinza pequena orbitando o planeta
 * e um sol amarelo ao fundo, no lado de onde vem a luz do globo (`uLight` do `globe-renderer.ts`). Desenho em pixel, no canvas de cima;
 * o que fica atrás do globo é recortado pelo disco dele. Só leitura: nada disto mexe na simulação.
 */
import type { Camera } from './camera';

type V3 = [number, number, number];

/** Raio da órbita e da lua (em raios do planeta), inclinação da órbita e segundos de uma volta (tempo real, não o do mundo). */
export const MOON = { orbit: 2.3, radius: 0.12, tilt: 0.35, seconds: 90 } as const;
/** O sol: na direção da luz do globo (na tela), a tantos raios do centro, com este raio. */
export const SUN = { distance: 1.55, radius: 0.13 } as const;
/** A luz do globo, em coordenadas de visão (a mesma do shader). */
const LIGHT: V3 = [-0.42, 0.5, 0.76];

/** Posição da lua no mundo (raios do planeta) no tempo `t` (segundos): órbita circular inclinada. */
export function moonPosition(t: number): V3 {
  const a = (t / MOON.seconds) * Math.PI * 2, c = Math.cos(MOON.tilt), s = Math.sin(MOON.tilt);
  const x = Math.cos(a) * MOON.orbit, z = Math.sin(a) * MOON.orbit;
  return [x, -z * s, z * c];
}

/** Um disco em pixel (blocos de `px`), com o lado de `lx, ly` mais claro. */
function disc(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, px: number, base: string, lit: string, dark: string, lx: number, ly: number): void {
  const n = Math.max(2, Math.ceil(r / px));
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const dx = (i + 0.5) * px, dy = (j + 0.5) * px;
    if (dx * dx + dy * dy > r * r) continue;
    const shade = (dx * lx + dy * ly) / r;
    g.fillStyle = shade > 0.35 ? lit : shade < -0.45 ? dark : base;
    g.fillRect(Math.round(cx + i * px), Math.round(cy + j * px), Math.ceil(px), Math.ceil(px));
  }
}

/** Desenha o sol e a lua. `time` em segundos; só de longe (quem chama decide). */
export function drawSky(g: CanvasRenderingContext2D, cam: Camera, time: number, dpr: number): void {
  const R = cam.radius(), cx = cam.centerX(), cy = cam.centerY(), px = Math.max(2, Math.round(2 * dpr));
  g.save();
  // Recorte: tudo fora do disco do planeta (o que passa atrás dele some).
  g.beginPath();
  g.rect(0, 0, g.canvas.width, g.canvas.height);
  g.arc(cx, cy, R, 0, Math.PI * 2, true);
  g.clip('evenodd');
  // Sol: na direção da luz, com um halo em anéis.
  const ll = Math.hypot(LIGHT[0], LIGHT[1]), sx = cx + (LIGHT[0] / ll) * R * SUN.distance, sy = cy - (LIGHT[1] / ll) * R * SUN.distance;
  const sr = Math.max(10 * dpr, Math.min(R * SUN.radius, 70 * dpr));
  // Sempre dentro da tela, num canto do céu (com o globo grande, ele para na beira).
  const m = sr * 2.4;
  const ux = Math.max(m, Math.min(g.canvas.width - m, sx)), uy = Math.max(m, Math.min(g.canvas.height - m, sy));
  // Coroa opaca em pixel (laranja) e 8 raios curtos; o disco amarelo por cima.
  disc(g, ux, uy, sr * 1.16, px, '#f5a020', '#f5a020', '#f5a020', 0, 0);
  g.fillStyle = '#f5b030';
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2, r0 = sr * 1.3, r1 = sr * (k % 2 ? 1.55 : 1.75);
    for (let r = r0; r <= r1; r += px) g.fillRect(Math.round(ux + Math.cos(a) * r - px / 2), Math.round(uy + Math.sin(a) * r - px / 2), px, px);
  }
  disc(g, ux, uy, sr, px, '#ffd65a', '#fff2b0', '#f0b030', 0, 0);
  g.restore();
  // Lua: na frente do globo inteira; atrás, recortada pelo disco.
  const v = cam.worldToView(moonPosition(time)), mx = cx + v[0] * R, my = cy - v[1] * R, mr = R * MOON.radius;
  g.save();
  if (v[2] < 0) { g.beginPath(); g.rect(0, 0, g.canvas.width, g.canvas.height); g.arc(cx, cy, R, 0, Math.PI * 2, true); g.clip('evenodd'); }
  disc(g, mx, my, mr, px, '#9a9a94', '#c8c8c0', '#5e5e5a', LIGHT[0], -LIGHT[1]);
  // Duas crateras escuras.
  g.fillStyle = '#7c7c76';
  g.fillRect(Math.round(mx - mr * 0.35), Math.round(my - mr * 0.2), px * 2, px * 2);
  g.fillRect(Math.round(mx + mr * 0.2), Math.round(my + mr * 0.3), px, px);
  g.restore();
}
