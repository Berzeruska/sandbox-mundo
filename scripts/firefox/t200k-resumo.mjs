// Resumo da rodada do teste das 200 mil: aplica os limites de docs/testes/200mil-criterios.md (congelados) aos números.
// Uso: node scripts/firefox/t200k-resumo.mjs <pasta>   (escreve Markdown na saída padrão)
import { readFileSync, existsSync } from 'node:fs';
const D = process.argv[2];
const SIZES = [20000, 50000, 100000, 200000];
const MEM = { 20000: 12, 50000: 27, 100000: 52, 200000: 100 };
const MS_YEAR = { 20000: 3, 50000: 7.5, 100000: 15, 200000: 30 };
const MAX_RATIO = { 20000: 0.95, 50000: 0.9, 100000: 0.8, 200000: 0.67 };
const load = (f) => (existsSync(`${D}/${f}`) ? JSON.parse(readFileSync(`${D}/${f}`, 'utf8')) : null);
const runs = (n) => [1, 2, 3].map((r) => load(`n${n}-r${r}.json`)).filter(Boolean);
const med = (a) => { const s = a.filter((v) => Number.isFinite(v)).sort((x, y) => x - y); return s.length ? s[s.length >> 1] : NaN; };
const worst = (a) => Math.max(...a.filter((v) => Number.isFinite(v)));
const f = (v, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : '—');
const rows = [];
let failed = 0;
const row = (crit, value, limit, ok, note = '') => { if (ok === false) failed++; rows.push(`| ${crit} | ${value} | ${limit} | ${ok === null ? 'pendente' : ok ? 'aprovado' : '**reprovado**'} | ${note} |`); };
const base = runs(0);
const bMem = med(base.map((r) => r.mem?.mb));
const bMax0 = med(base.map((r) => r.maxp0?.yearsPerS));
const bMax1 = med(base.map((r) => r.maxp100?.yearsPerS));
const bTick = worst(base.flatMap((r) => [r.x20p100?.worstTick, r.maxp0?.worstTick, r.maxp100?.worstTick]));
for (const n of SIZES) {
  const rs = runs(n);
  const k = `${n / 1000} mil`;
  if (!rs.length) { row(`${k}: rodadas`, '0', '3', false, 'sem dados'); continue; }
  const mem = med(rs.map((r) => r.mem?.mb)) - bMem;
  row(`3.1 memória a mais, ${k}`, `${f(mem)} MB`, `≤ ${MEM[n]} MB`, mem <= MEM[n], `PSS do Firefox, mediana de ${rs.length} − sem pessoas (${f(bMem)} MB)`);
  const msy = med(rs.flatMap((r) => [r.x20p100?.peopleMsPerYear, r.maxp0?.peopleMsPerYear, r.maxp100?.peopleMsPerYear]));
  row(`3.2 custo por ano, ${k}`, `${f(msy, 2)} ms`, `≤ ${MS_YEAR[n]} ms`, msy <= MS_YEAR[n], 'no ajudante "vida e sociedade"');
  const m0 = med(rs.map((r) => r.maxp0?.yearsPerS)), m1 = med(rs.map((r) => r.maxp100?.yearsPerS));
  row(`3.2 Máx placas paradas, ${k}`, `${f(m0)} anos/s (${f((m0 / bMax0) * 100, 0)}%)`, `≥ ${MAX_RATIO[n] * 100}% de ${f(bMax0)}`, m0 / bMax0 >= MAX_RATIO[n]);
  const ok1 = m1 / bMax1 >= MAX_RATIO[n] && (n !== 200000 || m1 >= 10);
  row(`3.2 Máx placas 100%, ${k}`, `${f(m1)} anos/s (${f((m1 / bMax1) * 100, 0)}%)`, `≥ ${MAX_RATIO[n] * 100}% de ${f(bMax1)}${n === 200000 ? ' e ≥ 10' : ''}`, ok1);
  const wp = worst(rs.flatMap((r) => [r.x20p100?.worstPeopleTick, r.maxp0?.worstPeopleTick, r.maxp100?.worstPeopleTick]));
  row(`3.3 pior passo das pessoas, ${k}`, `${f(wp)} ms`, '≤ 16 ms', wp <= 16, `atraso máx. do ajudante: ${worst(rs.flatMap((r) => [r.x20p100?.maxLag, r.maxp100?.maxLag]))} passos`);
  const wt = worst(rs.flatMap((r) => [r.x20p100?.worstTick, r.maxp0?.worstTick, r.maxp100?.worstTick]));
  row(`3.3 pior passo inteiro do relógio, ${k}`, `${f(wt)} ms`, '≤ 16 ms', wt <= 16, `sem pessoas: ${f(bTick)} ms`);
}
// Batalhas e nível da tela (rodadas de 200 mil)
const big = runs(200000);
const nr = big.map((r) => r.near).filter(Boolean);
if (nr.length) {
  row('3.5 combate de perto por passo (mediana)', `${f(med(nr.map((x) => x.stepMed)), 2)} ms`, '≤ 4 ms', med(nr.map((x) => x.stepMed)) <= 4);
  row('3.5 combate de perto, pior passo', `${f(worst(nr.map((x) => x.stepWorst)), 2)} ms`, '≤ 8 ms', worst(nr.map((x) => x.stepWorst)) <= 8);
  row('3.5 tela: receber e desenhar 1.000 (média)', `${f(med(nr.map((x) => x.drawAvg)), 2)} ms`, '≤ 3 ms', med(nr.map((x) => x.drawAvg)) <= 3);
  row('3.5 tela: receber e desenhar, pior', `${f(worst(nr.map((x) => x.drawWorst)), 2)} ms`, '≤ 8 ms', worst(nr.map((x) => x.drawWorst)) <= 8);
  row('3.5 GPU com 1.000 retângulos', nr.some((x) => x.gpuN) ? `${f(worst(nr.map((x) => x.gpuWorst)), 2)} ms (só os retângulos)` : 'sem relógio da GPU', '≤ 8 ms (quadro inteiro)', null, 'precisa da tela');
}
for (const sp of ['1', 'max']) {
  const fr = big.map((r) => r['far_' + sp]).filter(Boolean);
  if (!fr.length) continue;
  row(`3.6 batalha de longe em ${sp}: worker total`, `${f(med(fr.map((x) => x.farMs)), 0)} ms`, '≤ 1.000 ms', med(fr.map((x) => x.farMs)) <= 1000, `na tela levou ${f(med(fr.map((x) => x.wallMs)) / 1000, 1)} s`);
  row(`3.6 batalha de longe em ${sp}: pior fatia`, `${f(worst(fr.map((x) => x.worstSlice)), 2)} ms`, '≤ 8 ms', worst(fr.map((x) => x.worstSlice)) <= 8);
}
const sc = big.map((r) => r.screen).filter(Boolean);
if (sc.length) {
  row('3.4 rotina de 2.000 por passo (mediana)', `${f(med(sc.map((x) => x.med)), 2)} ms`, '≤ 2 ms', med(sc.map((x) => x.med)) <= 2);
  row('3.4 rotina de 2.000, pior passo', `${f(worst(sc.map((x) => x.worst)), 2)} ms`, '≤ 8 ms', worst(sc.map((x) => x.worst)) <= 8);
}
const results = new Set(big.flatMap((r) => [r.far_1?.result, r.far_max?.result, r.near?.result]).filter(Boolean));
row('3.7 mesmo resultado (longe 1×, longe Máx, perto; 3 rodadas)', [...results].join(' / '), 'um só', results.size === 1, 'vencedor:vivos lado 0:vivos lado 1:passos');
const lg = load('n200000-long.json');
if (lg?.memStart && lg?.memEnd) {
  const grow = (lg.memEnd.mb - lg.memStart.mb) / Math.max(1, lg.memStart.mb - bMem);
  row('3.1 sem vazamento (1.000 anos, 200 mil)', `${f(grow * 100, 0)}% (${f(lg.memStart.mb - bMem)} → ${f(lg.memEnd.mb - bMem)} MB a mais; ${lg.long?.years} anos)`, '≤ 10%', grow <= 0.1);
}
// "Medir desempenho" com e sem pessoas
const bench = (n) => [1, 2, 3].map((r) => `${D}/bench-n${n}-r${r}.txt`).filter(existsSync).map((p) => readFileSync(p, 'utf8'));
const tela = (txt) => { const m = new Map(); for (const l of txt.split('\n')) { const x = l.match(/^(\S.+?)\s{2,}(\d+)\s+(\d+)\s+(\d+) ms\s+(\d+)\s+([\d.]+)\/(\d+)/); if (x) m.set(x[1].trim(), +x[6]); } return m; };
const b0 = bench(0).map(tela), b1 = bench(200000).map(tela);
if (b0.length && b1.length) {
  let worstDelta = -Infinity, at = '';
  for (const name of b0[0].keys()) { const d = med(b1.map((m) => m.get(name))) - med(b0.map((m) => m.get(name))); if (d > worstDelta) { worstDelta = d; at = name; } }
  row('3.3 trabalho da tela por quadro, a mais', `${f(worstDelta, 2)} ms (pior cenário: ${at})`, '≤ 1 ms', worstDelta <= 1);
  const recOf = (n) => bench(n).flatMap((t) => [...t.matchAll(/pior (\d+) ms · relógio esperou (\d+) ms/g)].map((x) => +x[1]));
  const stOf = (n) => bench(n).flatMap((t) => [...t.matchAll(/travadas da data no cenário: (\d+)/g)].map((x) => +x[1]));
  const rec = bench(200000).flatMap((t) => [...t.matchAll(/pior (\d+) ms · relógio esperou (\d+) ms/g)].map((x) => [+x[1], +x[2]]));
  const rw = Math.max(...rec.map((x) => x[0])), wait = Math.max(...rec.map((x) => x[1]));
  row('3.3 recomposição com 200 mil', `pior ${rw} ms, relógio esperou ${wait} ms`, '≤ 1.000 ms e 0 ms', rw <= 1000 && wait === 0, `sem pessoas: pior ${Math.max(...recOf(0))} ms`);
  const st = bench(200000).flatMap((t) => [...t.matchAll(/travadas da data no cenário: (\d+)/g)].map((x) => +x[1]));
  row('3.3 travadas da data', `${Math.max(...st)} (pior cenário)`, '0', Math.max(...st) === 0, `sem pessoas: ${Math.max(...stOf(0))}`);
}
row('3.3/3.4/3.5 fps médio, mínimo, pior quadro, quadros > 50 ms', '—', '60, ≥ 50, ≤ 50 ms, 0', null, 'precisa da tela: `npm run t200k:tela`');
console.log(`# Resumo da rodada (${D})\n\nObrigatórios reprovados: **${failed}**${failed ? ' → PARAR' : ''}\n\n| Critério | Medido | Limite | Resultado | Nota |\n|---|---|---|---|---|\n${rows.join('\n')}`);
