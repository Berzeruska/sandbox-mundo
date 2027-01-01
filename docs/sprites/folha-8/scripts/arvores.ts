import { writeFileSync } from 'node:fs';
import { plantBank } from '/home/berzerusk/Projetos/GodWarBox/sandbox-mundo/src/pixel/paint';
import { PLANT_KINDS, PLANT_STATES, PLANT_VARIANTS } from '/home/berzerusk/Projetos/GodWarBox/sandbox-mundo/src/pixel/plants';
const b = plantBank(); const out: any[] = []; let i = 0;
for (const k of PLANT_KINDS) for (const s of PLANT_STATES) for (let v = 0; v < PLANT_VARIANTS; v++) {
  const a = b.art[i++]; if (s !== 'adult') continue;
  out.push({ k, v, w: a.w, h: a.h, ax: a.ax, ay: a.ay, d: Array.from(a.d as Uint8Array), sh: b.shadow[i-1] });
}
writeFileSync(process.argv[2], JSON.stringify(out));
