// Uso: node burst.mjs <saida-dir> <cell> <scale> <size> <segundos,...>   (KIND=6 para fogo; padrão 8, meteoro)
// Solta um meteoro na célula, com o relógio em 1×, e captura a vista de perto nos instantes pedidos depois do impacto.
import { start } from './wd.mjs';
import { readFileSync, mkdirSync } from 'node:fs';
const [out, cellS, scaleS, sizeS, timesS] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const page = readFileSync(new URL('./page.js', import.meta.url), 'utf8');
const b = await start();
try {
  await b.go((process.env.GAME_URL ?? 'http://localhost:5199/') + '?seed=terra');
  for (let i = 0; i < 200; i++) { await b.sleep(250); if (await b.exec('return !!(window.game && window.game.info && window.game.renderer)')) break; }
  await b.sleep(1500);
  await b.exec(page);
  await b.async('const done = arguments[arguments.length-1]; T.init().then(done)');
  await b.exec('window.game.setSpeed(0)');
  await b.async('const done = arguments[arguments.length-1]; T.goto(arguments[0], arguments[1]).then(done)', [Number(cellS), Number(scaleS)]);
  await b.exec("document.querySelectorAll('.hud, .toasts').forEach(e=>e.style.visibility='hidden')");
  await b.exec('window.__t0 = 0; window.game.setSpeed(1); window.game.sim.triggerDisaster(arguments[2], T.point(arguments[0]), arguments[1]);', [Number(cellS), Number(sizeS), Number(process.env.KIND ?? 8)]);
  // Espera o clarão: o efeito de perto avisa pelo `fx.active` com bursts; usa o tempo da queda medido (até 6 s).
  const t0 = Date.now();
  for (let i = 0; i < (process.env.KIND && process.env.KIND !== '8' ? 0 : 600); i++) { await b.sleep(50); if (await b.exec('const f = window.game.maquete && window.game.maquete.fx; return !!(f && f.bursts && f.bursts.some(x => x.kind === "impact"))')) break; }
  const hit = Date.now();
  console.log('impacto depois de', hit - t0, 'ms');
  for (const s of timesS.split(',').map(Number)) {
    const wait = hit + s * 1000 - Date.now();
    if (wait > 0) await b.sleep(wait);
    await b.shot(`${out}/t${String(s).replace('.', '_')}.png`);
  }
} catch (e) { console.error('ERRO', e); console.error(b.log().slice(-1500)); }
await b.quit();
