/**
 * Lado da página do teste das 200 mil (branch descartável). `?people=N&screen=M` liga as pessoas no worker.
 * `window.t200k`: pedir números ao worker, começar as batalhas e desenhar os soldados de perto como
 * retângulos simples (um desenho em lote no WebGL2, sem sprites), medindo o trabalho da tela e a GPU.
 */
type Msg = { type: string; [k: string]: unknown };

export function startT200kPage(): void {
  const q = new URLSearchParams(location.search);
  const people = Number(q.get('people') ?? 0);
  const screen = Number(q.get('screen') ?? 0);
  const chan = new BroadcastChannel('t200k');
  // Ajudante "vida e sociedade" (o ano de todos), criado aqui porque o Vite não empacota worker dentro de worker.
  if (people) new Worker(new URL('./sim/t200k/people-worker.ts', import.meta.url), { type: 'module' });
  const waiters: Array<(m: Msg) => void> = [];
  let ack: Msg | null = null;
  let last: { x: Float32Array; y: Float32Array; state: Uint8Array; side: Uint8Array | null } | null = null;
  let recvMs: number[] = [];
  chan.onmessage = (e: MessageEvent<Msg>) => {
    const m = e.data;
    if (m.type === 'ack') ack = m;
    else if (m.type === 'pos') {
      const t = performance.now();
      last = m as unknown as typeof last;
      recvMs.push(performance.now() - t);
    } else waiters.shift()?.(m);
  };
  const timer = setInterval(() => {
    if (ack || (!people && !screen)) clearInterval(timer);
    else chan.postMessage({ cmd: 'config', people, screen });
  }, 300);

  // Desenho dos retângulos: só liga quando pedido (a batalha de perto ou a rotina da tela).
  let gl: WebGL2RenderingContext | null = null;
  let draw: (() => void) | null = null;
  const drawMs: number[] = [];
  const gpuMs: number[] = [];
  function setupDraw(): void {
    if (gl) return;
    const c = document.createElement('canvas');
    c.width = innerWidth; c.height = innerHeight;
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5';
    document.body.appendChild(c);
    const g = c.getContext('webgl2', { premultipliedAlpha: true, alpha: true });
    if (!g) return;
    gl = g;
    const sh = (type: number, src: string) => { const s = g.createShader(type) as WebGLShader; g.shaderSource(s, src); g.compileShader(s); return s; };
    const p = g.createProgram() as WebGLProgram;
    g.attachShader(p, sh(g.VERTEX_SHADER, `#version 300 es
in vec2 corner; in vec3 inst; uniform vec2 view;
out vec3 col;
void main(){ vec2 pos = inst.xy * 2.0 + corner * vec2(6.0, 12.0) + vec2(200.0, 100.0);
 col = inst.z < 0.5 ? vec3(0.3) : inst.z < 1.5 ? vec3(0.8,0.2,0.2) : vec3(0.2,0.3,0.9);
 gl_Position = vec4(pos / view * 2.0 - 1.0, 0.0, 1.0); gl_Position.y = -gl_Position.y; }`));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, `#version 300 es
precision mediump float; in vec3 col; out vec4 o; void main(){ o = vec4(col, 1.0); }`));
    g.linkProgram(p);
    g.useProgram(p);
    const vao = g.createVertexArray(); g.bindVertexArray(vao);
    const quad = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, quad);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW);
    const lc = g.getAttribLocation(p, 'corner'); g.enableVertexAttribArray(lc); g.vertexAttribPointer(lc, 2, g.FLOAT, false, 0, 0);
    const ib = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, ib);
    const li = g.getAttribLocation(p, 'inst'); g.enableVertexAttribArray(li); g.vertexAttribPointer(li, 3, g.FLOAT, false, 0, 0); g.vertexAttribDivisor(li, 1);
    g.uniform2f(g.getUniformLocation(p, 'view'), c.width, c.height);
    const timerExt = g.getExtension('EXT_disjoint_timer_query_webgl2') as { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number } | null;
    const pending: WebGLQuery[] = [];
    let inst = new Float32Array(0);
    draw = () => {
      const t = performance.now();
      const b = last;
      if (!b) return;
      const n = b.x.length;
      if (inst.length !== n * 3) inst = new Float32Array(n * 3);
      let k = 0;
      for (let i = 0; i < n; i++) {
        const s = b.state[i] as number;
        if (s === 0 && b.side) continue; // morto não aparece (o protótipo não deixa corpo)
        inst[k++] = b.x[i] as number; inst[k++] = b.y[i] as number; inst[k++] = b.side ? (b.side[i] as number) + 1 : 0;
      }
      g.viewport(0, 0, c.width, c.height);
      g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      g.bufferData(g.ARRAY_BUFFER, inst.subarray(0, k), g.STREAM_DRAW);
      let q: WebGLQuery | null = null;
      if (timerExt) { q = g.createQuery(); if (q) g.beginQuery(timerExt.TIME_ELAPSED_EXT, q); }
      g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, k / 3);
      if (timerExt && q) { g.endQuery(timerExt.TIME_ELAPSED_EXT); pending.push(q); }
      while (pending.length && g.getQueryParameter(pending[0] as WebGLQuery, g.QUERY_RESULT_AVAILABLE)) {
        const pq = pending.shift() as WebGLQuery;
        if (!g.getParameter(timerExt?.GPU_DISJOINT_EXT ?? 0)) gpuMs.push((g.getQueryParameter(pq, g.QUERY_RESULT) as number) / 1e6);
        g.deleteQuery(pq);
      }
      drawMs.push(performance.now() - t);
    };
    const frame = () => { draw?.(); requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
  }

  const ask = (cmd: string, extra: object = {}): Promise<Msg> => new Promise((res) => { waiters.push(res); chan.postMessage({ cmd, ...extra }); });
  if (q.get('t200kScreen')) addScreenButton(ask, () => { setupDraw(); chan.postMessage({ cmd: 'near', seed: 3 }); }, () => { setupDraw(); chan.postMessage({ cmd: 'screenOn' }); });
  (window as unknown as { t200k: object }).t200k = {
    ack: () => ack,
    stats: () => ask('stats'),
    reset: () => { chan.postMessage({ cmd: 'reset' }); drawMs.length = 0; gpuMs.length = 0; recvMs = []; },
    far: (seed = 3) => chan.postMessage({ cmd: 'far', seed }),
    near: (seed = 3) => { setupDraw(); chan.postMessage({ cmd: 'near', seed }); },
    screenOn: () => { setupDraw(); chan.postMessage({ cmd: 'screenOn' }); },
    draw: () => ({ drawMs: drawMs.slice(), gpuMs: gpuMs.slice(), recvMs: recvMs.slice() }),
  };
}

/**
 * Medição na tela real (o que o compositor sem tela não mede): quadros por segundo, mínimo por segundo,
 * pior quadro e quadros > 50 ms, na batalha de 1.000 de perto e na rotina de 2.000; depois o "Medir desempenho".
 */
function addScreenButton(ask: (cmd: string) => Promise<Msg>, near: () => void, screenOn: () => void): void {
  const btn = document.createElement('button');
  btn.textContent = 'Medir 200 mil na tela (≈ 12 min)';
  btn.style.cssText = 'position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:9;font-size:20px;padding:10px 18px';
  document.body.appendChild(btn);
  const game = () => (window as unknown as { game: { setSpeed(s: unknown): void; setPlateRate(r: number): void; runBenchmark(): Promise<void> } }).game;
  const frames = async (until: () => Promise<boolean>, maxMs: number): Promise<string> => {
    const t: number[] = [];
    const t0 = performance.now();
    let stop = false;
    const raf = (now: number) => { t.push(now); if (!stop) requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    while (performance.now() - t0 < maxMs && !(await until())) await new Promise((r) => setTimeout(r, 1000));
    stop = true;
    const dts = t.slice(1).map((v, i) => v - (t[i] as number));
    const dur = ((t[t.length - 1] as number) - (t[0] as number)) / 1000;
    let minFps = Infinity;
    for (let s = (t[0] as number); s + 1000 <= (t[t.length - 1] as number); s += 1000) minFps = Math.min(minFps, t.filter((v) => v >= s && v < s + 1000).length);
    return `fps médio ${(dts.length / dur).toFixed(1)} · mínimo ${minFps} · pior quadro ${Math.max(...dts).toFixed(1)} ms · quadros > 50 ms: ${dts.filter((d) => d > 50).length} · ${dur.toFixed(0)} s`;
  };
  btn.onclick = async () => {
    btn.disabled = true;
    const lines: string[] = [`teste 200 mil na tela · ${new Date().toLocaleString()} · ${navigator.userAgent}`];
    const g = game();
    g.setPlateRate(0); g.setSpeed(1);
    btn.textContent = 'batalha de 1.000 de perto…';
    near();
    lines.push('batalha de 1.000 de perto: ' + (await frames(async () => !!(await ask('stats')).nearResult, 300_000)));
    btn.textContent = 'rotina de 2.000 na tela (30 s)…';
    screenOn();
    lines.push('rotina de 2.000 na tela: ' + (await frames(async () => false, 30_000)));
    btn.textContent = 'Medir desempenho com 200 mil (≈ 6 min)…';
    window.confirm = () => true;
    await g.runBenchmark();
    const report = (document.querySelector('textarea') as HTMLTextAreaElement | null)?.value ?? '';
    const box = document.createElement('textarea');
    box.value = lines.join('\n') + '\n\n' + report;
    box.style.cssText = 'position:fixed;inset:40px;z-index:10;font:12px monospace';
    document.body.appendChild(box);
    box.select();
    btn.textContent = 'Pronto: copie o texto e mande ao Claude';
  };
}
