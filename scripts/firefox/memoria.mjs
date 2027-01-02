// Memória do jogo (tarefa 0.2 da fatia; resultado em docs/testes/bloco0-memoria.md).
// Mede no Firefox real, na janela do compositor sem tela (wayland-9), a memória do PROCESSO DA PÁGINA do jogo: a página e os
// ajudantes (os workers rodam dentro dele), sem o resto do Firefox. Antes de cada medida: jogo pausado e coleta de lixo forçada
// (`minimizeMemoryUsage`, o botão "Minimize memory usage" do about:memory, que chega aos processos filhos e aos workers), repetida
// até duas leituras seguidas ficarem a menos de 2% uma da outra. O processo principal do Firefox (onde fica a GPU quando não há
// processo próprio de GPU) e o Firefox inteiro saem em linhas à parte, só para comparar com o número antigo (1.242 MB sem pessoas).
//
// Uso: node scripts/firefox/memoria.mjs <saida-sem-extensão> [--preliminar] [--curto]
//   --preliminar  marca "preliminar, máquina ocupada" (com o Firefox do usuário aberto o PSS reparte bibliotecas e lê baixo)
//   --curto       1 bloco de 250 anos em vez de 4 de 1.000
// Precisa do build de MEDIÇÃO em :5299 (o `passo-oficial.sh` faz tudo; `SO_MEMORIA=1` roda só esta parte).
import { start } from './wd.mjs';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const out = args.find((a) => !a.startsWith('--'));
if (!out) { console.error('uso: node scripts/firefox/memoria.mjs <saida> [--preliminar] [--curto]'); process.exit(2); }
const PRELIM = args.includes('--preliminar');
const SHORT = args.includes('--curto');
const URL = process.env.URL ?? 'http://localhost:5299/?seed=terra';
const META_MB = 400;
const BLOCKS = SHORT ? [250] : [1000, 1000, 1000, 1000];
const TICKS_PER_YEAR = 12;

/** PSS e USS (MB) de um processo, de /proc/<pid>/smaps_rollup. */
function procMb(pid) {
  try {
    const s = readFileSync(`/proc/${pid}/smaps_rollup`, 'utf8');
    const kb = (k) => Number(s.match(new RegExp(`^${k}:\\s+(\\d+)`, 'm'))?.[1] ?? 0);
    return { pss: Math.round(kb('Pss') / 1024), uss: Math.round((kb('Private_Clean') + kb('Private_Dirty')) / 1024) };
  } catch { return { pss: 0, uss: 0 }; }
}
/** PSS (MB) do Firefox de teste inteiro: o processo principal e todos os descendentes. */
function firefoxPss(parent) {
  const kids = new Map();
  for (const p of readdirSync('/proc').filter((d) => /^\d+$/.test(d))) {
    try { const st = readFileSync(`/proc/${p}/stat`, 'utf8'); kids.set(p, st.slice(st.lastIndexOf(')') + 2).split(' ')[1]); } catch { /* */ }
  }
  const set = new Set([String(parent)]);
  let grew = true;
  while (grew) { grew = false; for (const [k, pp] of kids) if (!set.has(k) && set.has(pp)) { set.add(k); grew = true; } }
  let mb = 0;
  for (const p of set) mb += procMb(p).pss;
  return mb;
}

const res = { at: new Date().toISOString(), url: URL, meta: META_MB, preliminar: PRELIM, curto: SHORT,
  aviso: PRELIM ? 'PRELIMINAR, MÁQUINA OCUPADA: não vale como oficial' : 'oficial (máquina livre)', rows: [] };
let b = null;
try {
  b = await start({ system: true });
  const exec = (s) => b.exec(s);
  /** Roda `body` (corpo de função assíncrona; `done(x)` devolve) no contexto de sistema e volta para a página. */
  const chrome = async (body) => {
    await b.context('chrome');
    try { return await b.async(`const done = arguments[0]; (async () => { ${body} })().catch((e) => done({ error: String(e) }));`); }
    finally { await b.context('content'); }
  };
  const pids = () => chrome(`const w = Services.wm.getMostRecentWindow('navigator:browser');
    const info = await ChromeUtils.requestProcInfo();
    done({ game: w.gBrowser.selectedBrowser.browsingContext.currentWindowGlobal.osPid, parent: info.pid,
      gpu: info.children.find((c) => c.type === 'gpu')?.pid ?? null,
      gameType: info.children.find((c) => c.pid === w.gBrowser.selectedBrowser.browsingContext.currentWindowGlobal.osPid)?.type ?? '?' });`);
  const minimize = () => chrome(`const m = Cc['@mozilla.org/memory-reporter-manager;1'].getService(Ci.nsIMemoryReporterManager);
    m.minimizeMemoryUsage(() => setTimeout(() => done(true), 1500));`);
  /** Repartição pelos relatores de memória do Firefox (MB): partes do "explicit" do processo do jogo e a memória de WebGL de todos. */
  const reports = (gamePid) => chrome(`const m = Cc['@mozilla.org/memory-reporter-manager;1'].getService(Ci.nsIMemoryReporterManager);
    const part = {}; let webgl = 0, heapExplicit = 0, heapAllocated = 0; const tag = '(pid ${gamePid})';
    m.getReports((proc, path, kind, units, amount) => {
      if (units !== Ci.nsIMemoryReporter.UNITS_BYTES) return;
      if (/webgl|gfx\\/textures|gpu/i.test(path) && kind !== Ci.nsIMemoryReporter.KIND_HEAP && !path.startsWith('explicit/')) webgl += amount;
      if (proc.includes(tag) && path === 'heap-allocated') heapAllocated = amount;
      if (!proc.includes(tag) || !path.startsWith('explicit/')) return;
      if (kind === Ci.nsIMemoryReporter.KIND_HEAP) heapExplicit += amount;
      const k = path.startsWith('explicit/workers/') ? 'workers' : path.startsWith('explicit/window-objects/') ? 'pagina'
        : path.startsWith('explicit/js-non-window/') ? 'js-fora-da-pagina' : path.startsWith('explicit/heap-unclassified') ? 'sem-classe'
        : path.startsWith('explicit/gfx/') ? 'gfx' : 'outros';
      part[k] = (part[k] ?? 0) + amount;
    }, null, () => { if (heapAllocated > 0) part['sem-classe'] = Math.max(0, heapAllocated - heapExplicit); const mb = {}; for (const k in part) mb[k] = Math.round(part[k] / 1048576); done({ explicit: mb, webglMb: Math.round(webgl / 1048576) }); }, null, false);`);
  const measure = async (id, label, extra = {}) => {
    await exec('window.game.setSpeed(0)');
    await b.sleep(5000); // o ajudante da geologia termina o que já estava fazendo
    const p = await pids();
    const before = procMb(p.game);
    let last = before, converged = false;
    const readings = [];
    for (let i = 0; i < 10; i++) {
      await minimize();
      const now = procMb(p.game);
      readings.push(now.pss);
      const stable = Math.abs(now.pss - last.pss) <= 0.02 * Math.max(1, last.pss);
      last = now;
      if (i > 0 && stable) { converged = true; break; }
    }
    const rounds = readings.length;
    const rep = await reports(p.game);
    const gameData = await exec('return window.game.stats?.memoryMb ?? null');
    const row = { id, label, tick: await exec('return window.game.clock.tick'), pids: p, antesDaColeta: before, jogo: last, coletas: rounds, leituras: readings, convergiu: converged,
      explicit: rep.explicit ?? rep, webglMb: rep.webglMb ?? null, principal: procMb(p.parent), gpu: p.gpu ? procMb(p.gpu) : null,
      firefoxInteiro: firefoxPss(p.parent), dadosDoJogo: gameData, passou: last.pss <= META_MB, ...extra };
    res.rows.push(row);
    console.log(id, `${converged ? '' : '(SEM CONVERGIR) '}jogo PSS ${last.pss} MB (USS ${last.uss}; antes da coleta ${before.pss}) · Firefox inteiro ${row.firefoxInteiro} MB`);
    return row;
  };

  await b.go(URL);
  let ready = false;
  for (let i = 0; i < 480; i++) { await b.sleep(250); if (await exec('return !!(window.game && window.game.info && window.game.renderer)')) { ready = true; break; } }
  if (!ready) throw new Error('o jogo não abriu (window.game ausente: o build é o de medição, VITE_MEDIR=1?)');
  await b.sleep(SHORT ? 5000 : 20000);
  await measure('aberto', 'mundo novo, longe, pausado');
  // De perto na aldeia (carrega maquete e pixel): uma aldeia no centro da terra, câmera nela.
  await exec('const g = window.game; window.__zoom = g.camera.zoom; g.sim.life({ type: "people", op: "place", point: g.info.landCenter, radius: 0 }); g.camera.lookAt(g.info.landCenter); g.camera.setArtScale(4); g.requestDraw();');
  for (let i = 0; i < 80; i++) { await b.sleep(250); if (await exec('return (window.game.maquete?.pendingCount ?? 1) === 0')) break; }
  await exec('window.game.setSpeed(1)');
  await b.sleep(SHORT ? 5000 : 20000);
  await measure('perto', 'de perto na aldeia, depois de rodar em 1×');
  // Longe de novo; blocos de séculos no Máx com placas a 100% (o caso do bugs.md).
  await exec('const g = window.game; g.camera.zoom = window.__zoom; g.camera.cache = null; g.requestDraw(); g.setPlateRate(1);');
  let years = 0;
  for (const [k, y] of BLOCKS.entries()) {
    const t0 = await exec('return window.game.clock.tick');
    const w0 = Date.now();
    await exec('window.game.setSpeed("max")');
    for (let i = 0; i < 900; i++) { await b.sleep(1000); if ((await exec('return window.game.clock.tick')) - t0 >= y * TICKS_PER_YEAR) break; }
    years += ((await exec('return window.game.clock.tick')) - t0) / TICKS_PER_YEAR;
    await measure(`seculos-${k + 1}`, `depois de ${Math.round(years)} anos no Máx, placas 100%`, { segundos: Math.round((Date.now() - w0) / 1000) });
  }
} catch (e) { res.error = String(e); console.error(e); }
finally { if (b) await b.quit(); }

writeFileSync(out + '.json', JSON.stringify(res, null, 1));
const f = (x) => (x === null || x === undefined ? '—' : String(x));
const lines = [`# Memória do jogo (0.2) — ${res.aviso}`, '', `${res.at} · ${URL} · meta ≤ ${META_MB} MB (PSS do processo da página, com os ajudantes, depois da coleta forçada)`, '',
  '| situação | ano | jogo PSS | jogo USS | antes da coleta | coletas | página | workers | sem classe | WebGL (fora) | principal | Firefox inteiro | passou |',
  '|---|---|---|---|---|---|---|---|---|---|---|---|---|'];
for (const r of res.rows) {
  lines.push(`| ${r.label} | ${Math.round(r.tick / TICKS_PER_YEAR)} | ${r.jogo.pss} | ${r.jogo.uss} | ${r.antesDaColeta.pss} | ${r.coletas}${r.convergiu ? '' : ' **sem convergir**'} | ${f(r.explicit.pagina)} | ${f(r.explicit.workers)} | ${f(r.explicit['sem-classe'])} | ${f(r.webglMb)} | ${r.principal.pss} | ${r.firefoxInteiro} | ${r.passou ? 'sim' : '**NÃO**'} |`);
}
if (res.error) lines.push('', `**Erro:** ${res.error}`);
writeFileSync(out + '.md', lines.join('\n') + '\n');
if (res.error) process.exitCode = 1;
