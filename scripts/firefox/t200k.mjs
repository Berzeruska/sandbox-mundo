// Teste das 200 mil (branch descartável): mede no Firefox real, na janela do compositor sem tela (wayland-9).
// Uso: node scripts/firefox/t200k.mjs <saida.json> <pessoas> [screen] [extra: far|near|long]
// Precisa do build de produção servido em :5299 (`npx vite build && npx vite preview --port 5299`).
import { start } from './wd.mjs';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const [out, nStr, screenStr = '0', ...extra] = process.argv.slice(2);
const N = Number(nStr);
const SCREEN = Number(screenStr);

/** Memória real (PSS, kB) de todos os processos do Firefox de teste (perfil em wdprof) e dos filhos. */
function pssMb() {
  const procs = readdirSync('/proc').filter((d) => /^\d+$/.test(d));
  const info = new Map();
  for (const p of procs) {
    try {
      const stat = readFileSync(`/proc/${p}/stat`, 'utf8');
      const ppid = Number(stat.slice(stat.lastIndexOf(')') + 2).split(' ')[1]);
      const cmd = readFileSync(`/proc/${p}/cmdline`, 'utf8');
      info.set(p, { ppid, cmd });
    } catch { /* processo sumiu */ }
  }
  const roots = [...info].filter(([, v]) => v.cmd.includes('wdprof') && v.cmd.includes('firefox') && !v.cmd.includes('-contentproc')).map(([k]) => k);
  const set = new Set(roots);
  let grew = true;
  while (grew) { grew = false; for (const [k, v] of info) if (!set.has(k) && set.has(String(v.ppid))) { set.add(k); grew = true; } }
  let kb = 0;
  for (const p of set) {
    try { const m = readFileSync(`/proc/${p}/smaps_rollup`, 'utf8').match(/^Pss:\s+(\d+)/m); if (m) kb += Number(m[1]); } catch { /* */ }
  }
  return { mb: kb / 1024, procs: set.size };
}

const res = { N, SCREEN, extra, at: new Date().toISOString() };
const b = await start();
const exec = (s) => b.exec(s);
const stats = () => b.async('const done = arguments[0]; window.t200k.stats().then(done);');
try {
  await b.go(`http://localhost:5299/?seed=terra&people=${N}&screen=${SCREEN}`);
  for (let i = 0; i < 240; i++) { await b.sleep(250); if (await exec('return !!(window.game && window.game.info && window.game.renderer && window.t200k)')) break; }
  for (let i = 0; i < 200 && N; i++) { await b.sleep(250); const a = await exec('return window.t200k.ack()'); if (a && a.people) { res.ack = a; break; } }
  res.isolated = await exec('return window.crossOriginIsolated');
  await b.sleep(3000);
  const speedRun = async (name, plates, speed, ms) => {
    await exec(`window.game.setPlateRate(${plates}); window.game.setSpeed(${JSON.stringify(speed)});`);
    await b.sleep(1500);
    await exec('window.t200k.reset()');
    const t0 = await exec('return [window.game.clock.tick, performance.now()]');
    await b.sleep(ms);
    const t1 = await exec('return [window.game.clock.tick, performance.now()]');
    const s = await stats();
    const ticksPerS = ((t1[0] - t0[0]) * 1000) / (t1[1] - t0[1]);
    res[name] = {
      ticksPerS, yearsPerS: ticksPerS / 12,
      peopleMsPerYear: s.peopleTicks ? (s.peopleMs / s.peopleTicks) * 12 : 0,
      worstPeopleTick: s.worstPeopleTick, worstBatch: s.worstBatch, maxLag: s.maxLag, lagEnd: s.clockTick - s.done, worstTick: s.worstTick, worstLoop: s.worstLoop, count: s.count, year: s.year,
    };
    console.log(name, JSON.stringify(res[name]));
  };
  if (extra.includes('long')) {
    await speedRun('max100a', 1, 'max', 20_000);
    res.memStart = pssMb();
    // ~1.000 anos no Máx, placas 100%
    await exec('window.game.setSpeed("max")');
    const y0 = (await stats()).year;
    for (let i = 0; i < 400; i++) { await b.sleep(2000); if ((await stats()).year - y0 >= 1000) break; }
    const s = await stats();
    res.long = { years: s.year - y0, count: s.count };
    await exec('window.game.setSpeed(1)');
    await b.sleep(5000);
    res.memEnd = pssMb();
  } else {
    await speedRun('x20p100', 1, 20, 20_000);
    res.mem = pssMb();
    await speedRun('maxp0', 0, 'max', 30_000);
    await speedRun('maxp100', 1, 'max', 30_000);
  }
  if (extra.includes('far')) {
    for (const speed of [1, 'max']) {
      await exec(`window.game.setPlateRate(1); window.game.setSpeed(${JSON.stringify(speed)}); window.t200k.reset(); window.t200k.far(3);`);
      let s;
      for (let i = 0; i < 300; i++) { await b.sleep(500); s = await stats(); if (s.farDone) break; }
      res['far_' + speed] = { farMs: s.farMs, worstSlice: s.farWorstSlice, result: s.farResult, wallMs: s.farEnded - s.farStarted, worstTick: s.worstTick, worstLoop: s.worstLoop };
      console.log('far', speed, JSON.stringify(res['far_' + speed]));
    }
  }
  if (extra.includes('near')) {
    await exec('window.game.setPlateRate(0); window.game.setSpeed(1); window.t200k.reset(); window.t200k.near(3);');
    let s;
    for (let i = 0; i < 400; i++) { await b.sleep(1000); s = await stats(); if (s.nearResult) break; }
    const d = await exec('return window.t200k.draw()');
    const sorted = (a) => a.slice().sort((x, y) => x - y);
    const med = (a) => (a.length ? sorted(a)[a.length >> 1] : 0);
    const mx = (a) => (a.length ? Math.max(...a) : 0);
    res.near = { result: s.nearResult, steps: s.nearMs.length, stepMed: med(s.nearMs), stepWorst: mx(s.nearMs), drawMed: med(d.drawMs), drawAvg: d.drawMs.reduce((a, b2) => a + b2, 0) / (d.drawMs.length || 1), drawWorst: mx(d.drawMs), gpuMed: med(d.gpuMs), gpuWorst: mx(d.gpuMs), gpuN: d.gpuMs.length, frames: d.drawMs.length };
    console.log('near', JSON.stringify(res.near));
  }
  if (SCREEN) {
    await exec('window.game.setPlateRate(0); window.game.setSpeed(1); window.t200k.reset(); window.t200k.screenOn();');
    await b.sleep(30_000);
    const s = await stats();
    const a = s.screenMs.slice().sort((x, y) => x - y);
    res.screen = { steps: a.length, med: a[a.length >> 1], worst: a[a.length - 1], worstTick: s.worstTick };
    console.log('screen', JSON.stringify(res.screen));
  }
} catch (e) { res.error = String(e); console.error(e); }
writeFileSync(out, JSON.stringify(res, null, 1));
await b.quit();
