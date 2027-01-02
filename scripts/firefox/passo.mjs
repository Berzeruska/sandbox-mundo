// Passo do relógio por parte (tarefa 0.1a da fatia; resultado em docs/testes/bloco0-passo-por-parte.md).
// Mede no Firefox real, na janela do compositor sem tela (wayland-9), quanto cada parte do passo (1 mês de mundo) custa:
// média, p95 e pior, em várias situações. Cada situação parte do mesmo mundo novo (página recarregada).
//
// Uso: node scripts/firefox/passo.mjs <saida-sem-extensão> [--preliminar] [--curto]
//   --preliminar  marca o resultado como "preliminar, máquina ocupada" (não vale como oficial)
//   --curto       durações curtas, só para provar que o roteiro funciona
// Precisa do build de MEDIÇÃO servido em :5299 (o `passo-oficial.sh` faz tudo):
//   VITE_MEDIR=1 vite build --outDir <fora do repositório> && vite preview --outDir <a mesma> --port 5299 --strictPort
import { start } from './wd.mjs';
import { writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const out = args.find((a) => !a.startsWith('--'));
if (!out) { console.error('uso: node scripts/firefox/passo.mjs <saida> [--preliminar] [--curto]'); process.exit(2); }
const PRELIM = args.includes('--preliminar');
const SHORT = args.includes('--curto');
const URL = process.env.URL ?? 'http://localhost:5299/?seed=terra';

/**
 * Situações. Hoje (antes da 0.3) as velocidades são 1×, 2×, 5×, 20× e Máx; o "4 anos/s" da fatia ainda não existe:
 * 5× (5 anos/s) é o mais perto. Máx com placas a 100% reproduz o teste das 200 mil (~178 ms sem pessoas).
 * `near`: câmera na aldeia (ritmo lento de perto: em 1×, 1 mês por segundo). Placas a 100% em todas (o pior caso).
 * Todas partem da mesma idade do mundo: o relógio anda no Máx até o passo WARM_TICK e só então vai para a velocidade da situação.
 * WARM_TICK fica pouco antes da 2ª recomposição aplicada (~passo 2131 no mundo `terra`, depois a cada ~815 passos), para todas
 * as situações pegarem ao menos uma. Durações (s): [aquecimento na velocidade da situação, medição] oficial / curta.
 */
const WARM_TICK = 2050;
const SITUATIONS = [
  { id: 'longe-max', label: 'longe, Máx (interno), placas 100%', speed: 'max', near: false, secs: [2, 60], short: [1, 12] },
  { id: 'longe-20x', label: 'longe, 20× (20 anos/s), placas 100%', speed: 20, near: false, secs: [2, 60], short: [1, 12] },
  { id: 'longe-5x', label: 'longe, 5× (5 anos/s; o mais perto de 4×), placas 100%', speed: 5, near: false, secs: [2, 90], short: [1, 20] },
  { id: 'longe-1x', label: 'longe, 1× (1 ano/s), placas 100%', speed: 1, near: false, secs: [2, 180], short: [1, 20] },
  { id: 'aldeia-1x', label: 'de perto na aldeia, 1× (1 mês/s), placas 100%', speed: 1, near: true, secs: [2, 600], short: [1, 150] },
  { id: 'aldeia-5x', label: 'de perto na aldeia, 5× (5 anos/s), placas 100%', speed: 5, near: true, secs: [2, 120], short: [1, 20] },
];

const res = { at: new Date().toISOString(), url: URL, preliminar: PRELIM, curto: SHORT, aviso: PRELIM ? 'PRELIMINAR, MÁQUINA OCUPADA: não vale como oficial' : 'oficial (máquina livre)', situations: [] };
let b = null;
try {
  b = await start();
  const exec = (s) => b.exec(s);
  const report = () => b.async(`const done = arguments[0];
    const ch = window.__pp; const t = setTimeout(() => done(null), 20000);
    ch.onmessage = (e) => { if (e.data && e.data.type === 'report') { clearTimeout(t); done(e.data); } };
    ch.postMessage({ cmd: 'report' });`);
  const cmd = (c) => exec(`window.__pp.postMessage({ cmd: ${JSON.stringify(c)} })`);
  for (const sit of SITUATIONS) {
    const [warm, secs] = SHORT ? sit.short : sit.secs;
    await b.go(URL);
    let ready = false;
    for (let i = 0; i < 480; i++) { await b.sleep(250); if (await exec('return !!(window.game && window.game.info && window.game.renderer)')) { ready = true; break; } }
    if (!ready) throw new Error('o jogo não abriu (window.game ausente: o build é o de medição, VITE_MEDIR=1?)');
    const isolated = await exec('return window.crossOriginIsolated');
    if (!isolated) throw new Error('página sem isolamento (crossOriginIsolated = false): a geologia rodaria dentro do passo e a medida não vale');
    await exec('window.__pp = new BroadcastChannel("passo-perfil")');
    await b.sleep(2000);
    // Uma aldeia no centro da terra (o mundo novo ainda não tem povos); de perto, a câmera vai até ela.
    await exec('const g = window.game; g.setSpeed(0); g.setPlateRate(1); g.sim.life({ type: "people", op: "place", point: g.info.landCenter, radius: 0 });');
    // Aquecimento até a mesma idade do mundo (Máx, longe), depois pausa.
    await exec('window.game.setSpeed("max")');
    for (let i = 0; i < 1200; i++) { await b.sleep(250); if ((await exec('return window.game.clock.tick')) >= WARM_TICK) break; }
    await exec('window.game.setSpeed(0)');
    await b.sleep(500);
    if (sit.near) {
      await exec('const g = window.game; g.camera.lookAt(g.info.landCenter); g.camera.setArtScale(4); g.requestDraw();');
      for (let i = 0; i < 40; i++) { await b.sleep(250); if (await exec('return (window.game.maquete?.pendingCount ?? 1) === 0 && window.game.slowPace === true')) break; }
    }
    await cmd('on');
    await exec(`window.game.setSpeed(${JSON.stringify(sit.speed)})`);
    await b.sleep(warm * 1000);
    await cmd('reset');
    const r0 = await report();
    await b.sleep(secs * 1000);
    const r1 = await report();
    const slowPace = await exec('return window.game.slowPace === true');
    await exec('window.game.setSpeed(0)');
    const row = {
      id: sit.id, label: sit.label, secs, isolated, slowPace,
      ticksStart: r0?.tick, ticksEnd: r1?.tick, yearStart: r0 ? r0.tick / 12 : null, yearEnd: r1 ? r1.tick / 12 : null,
      settlements: r1?.settlements, plateRate: r1?.plateRate, pace: r1?.pace, perTick: r1?.perTick, workerIsolated: r1?.isolated,
      recompApplied: r1?.summary?.applied.recompose ?? 0, climateApplied: r1?.summary?.applied.climate ?? 0,
      summary: r1?.summary ?? null,
    };
    if (sit.near && !slowPace) row.aviso = 'a câmera não ficou "de perto" (slowPace falso): a linha não vale como aldeia';
    res.situations.push(row);
    console.log(sit.id, 'passos', row.summary?.steps, 'pior', row.summary?.stepTotal.worst.toFixed(1), 'ms');
  }
} catch (e) { res.error = String(e && e.stack || e); console.error(e); }
finally { if (b) await b.quit(); }

writeFileSync(out + '.json', JSON.stringify(res, null, 1));
writeFileSync(out + '.md', toMarkdown(res));
console.log(res.error ? 'ERRO' : 'ok', out + '.json', out + '.md');
if (res.error) process.exitCode = 1;

function f(x) { return x === undefined || x === null ? '—' : x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2); }
function toMarkdown(r) {
  const L = [];
  L.push(`# Passo do relógio por parte — ${r.aviso}`, '', `Medido em ${r.at}, ${r.url}${r.curto ? ' (durações curtas)' : ''}.`, '');
  if (r.error) L.push(`**Erro:** ${r.error}`, '');
  for (const s of r.situations) {
    const m = s.summary;
    L.push(`## ${s.label}`, '');
    if (s.aviso) L.push(`**Aviso:** ${s.aviso}`, '');
    if (!m) { L.push('sem dados', ''); continue; }
    L.push(`${s.secs} s medidos; passo ${s.ticksStart} → ${s.ticksEnd} (ano ${f(s.yearStart)} → ${f(s.yearEnd)}); ${m.steps} passos (${m.droppedSteps} fora da memória); **recomposições aplicadas no passo: ${s.recompApplied}${s.recompApplied ? '' : ' (não observada)'}**; climas do motor aplicados: ${s.climateApplied}; ${s.settlements} povoados; placas ${s.plateRate * 100}%; ritmo ${f(s.pace)}; ajudante da geologia ${s.perTick ? 'NÃO (motor no passo)' : 'sim'}.`, '');
    L.push(`**Passo inteiro:** média ${f(m.stepTotal.mean)} ms, p95 ${f(m.stepTotal.p95)}, pior ${f(m.stepTotal.worst)}; passos > ${m.slowLimitMs} ms: ${m.slowSteps}${m.slowByPart.length ? ' (parte que mais pesou: ' + m.slowByPart.map((x) => `${x.id} ${x.count}`).join(', ') + ')' : ''}.`, '');
    L.push('"Passos em que rodou" = passos com tempo medido > 0 (o relógio do navegador anda em degraus de ~0,02 ms). Parte que não aparece = não observada.', '');
    L.push('| Parte | passos em que rodou | média (todos) | p95 (todos) | média (quando rodou) | p95 (quando rodou) | pior | % do tempo |', '|---|---|---|---|---|---|---|---|');
    for (const p of [...m.stepParts].sort((a, b2) => b2.all.worst - a.all.worst)) L.push(`| ${p.label} | ${p.ran.n} | ${f(p.all.mean)} | ${f(p.all.p95)} | ${f(p.ran.mean)} | ${f(p.ran.p95)} | ${f(p.all.worst)} | ${(p.share * 100).toFixed(1)} |`);
    L.push('', '**Piores passos** (ms; as partes que mais pesaram):', '');
    for (const w of m.worstSteps.slice(0, 5)) L.push(`- passo ${w.tick}: ${f(w.total)} = ${w.parts.map((p) => `${p.id} ${f(p.ms)}`).join(' + ')}`);
    L.push('', `**Fora do passo** (por volta do laço do relógio, ${m.loops} voltas): volta inteira média ${f(m.loopTotal.mean)} ms, p95 ${f(m.loopTotal.p95)}, pior ${f(m.loopTotal.worst)}; só o que não é passo: pior ${f(m.loopOutside.worst)}; passos por volta: média ${f(m.loopSteps.mean)}, pior ${f(m.loopSteps.worst)}.${m.holds ? ` Relógio esperando cada recomposição aplicada (tempo real): ${m.holds.n} vezes, média ${f(m.holds.mean)} ms, pior ${f(m.holds.worst)}.` : ''}`, '');
    if (m.loopParts.length) {
      L.push('| Parte | média | p95 | pior |', '|---|---|---|---|');
      for (const p of m.loopParts) L.push(`| ${p.label} | ${f(p.all.mean)} | ${f(p.all.p95)} | ${f(p.all.worst)} |`);
      L.push('');
    }
    if (m.messages.length) L.push(`Mensagens tratadas fora do laço (pior, ms): ${m.messages.slice(0, 6).map((x) => `${x.type} ${f(x.worst)} (${x.count}×)`).join('; ')}.`, '');
    if (m.helper.length) {
      L.push('No ajudante da geologia (não trava o passo; só se o relógio esperar):', '', '| Resultado | quantos | placas média/pior | clima média/pior | cores média/pior |', '|---|---|---|---|---|');
      for (const h of m.helper) L.push(`| ${h.kind} | ${h.plates.n} | ${f(h.plates.mean)} / ${f(h.plates.worst)} | ${f(h.climate.mean)} / ${f(h.climate.worst)} | ${f(h.colors.mean)} / ${f(h.colors.worst)} |`);
    } else L.push('Nenhum resultado do ajudante da geologia chegou nesta situação.');
    L.push('');
  }
  return L.join('\n') + '\n';
}
