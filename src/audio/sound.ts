/**
 * Som (M8, `docs/M8-especificacao.md`): tudo sintetizado no navegador (Web Audio), sem arquivo nem pacote. Vento de fundo de perto,
 * estalo do fogo pelo tanto de chama à vista, tiros e o ronco dos tanques nas batalhas à vista, estrondo de impacto, bomba, vulcão e
 * terremoto, trovão do raio. Só a tela usa: a simulação não sabe que existe som.
 *
 * Os navegadores só deixam tocar depois de um toque: `unlock()` vai no primeiro toque ou tecla. Desligado, nada é criado.
 */

/** O que está à vista neste quadro (0 a 1 cada), para os sons contínuos. */
export interface SoundScene {
  /** De perto (a vista em pixel à mostra): o vento. */
  near: number;
  /** Chama à vista (0 nenhuma, 1 muita). */
  fire: number;
  /** Batalha à vista (soldados atirando) e tanques. */
  battle: number;
  tanks: number;
}

/** Volumes de cada som (0 a 1) e quantos tiros por segundo numa batalha cheia. Faixas em `docs/calibrar.md` (Som). */
export const SOUND = { master: 0.6, wind: 0.12, fire: 0.25, shots: 0.22, tanks: 0.18, boom: 0.9, thunder: 0.7, shotsPerSecond: 9 } as const;

/** Volume de um evento pela distância: 1 no centro da tela, caindo até 0 a `reach` radianos; de longe tudo mais baixo. */
export function falloff(cosToCenter: number, near: number, reach = 0.35): number {
  const angle = Math.acos(Math.max(-1, Math.min(1, cosToCenter)));
  const d = Math.max(0, 1 - angle / reach);
  return d * d * (0.35 + 0.65 * near);
}

/** Gerador simples para o ruído e o acaso dos tiros (o som não precisa do gerador da simulação; nada aqui é estado do mundo). */
function lcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}

export class Sound {
  enabled = true;
  volume: number = SOUND.master;
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private loops: { wind: GainNode; fire: GainNode; tanks: GainNode } | null = null;
  private rnd = lcg(7);
  private shotDebt = 0;
  private last = 0;

  /** No primeiro toque ou tecla: cria o contexto de áudio e os sons contínuos (silenciosos até a cena pedir). */
  unlock(): void {
    if (this.ctx || !this.enabled) { void this.ctx?.resume(); return; }
    const AC = (globalThis as { AudioContext?: typeof AudioContext }).AudioContext;
    if (!AC) return;
    const ctx = new AC(), master = ctx.createGain();
    master.gain.value = this.volume;
    master.connect(ctx.destination);
    // 2 s de ruído branco, reaproveitado por todos os sons.
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0), r = lcg(1);
    for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
    this.ctx = ctx; this.master = master; this.noise = buf;
    const loop = (type: BiquadFilterType, freq: number, q: number): GainNode => {
      const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = buf; src.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
      src.connect(f).connect(g).connect(master); src.start();
      return g;
    };
    // Tanques: um ronco grave (dente de serra filtrado) que oscila devagar.
    const tanks = ctx.createGain(), osc = ctx.createOscillator(), lp = ctx.createBiquadFilter();
    osc.type = 'sawtooth'; osc.frequency.value = 38; lp.type = 'lowpass'; lp.frequency.value = 140; tanks.gain.value = 0;
    osc.connect(lp).connect(tanks).connect(master); osc.start();
    this.loops = { wind: loop('lowpass', 420, 0.7), fire: loop('bandpass', 1800, 0.9), tanks };
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    if (!this.ctx) return;
    if (on) void this.ctx.resume(); else void this.ctx.suspend();
  }

  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
  }

  /** A cada quadro: os sons contínuos seguem a cena, e os tiros saem em tempos desencontrados. */
  update(scene: SoundScene, now: number): void {
    const ctx = this.ctx, L = this.loops;
    if (!ctx || !L || !this.enabled) return;
    const dt = this.last ? Math.min(0.25, (now - this.last) / 1000) : 0;
    this.last = now;
    const t = ctx.currentTime;
    // O vento oscila devagar (rajadas); o fogo estala (o volume pula a cada quadro).
    L.wind.gain.setTargetAtTime(SOUND.wind * scene.near * (0.7 + 0.3 * Math.sin(now / 2300)), t, 0.4);
    L.fire.gain.setTargetAtTime(SOUND.fire * scene.fire * (0.5 + this.rnd() * 0.8), t, 0.03);
    L.tanks.gain.setTargetAtTime(SOUND.tanks * scene.tanks, t, 0.3);
    this.shotDebt += scene.battle * SOUND.shotsPerSecond * dt;
    while (this.shotDebt >= 1) { this.shotDebt -= 1; this.shot(scene.battle, t + this.rnd() * 0.1); }
  }

  /** Um estalo de ruído filtrado: curto e agudo (tiro) ou longo e grave (estrondo). */
  private burst(at: number, gain: number, seconds: number, type: BiquadFilterType, from: number, to: number): void {
    const ctx = this.ctx, master = this.master, buf = this.noise;
    if (!ctx || !master || !buf || gain <= 0.001) return;
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = buf; f.type = type;
    f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + seconds);
    g.gain.setValueAtTime(gain, at); g.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    src.connect(f).connect(g).connect(master);
    src.start(at, this.rnd() * 1.5, seconds + 0.05);
  }

  private shot(level: number, at: number): void { this.burst(at, SOUND.shots * (0.5 + this.rnd() * 0.5) * level, 0.09 + this.rnd() * 0.05, 'highpass', 1400, 600); }

  /** Estrondo (impacto, bomba, vulcão, terremoto): `power` 1 = normal; `level` pela distância (`falloff`). */
  boom(power: number, level: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.enabled || level <= 0) return;
    const t = ctx.currentTime, p = Math.min(2.5, power);
    this.burst(t, SOUND.boom * level * Math.min(1, 0.5 + p * 0.3), 1.2 + p * 0.6, 'lowpass', 900, 50);
    this.burst(t + 0.02, SOUND.boom * level * 0.5, 0.25, 'bandpass', 2500, 300);
  }

  /** Trovão do raio: um estalo e o ronco que rola por uns segundos. */
  thunder(level: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.enabled || level <= 0) return;
    const t = ctx.currentTime;
    this.burst(t, SOUND.thunder * level * 0.6, 0.15, 'highpass', 3000, 1200);
    for (let k = 0; k < 3; k++) this.burst(t + 0.1 + k * 0.5 + this.rnd() * 0.3, SOUND.thunder * level * (0.8 - k * 0.2), 1.4, 'lowpass', 500, 60);
  }
}
