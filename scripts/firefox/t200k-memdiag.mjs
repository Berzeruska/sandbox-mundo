// Diagnóstico (não é critério): a memória sobe sem parar (vazamento) ou estabiliza (lixo ainda não recolhido)?
// Roda 4 blocos de 1.000 anos do RELÓGIO DO MUNDO (12.000 passos) no Máx, placas 100%, e mede o PSS depois de 20 s parado em 1×.
// Uso: node scripts/firefox/t200k-memdiag.mjs <saida.json> <pessoas>
import { start } from './wd.mjs';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const [out, nStr] = process.argv.slice(2);
const N = Number(nStr);
function pssMb() {
  const info = new Map();
  for (const p of readdirSync('/proc').filter((d) => /^\d+$/.test(d))) {
    try {
      const stat = readFileSync(`/proc/${p}/stat`, 'utf8');
      info.set(p, { ppid: Number(stat.slice(stat.lastIndexOf(')') + 2).split(' ')[1]), cmd: readFileSync(`/proc/${p}/cmdline`, 'utf8') });
    } catch { /* */ }
  }
  const set = new Set([...info].filter(([, v]) => v.cmd.includes('wdprof') && v.cmd.includes('firefox') && !v.cmd.includes('-contentproc')).map(([k]) => k));
  let grew = true;
  while (grew) { grew = false; for (const [k, v] of info) if (!set.has(k) && set.has(String(v.ppid))) { set.add(k); grew = true; } }
  let kb = 0;
  for (const p of set) { try { const m = readFileSync(`/proc/${p}/smaps_rollup`, 'utf8').match(/^Pss:\s+(\d+)/m); if (m) kb += Number(m[1]); } catch { /* */ } }
  return Math.round(kb / 1024);
}
const res = { N, at: new Date().toISOString(), blocks: [] };
const b = await start();
const exec = (s) => b.exec(s);
try {
  await b.go(`http://localhost:5299/?seed=terra&people=${N}&screen=0`);
  for (let i = 0; i < 240; i++) { await b.sleep(250); if (await exec('return !!(window.game && window.game.info && window.game.renderer && window.t200k)')) break; }
  await b.sleep(20000);
  res.start = pssMb();
  await exec('window.game.setPlateRate(1)');
  for (let k = 1; k <= 4; k++) {
    const t0 = await exec('return window.game.clock.tick');
    const w0 = Date.now();
    await exec('window.game.setSpeed("max")');
    for (let i = 0; i < 300; i++) { await b.sleep(1000); if ((await exec('return window.game.clock.tick')) - t0 >= 12000) break; }
    await exec('window.game.setSpeed(1)');
    const years = ((await exec('return window.game.clock.tick')) - t0) / 12;
    await b.sleep(20000);
    res.blocks.push({ years: Math.round(years), s: Math.round((Date.now() - w0) / 1000), mb: pssMb() });
    console.log(N, JSON.stringify(res.blocks.at(-1)));
  }
} catch (e) { res.error = String(e); console.error(e); }
writeFileSync(out, JSON.stringify(res, null, 1));
await b.quit();
