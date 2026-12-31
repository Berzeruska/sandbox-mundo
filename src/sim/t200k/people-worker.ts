/**
 * Ajudante "vida e sociedade" do teste das 200 mil (o ajudante 3 do plano de `01-arquitetura.md`): roda o
 * nível 1 (o ano de todos) em outra thread, na ordem dos passos que o relógio manda (criado pela página;
 * conversa com o relógio por um BroadcastChannel). Mesma conta, mesma ordem:
 * o resultado não depende de quando a mensagem chega.
 */
import { People } from './people';

const life = new BroadcastChannel('t200k-life');
let people: People | null = null;
let done = 0;
let lastPost = 0;
const st = { peopleMs: 0, peopleTicks: 0, worstPeopleTick: 0, worstBatch: 0, maxLag: 0, count: 0, year: 0, bytes: 0, done: 0 };

life.onmessage = (e: MessageEvent<{ type: string; n?: number; upto?: number; first?: number }>) => {
  const m = e.data;
  if (m.type === 'stats') return;
  if (m.type === 'init' && m.n && !people) {
    people = new People(m.n, 2026);
    done = (m.first ?? 1) - 1;
  } else if (m.type === 'reset') {
    st.peopleMs = 0; st.peopleTicks = 0; st.worstPeopleTick = 0; st.worstBatch = 0; st.maxLag = 0;
  } else if (m.type === 'upto' && people && m.upto !== undefined) {
    st.maxLag = Math.max(st.maxLag, m.upto - done);
    const b0 = performance.now();
    while (done < m.upto) {
      done++;
      const t = performance.now();
      people.stepMonth(done % 12);
      const d = performance.now() - t;
      st.peopleMs += d; st.peopleTicks++;
      if (d > st.worstPeopleTick) st.worstPeopleTick = d;
    }
    st.worstBatch = Math.max(st.worstBatch, performance.now() - b0);
  }
  if (people) { st.count = people.count; st.year = people.year; st.bytes = people.bytes; st.done = done; }
  // Números para o relógio no máximo 2 vezes por segundo (cada mensagem é uma cópia: menos lixo na memória).
  const now = performance.now();
  if (m.type !== 'upto' || now - lastPost > 500) { lastPost = now; life.postMessage({ type: 'stats', ...st }); }
};
