// Medição do passo 7a: carrega o código do jogo pelo Vite (SSR) e mede atlas e tamanhos. Não escreve nada no projeto.
import { createServer } from '/home/berzerusk/Projetos/GodWarBox/sandbox-mundo/node_modules/vite/dist/node/index.js';
import { readFileSync, readdirSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { performance } from 'node:perf_hooks';
const ROOT = '/home/berzerusk/Projetos/GodWarBox/sandbox-mundo';
const vite = await createServer({ root: ROOT, server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
const A = await vite.ssrLoadModule('/src/pixel/atlas.ts');
const P = await vite.ssrLoadModule('/src/pixel/people-art.ts');
const W = await vite.ssrLoadModule('/src/pixel/war-art.ts');
const B = await vite.ssrLoadModule('/src/pixel/beasts.ts');
const PL = await vite.ssrLoadModule('/src/pixel/paint.ts');
const PK = await vite.ssrLoadModule('/src/pixel/plants.ts');

// 1. Atlas de hoje
let t0 = performance.now(); const atlas = A.buildAtlas(); const tAtlas = performance.now() - t0;
t0 = performance.now(); A.buildAtlas(); const tAtlas2 = performance.now() - t0;
const bytes = atlas.levels.reduce((s, l) => s + l.length, 0);
console.log(`ATLAS HOJE: ${atlas.width}x${atlas.height}, ${atlas.rects.length} desenhos, ${(bytes/2**20).toFixed(2)} MB nos 3 níveis, montagem ${tAtlas.toFixed(0)} ms (2ª vez ${tAtlas2.toFixed(0)} ms)`);
// área de cada família no atlas
const fam = (name, a, b) => { let n = 0, area = 0; for (let i = a; i < b; i++) { const r = atlas.rects[i]; if (r.w > 1 || r.h > 1) { n++; area += r.w * r.h; } } console.log(`  ${name}: ${n} desenhos, ${(area/1e3).toFixed(1)} mil px de arte`); };
fam('plantas', 0, A.SHADOW_BASE); fam('bichos', A.ANIMAL_BASE, A.STAIN); fam('povos', A.PEOPLE_BASE, A.WAR_BASE); fam('guerra', A.WAR_BASE, atlas.rects.length);

// conteúdo real (bbox dos pixels cheios)
function bbox(img) { let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.d[(y*img.w+x)*4+3] > 0) { x0 = Math.min(x0,x); x1 = Math.max(x1,x); y0 = Math.min(y0,y); y1 = Math.max(y1,y); } return { w: x1-x0+1, h: y1-y0+1, img: `${img.w}x${img.h}` }; }
const art = P.peopleArt();
const show = (n, img) => { const b = bbox(img); console.log(`  ${n}: imagem ${b.img}, conteúdo ${b.w}x${b.h}`); };
show('pessoa (parada)', art.list[art.person]);
for (let v = 0; v < 4; v++) show(`cabana ${v}`, art.list[art.hut + v]);
show('tenda', art.list[art.tent]);
const war = W.warArt(); show('soldado', war.list[war.soldier]); show('tanque', war.list[war.tank]);
show('cervo adulto parado', B.beastFrame('cervo', 'idle', false));
const bank = PL.plantBank(); let best = null;
bank.art.forEach((img, i) => { if (img && (!best || img.h > best.h)) best = img; });
show('planta mais alta do banco', best);
let pines = []; for (const [i, img] of bank.art.entries()) if (img) pines.push(img.h); console.log(`  alturas das plantas: máx ${Math.max(...pines)}, plantas com h≥30: ${pines.filter(h=>h>=30).length}`);

// 2. Humano base aprovado
function png(path) {
  const b = readFileSync(path); let o = 8, w = 0, h = 0, idat = [];
  while (o < b.length) { const len = b.readUInt32BE(o), type = b.toString('latin1', o+4, o+8), data = b.subarray(o+8, o+8+len); if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); if (data[8] !== 8 || data[9] !== 6 || data[12] !== 0) throw new Error('png fora do formato RGBA8'); } if (type === 'IDAT') idat.push(data); o += 12 + len; }
  const raw = inflateSync(Buffer.concat(idat)), out = new Uint8Array(w*h*4), bpp = 4, stride = w*4;
  for (let y = 0; y < h; y++) { const f = raw[y*(stride+1)]; for (let x = 0; x < stride; x++) { const v = raw[y*(stride+1)+1+x], a = x >= bpp ? out[y*stride+x-bpp] : 0, up = y ? out[(y-1)*stride+x] : 0, ul = y && x >= bpp ? out[(y-1)*stride+x-bpp] : 0; let p; if (f===0) p=0; else if (f===1) p=a; else if (f===2) p=up; else if (f===3) p=(a+up)>>1; else { const pa=Math.abs(up-ul), pb=Math.abs(a-ul), pc=Math.abs(a+up-2*ul); p = pa<=pb&&pa<=pc?a:pb<=pc?up:ul; } out[y*stride+x] = (v+p)&255; } }
  return { w, h, d: out };
}
const dir = `${ROOT}/assets/sprites/pessoas/humano-base/Idle/rotations`;
let hb = [];
for (const f of readdirSync(dir).sort()) { const img = png(`${dir}/${f}`); const b = bbox(img); let filled = 0; for (let i = 3; i < img.d.length; i += 4) if (img.d[i] > 0) filled++; hb.push({ f, ...b, filled }); }
console.log('HUMANO BASE (32x32):'); for (const r of hb) console.log(`  ${r.f.padEnd(16)} conteúdo ${r.w}x${r.h}, ${r.filled} px cheios`);
const H30 = Math.max(...hb.map(r => r.h)), W30 = Math.max(...hb.map(r => r.w)), F30 = hb.reduce((s, r) => s + r.filled, 0) / hb.length;

// 3. Memória do atlas de gente: mesmo empacotador de buildAtlas (prateleiras, largura 1024, múltiplos de 4, altura potência de 2, 3 níveis)
function pack(n, w, h) {
  const Wd = 1024, up = v => Math.ceil(v/4)*4; let x = 0, y = 0, row = 0;
  for (let i = 0; i < n; i++) { if (x + w > Wd) { x = 0; y += up(row+1); row = 0; } x += up(w+1); row = Math.max(row, h); }
  const H = 1 << Math.ceil(Math.log2(y + up(row+1)));
  return { H, bytes: Wd*H*4*(1 + 1/4 + 1/16) };
}
// tamanho da caixa de cada quadro em cada altura (a do base é 32x32 com ~H30 de conteúdo)
const sizes = { 9: [Math.ceil(32*9/H30), Math.ceil(32*9/H30)], 18: [Math.ceil(32*18/H30), Math.ceil(32*18/H30)], 30: [32, 32] };
const trim = { 9: [Math.ceil(W30*9/H30)+1, 10], 18: [Math.ceil(W30*18/H30)+1, 19], 30: [W30+1, H30+1] };
console.log(`CAIXAS: base ${H30} px de altura, ${W30} de largura máx; caixa cheia 9→${sizes[9]}, 18→${sizes[18]}, 30→${sizes[30]}; recortada 9→${trim[9]}, 18→${trim[18]}, 30→${trim[30]}`);
console.log('ATLAS DE GENTE (só gente; quadros = poses por direção, 8 direções; variações = roupa×cor×era×arma pré-pintadas):');
console.log('altura  quadros variações  imagens   atlas(1024 x H)  MB GPU (3 níveis)  montagem no Node');
for (const hpx of [9, 18, 30]) for (const fr of [4, 12]) for (const vars of [40, 200, 1000]) {
  const n = fr * 8 * vars, [w, h] = trim[hpx], r = pack(n, w, h);
  // custo de montar: copiar os pixels + reduzir 2 níveis, como buildAtlas
  let ms = NaN;
  if (r.H <= 32768) { const t = performance.now(); const data = new Uint8Array(1024*r.H*4); const src = new Uint8Array(w*h*4).fill(200); let x=0,y=0,row=0; const up=v=>Math.ceil(v/4)*4; for (let i=0;i<n;i++){ if (x+w>1024){x=0;y+=up(row+1);row=0;} for (let yy=0;yy<h;yy++) data.set(src.subarray(yy*w*4,(yy+1)*w*4), ((y+yy)*1024+x)*4); x+=up(w+1); row=Math.max(row,h);} ms = performance.now()-t; }
  console.log(`${String(hpx).padStart(4)} px ${String(fr).padStart(6)} ${String(vars).padStart(8)} ${String(n).padStart(8)}   1024 x ${String(r.H).padStart(6)}   ${(r.bytes/2**20).toFixed(1).padStart(8)}${r.H > 16384 ? ' (passa de 16384: não cabe numa textura)' : ''}   ${Number.isNaN(ms) ? '-' : ms.toFixed(0)+' ms (cópia)'}`);
}

// 4. Desenho: fragmentos por quadro. O shader roda em toda a caixa do quadro (descarta o transparente), então custa a área da caixa × s².
const screen = 1854*963;
console.log(`DESENHO (tela de medida ${screen} px; fragmentos = área da caixa × zoom²):`);
for (const hpx of [9, 18, 30]) {
  const [w, h] = trim[hpx], filled = F30 * (hpx/H30)**2;
  for (const s of [8, 4, 8*9/hpx, 2.4]) for (const N of [200, 1000, 3000]) {
    const frag = N * w * h * s * s, fill = N * filled * s * s;
    console.log(`  ${hpx} px, zoom ${s.toFixed(2)}, ${N} pessoas: caixa ${(frag/1e6).toFixed(2)} M frag = ${(frag/screen).toFixed(2)}× a tela; cheios ${(fill/screen).toFixed(2)}× a tela; pessoa com ${(hpx*s).toFixed(0)} px de tela; cabem ${Math.round(screen/(w*h*s*s))} caixas sem sobrepor`);
  }
}
await vite.close();
