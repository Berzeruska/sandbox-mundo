/**
 * Genética dos povos (M5, sistema próprio de `docs/02-marcos.md`). Cada povo guarda um banco de genes: a frequência de um alelo em cada
 * gene. Regra do usuário: **a cor não define capacidade** — a cor da pele, o sexo, as capacidades e as doenças são genes à parte,
 * sorteados cada um sozinho; nenhum depende do outro. A simulação não guarda pessoas: o líder, o chefe e as pessoas que a tela desenha
 * são sorteados do banco do povo deles.
 */
import type { Rng } from '../core/rng';
import { GENETICS as G } from '../data/genetics';

/** Genes do banco (frequência do alelo "escuro", "alto" ou "doente", 0–1). */
export const Gene = { SkinA: 0, SkinB: 1, Strength: 2, War: 3, Leadership: 4, Intellect: 5, Disease: 6 } as const;
export type Gene = (typeof Gene)[keyof typeof Gene];
export const GENE_COUNT = 7;
export const CAPABILITIES = ['força', 'guerra', 'liderança', 'intelecto'] as const;

/** Uma pessoa sorteada: dois alelos de cada gene (0, 1 ou 2 cópias do alelo marcado). */
export interface Person {
  /** Cópias do alelo escuro nos dois genes da pele (0–4): 0 branco, 2 pardo, 4 preto. */
  dark: number;
  female: boolean;
  /** Capacidades 0–1 (cópias / 2) na ordem de `CAPABILITIES`. */
  capability: [number, number, number, number];
  /** Doença hereditária recessiva: só com as duas cópias. */
  sick: boolean;
  carrier: boolean;
}

export type GenePool = Float32Array;

export function newPool(rng: Rng): GenePool {
  const p = new Float32Array(GENE_COUNT);
  // Cada povo do começo tem a pele dele (variada no mundo); as capacidades começam perto do meio em todos; a doença é rara.
  const skin = G.skinMin + rng.next() * (G.skinMax - G.skinMin);
  p[Gene.SkinA] = clamp(skin + (rng.next() - 0.5) * 0.1);
  p[Gene.SkinB] = clamp(skin + (rng.next() - 0.5) * 0.1);
  for (const g of [Gene.Strength, Gene.War, Gene.Leadership, Gene.Intellect]) p[g] = clamp(0.5 + (rng.next() - 0.5) * G.capSpread);
  p[Gene.Disease] = G.diseaseStart * (0.5 + rng.next());
  return p;
}

/** Duas cópias de um gene sorteadas pela frequência (cada cópia sozinha). */
function copies(f: number, rng: Rng): number {
  return (rng.next() < f ? 1 : 0) + (rng.next() < f ? 1 : 0);
}

/** Sorteia uma pessoa do banco: cada gene por si (a cor não entra em nada mais). */
export function draw(pool: GenePool, rng: Rng): Person {
  const dark = copies(pool[Gene.SkinA] as number, rng) + copies(pool[Gene.SkinB] as number, rng);
  const female = rng.next() < 0.5;
  const capability: [number, number, number, number] = [
    copies(pool[Gene.Strength] as number, rng) / 2, copies(pool[Gene.War] as number, rng) / 2,
    copies(pool[Gene.Leadership] as number, rng) / 2, copies(pool[Gene.Intellect] as number, rng) / 2,
  ];
  const d = copies(pool[Gene.Disease] as number, rng);
  return { dark, female, capability, sick: d === 2, carrier: d === 1 };
}

/** Um filho de dois pais conhecidos: de cada gene, uma cópia de cada pai (metade de chance de cada uma). `a`, `b`: cópias de cada pai (0–2). */
export function childCopies(a: number, b: number, rng: Rng): number {
  const fromA = a === 2 ? 1 : a === 0 ? 0 : rng.next() < 0.5 ? 1 : 0, fromB = b === 2 ? 1 : b === 0 ? 0 : rng.next() < 0.5 ? 1 : 0;
  return fromA + fromB;
}

/** A pele do filho a partir das cópias escuras dos pais em cada um dos dois genes (`[geneA, geneB]`). */
export function childSkin(mother: readonly [number, number], father: readonly [number, number], rng: Rng): number {
  return childCopies(mother[0], father[0], rng) + childCopies(mother[1], father[1], rng);
}

/** Nome do tom de pele pelas cópias escuras (0–4). */
export function skinName(dark: number): string {
  return ['branco', 'claro', 'pardo', 'moreno', 'preto'][Math.max(0, Math.min(4, dark))] as string;
}

/** Deriva genética (povo pequeno muda as frequências ao acaso) num passo de `years` anos com `pop` pessoas. Sem seleção pela cor. */
export function drift(pool: GenePool, pop: number, years: number, rng: Rng): void {
  const gens = years / G.generation, n = Math.max(2, pop) * 2;
  for (let g = 0; g < GENE_COUNT; g++) {
    const f = pool[g] as number, sd = Math.sqrt((f * (1 - f) * gens) / n);
    // Soma de 3 sorteios ≈ normal (sem Math.random: o gerador com semente).
    const z = (rng.next() + rng.next() + rng.next() - 1.5) * 2;
    pool[g] = clamp(f + z * sd);
  }
  // A doença em dose dupla tira gente: o alelo cai devagar (seleção só contra a doença).
  const q = pool[Gene.Disease] as number;
  pool[Gene.Disease] = clamp(q - (q * q * G.diseaseCost * gens) / (1 + q));
}

/** Mistura (gente que vai e vem entre povos): `a` recebe a fração `m` do banco de `b`. */
export function mix(a: GenePool, b: GenePool, m: number): void {
  for (let g = 0; g < GENE_COUNT; g++) a[g] = (a[g] as number) * (1 - m) + (b[g] as number) * m;
}

/** O banco de quem sai para fundar outro povo: o mesmo, com a deriva dos poucos que foram (efeito fundador). */
export function founders(pool: GenePool, pop: number, rng: Rng): GenePool {
  const p = new Float32Array(pool);
  drift(p, pop, G.generation, rng);
  return p;
}

/** Pele média do povo (0 branco – 1 preto). */
export function meanSkin(pool: GenePool): number {
  return ((pool[Gene.SkinA] as number) + (pool[Gene.SkinB] as number)) / 2;
}

function clamp(v: number): number {
  return v < 0.001 ? 0.001 : v > 0.999 ? 0.999 : v;
}
