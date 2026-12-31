import { describe, expect, it } from 'vitest';
import { createRng } from '../../src/core/rng';
import { childSkin, draw, drift, Gene, meanSkin, mix, newPool } from '../../src/world/genetics';

// Genética (M5; regra do usuário em `docs/02-marcos.md`): branco com branco dá branco, preto com preto dá preto, branco com preto dá
// pardo; sexo à parte; capacidades e doenças em genes à parte — a cor não define capacidade.
describe('genética (M5)', () => {
  it('cruzamentos da cor: branco × branco = branco, preto × preto = preto, branco × preto = pardo', () => {
    const r = createRng(1);
    for (let i = 0; i < 200; i++) {
      expect(childSkin([0, 0], [0, 0], r)).toBe(0);
      expect(childSkin([2, 2], [2, 2], r)).toBe(4);
      expect(childSkin([0, 0], [2, 2], r)).toBe(2);
    }
    // Pardo × pardo: dá de tudo (0 a 4), a média continua parda.
    const seen = new Set<number>();
    let sum = 0;
    for (let i = 0; i < 4000; i++) { const k = childSkin([1, 1], [1, 1], r); seen.add(k); sum += k; }
    expect(seen.size).toBe(5);
    expect(Math.abs(sum / 4000 - 2)).toBeLessThan(0.1);
  });

  it('a cor não define capacidade: povos de pele clara e escura com os mesmos genes de capacidade têm as mesmas capacidades', () => {
    const r = createRng(2), light = newPool(r), dark = new Float32Array(light);
    light[Gene.SkinA] = 0.03; light[Gene.SkinB] = 0.03; dark[Gene.SkinA] = 0.97; dark[Gene.SkinB] = 0.97;
    const mean = (p: Float32Array): number[] => { const m = [0, 0, 0, 0]; for (let i = 0; i < 20000; i++) draw(p, r).capability.forEach((v, k) => { m[k] = m[k]! + v; }); return m.map((v) => v / 20000); };
    const a = mean(light), b = mean(dark);
    for (let k = 0; k < 4; k++) expect(Math.abs(a[k]! - b[k]!)).toBeLessThan(0.015);
  });

  it('num povo misturado, a cor de cada pessoa não tem correlação com as capacidades nem com o sexo', () => {
    const r = createRng(3), p = newPool(r);
    p[Gene.SkinA] = 0.5; p[Gene.SkinB] = 0.5;
    const xs: number[] = [], ys: number[] = [], zs: number[] = [];
    for (let i = 0; i < 20000; i++) { const q = draw(p, r); xs.push(q.dark); ys.push(q.capability.reduce((a, b) => a + b, 0)); zs.push(q.female ? 1 : 0); }
    expect(Math.abs(corr(xs, ys))).toBeLessThan(0.03);
    expect(Math.abs(corr(xs, zs))).toBeLessThan(0.03);
    expect(Math.abs(zs.reduce((a, b) => a + b, 0) / zs.length - 0.5)).toBeLessThan(0.02);
  });

  it('doença recessiva: só fica doente quem tem as duas cópias; portador tem uma e não adoece', () => {
    const r = createRng(4), p = newPool(r);
    p[Gene.Disease] = 0.3;
    let sick = 0, carriers = 0;
    for (let i = 0; i < 20000; i++) { const q = draw(p, r); if (q.sick) { sick++; expect(q.carrier).toBe(false); } if (q.carrier) carriers++; }
    expect(Math.abs(sick / 20000 - 0.09)).toBeLessThan(0.01);
    expect(Math.abs(carriers / 20000 - 0.42)).toBeLessThan(0.015);
  });

  it('deriva sem direção na cor (nenhuma seleção pela cor) e a doença cai devagar', () => {
    const r = createRng(5);
    let before = 0, after = 0, d0 = 0, d1 = 0;
    for (let k = 0; k < 300; k++) {
      const p = newPool(r);
      before += meanSkin(p); d0 += p[Gene.Disease]!;
      for (let t = 0; t < 40; t++) drift(p, 150, 5, r);
      after += meanSkin(p); d1 += p[Gene.Disease]!;
    }
    expect(Math.abs(after - before) / 300).toBeLessThan(0.02);
    expect(d1).toBeLessThan(d0);
  });

  it('mistura aproxima os bancos de quem troca', () => {
    const r = createRng(6), a = newPool(r), b = newPool(r);
    a[Gene.SkinA] = 0.1; b[Gene.SkinA] = 0.9;
    for (let i = 0; i < 50; i++) { mix(a, b, 0.05); mix(b, a, 0.05); }
    expect(Math.abs(a[Gene.SkinA]! - b[Gene.SkinA]!)).toBeLessThan(0.1);
  });
});

function corr(x: number[], y: number[]): number {
  const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n;
  let sxy = 0, sx = 0, sy = 0;
  for (let i = 0; i < n; i++) { sxy += (x[i]! - mx) * (y[i]! - my); sx += (x[i]! - mx) ** 2; sy += (y[i]! - my) ** 2; }
  return sxy / Math.sqrt(sx * sy);
}
