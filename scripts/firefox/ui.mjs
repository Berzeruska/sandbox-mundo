// Uso: node ui.mjs <saida-dir>: captura a interface com o menu aberto em cada aba (para conferir o tema e os ícones).
import { start } from './wd.mjs';
import { mkdirSync } from 'node:fs';
const [out] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const b = await start();
try {
  await b.go((process.env.GAME_URL ?? 'http://localhost:5199/') + '?seed=terra');
  for (let i = 0; i < 200; i++) { await b.sleep(250); if (await b.exec('return !!(window.game && window.game.info && window.game.renderer)')) break; }
  await b.sleep(2000);
  await b.exec("document.querySelector('.hud-menu').click()");
  await b.sleep(800);
  const n = await b.exec("return document.querySelectorAll('.hud-tab').length");
  for (let i = 0; i < n; i++) {
    await b.exec('document.querySelectorAll(".hud-tab")[arguments[0]].click()', [i]);
    await b.sleep(500);
    await b.shot(`${out}/aba${i}.png`);
  }
} catch (e) { console.error('ERRO', e); console.error(b.log().slice(-1500)); }
await b.quit();
