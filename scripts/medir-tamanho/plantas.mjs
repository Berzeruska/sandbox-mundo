import { createServer } from '/home/berzerusk/Projetos/GodWarBox/sandbox-mundo/node_modules/vite/dist/node/index.js';
const vite = await createServer({ root: '/home/berzerusk/Projetos/GodWarBox/sandbox-mundo', server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
const PK = await vite.ssrLoadModule('/src/pixel/plants.ts');
for (const k of ['pine', 'oak', 'acacia', 'tropical', 'palm', 'shrub', 'pillar', 'mesa']) {
  const s = [0,1,2].map(v => { const b = PK.plantArt(k, 'adult', v).bounds(); return `${b.x1-b.x0+1}x${b.y1-b.y0+1}`; });
  console.log(k.padEnd(9), 'adulta (3 variantes):', s.join(' '));
}
await vite.close();
