// Uso: node probe.mjs '<js assíncrono que devolve um valor>' — abre o jogo, roda o trecho e imprime o resultado (depuração).
import { start } from './wd.mjs';
import { readFileSync } from 'node:fs';
const page = readFileSync(new URL('./page.js', import.meta.url), 'utf8');
const b = await start();
try {
  await b.go((process.env.GAME_URL ?? 'http://localhost:5199/') + '?seed=terra');
  for (let i = 0; i < 200; i++) { await b.sleep(250); if (await b.exec('return !!(window.game && window.game.info && window.game.renderer)')) break; }
  await b.sleep(1500);
  await b.exec(page);
  await b.async('const done = arguments[arguments.length-1]; T.init().then(done)');
  const r = await b.async('const done = arguments[arguments.length-1]; (async()=>{' + process.argv[2] + '})().then((v)=>done(JSON.stringify(v)), e=>done("ERR "+e))');
  console.log(r);
} finally { await b.quit(); }
