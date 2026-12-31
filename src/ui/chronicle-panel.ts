/**
 * Painel "Crônica" (M5, `docs/07-cronica-nomes.md`): a história do mundo como um dicionário. Busca por nome (sem acento), filtro
 * por tipo e por ano; tocar numa linha leva a câmera até o lugar. A tela guarda as linhas que o núcleo manda; o filtro é o mesmo da
 * simulação (`filterEntries`). Também mostra os países de agora (regime, líder, legitimidade e as classes).
 */
import type { ChronicleNews, NationView } from '../sim/protocol';
import { filterEntries, KIND_LABEL, type ChronicleEntry, type ChronicleKind } from '../world/chronicle';
import type { Vec3 } from '../world/cubesphere';

const MAX_ROWS = 300;

export class ChroniclePanel {
  readonly root: HTMLDivElement;
  private list: HTMLDivElement;
  private nationsBox: HTMLDivElement;
  private search: HTMLInputElement;
  private kind: HTMLSelectElement;
  private from: HTMLInputElement;
  private to: HTMLInputElement;
  private count: HTMLDivElement;
  private entries: (ChronicleEntry & { point: Vec3 | null })[] = [];
  private nations: NationView[] = [];
  private dirty = true;
  private tab: 'cronica' | 'paises' = 'cronica';

  constructor(parent: HTMLElement, private onGo: (p: Vec3) => void) {
    this.root = document.createElement('div');
    this.root.className = 'panel chronicle-panel hidden';
    const head = document.createElement('div');
    head.className = 'panel-row chronicle-head';
    const title = document.createElement('div');
    title.className = 'panel-title';
    title.textContent = 'Crônica do mundo';
    const tabs = document.createElement('div');
    tabs.className = 'chronicle-tabs';
    const tabBtn = (id: 'cronica' | 'paises', label: string): HTMLButtonElement => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'panel-btn'; b.textContent = label; b.dataset.tab = id;
      b.addEventListener('click', () => { this.tab = id; this.dirty = true; this.render(); });
      return b;
    };
    tabs.append(tabBtn('cronica', 'Eventos'), tabBtn('paises', 'Países'));
    const close = document.createElement('button');
    close.type = 'button'; close.className = 'panel-btn'; close.textContent = 'Fechar';
    close.addEventListener('click', () => this.hide());
    head.append(title, tabs, close);

    const filters = document.createElement('div');
    filters.className = 'chronicle-filters';
    this.search = document.createElement('input');
    this.search.type = 'search'; this.search.className = 'panel-input'; this.search.placeholder = 'buscar nome (país, líder, cidade)'; this.search.autocomplete = 'off'; this.search.spellcheck = false;
    this.kind = document.createElement('select');
    this.kind.className = 'panel-input';
    const all = document.createElement('option');
    all.value = ''; all.textContent = 'todos os tipos';
    this.kind.append(all);
    for (const [k, label] of Object.entries(KIND_LABEL)) { const o = document.createElement('option'); o.value = k; o.textContent = label; this.kind.append(o); }
    const year = (ph: string): HTMLInputElement => { const i = document.createElement('input'); i.type = 'number'; i.className = 'panel-input chronicle-year'; i.placeholder = ph; i.inputMode = 'numeric'; return i; };
    this.from = year('do ano'); this.to = year('até o ano');
    for (const el of [this.search, this.kind, this.from, this.to]) el.addEventListener('input', () => { this.dirty = true; this.render(); });
    filters.append(this.search, this.kind, this.from, this.to);
    this.count = document.createElement('div');
    this.count.className = 'chronicle-count';
    this.list = document.createElement('div');
    this.list.className = 'chronicle-list';
    this.nationsBox = document.createElement('div');
    this.nationsBox.className = 'chronicle-list hidden';
    this.root.append(head, filters, this.count, this.list, this.nationsBox);
    parent.append(this.root);
  }

  get open(): boolean { return !this.root.classList.contains('hidden'); }

  toggle(): void { if (this.open) this.hide(); else this.show(); }
  show(): void { this.root.classList.remove('hidden'); this.dirty = true; this.render(); }
  hide(): void { this.root.classList.add('hidden'); }

  /** Mundo novo: a Crônica recomeça. */
  clear(): void { this.entries = []; this.nations = []; this.dirty = true; this.render(); }

  add(news: readonly ChronicleNews[], nations: NationView[]): void {
    for (const n of news) this.entries.push({ id: n.id, year: n.year, kind: n.kind as ChronicleKind, cell: -1, who: n.who, text: n.text, point: n.point });
    this.nations = nations;
    if (news.length || this.tab === 'paises') { this.dirty = true; if (this.open) this.render(); }
  }

  private render(): void {
    if (!this.dirty || !this.open) return;
    this.dirty = false;
    for (const b of this.root.querySelectorAll<HTMLButtonElement>('.chronicle-tabs button')) b.classList.toggle('primary', b.dataset.tab === this.tab);
    const isList = this.tab === 'cronica';
    this.list.classList.toggle('hidden', !isList);
    this.nationsBox.classList.toggle('hidden', isList);
    this.root.querySelector('.chronicle-filters')?.classList.toggle('hidden', !isList);
    if (!isList) { this.renderNations(); return; }
    const num = (i: HTMLInputElement): number | undefined => (i.value.trim() === '' ? undefined : Number(i.value));
    const got = filterEntries(this.entries, { text: this.search.value.trim() || undefined, kind: (this.kind.value || undefined) as ChronicleKind | undefined, from: num(this.from), to: num(this.to) }) as (ChronicleEntry & { point: Vec3 | null })[];
    this.count.textContent = got.length ? `${got.length} ${got.length === 1 ? 'evento' : 'eventos'}${got.length > MAX_ROWS ? ` (os ${MAX_ROWS} mais recentes)` : ''}` : 'nada ainda — o mundo é novo';
    this.list.replaceChildren();
    // Por ano (o resumo da década chega no fim dela, mas mostra o ano em que ela começou).
    got.sort((a, b) => a.year - b.year || a.id - b.id);
    for (const e of got.slice(-MAX_ROWS).reverse()) {
      const row = document.createElement('button');
      row.type = 'button';
      row.className = `chronicle-row kind-${e.kind}`;
      const y = document.createElement('span'); y.className = 'chronicle-when'; y.textContent = `Ano ${e.year}`;
      const k = document.createElement('span'); k.className = 'chronicle-kind'; k.textContent = KIND_LABEL[e.kind] ?? e.kind;
      const t = document.createElement('span'); t.className = 'chronicle-text'; t.textContent = e.text;
      row.append(y, k, t);
      const p = e.point;
      if (p) row.addEventListener('click', () => this.onGo(p));
      else row.disabled = true;
      this.list.append(row);
    }
  }

  private renderNations(): void {
    const list = [...this.nations].sort((a, b) => b.legitimacy - a.legitimacy || a.id - b.id);
    this.count.textContent = list.length ? `${list.length} ${list.length === 1 ? 'país' : 'países'}` : 'nenhum país ainda';
    this.nationsBox.replaceChildren();
    const CL = ['cultura', 'política', 'militar', 'operários'];
    for (const n of list) {
      const row = document.createElement('div');
      row.className = 'chronicle-nation';
      const sw = document.createElement('span'); sw.className = 'nation-swatch'; sw.style.background = `hsl(${n.hue} 70% 55%)`;
      const name = document.createElement('div'); name.className = 'nation-name'; name.append(sw, document.createTextNode(n.name));
      const info = document.createElement('div'); info.className = 'nation-info';
      info.textContent = `${n.regime} · economia ${n.economy} · tradição ${n.tradition} · líder ${n.leader} (${n.philosophy}) · chefe do exército ${n.chief}`;
      const bars = document.createElement('div'); bars.className = 'nation-bars';
      const bar = (label: string, v: number): HTMLDivElement => {
        const b = document.createElement('div'); b.className = 'nation-bar';
        const l = document.createElement('span'); l.textContent = label;
        const f = document.createElement('span'); f.className = 'fill'; f.style.width = `${Math.round(Math.max(0, Math.min(1, v)) * 100)}%`;
        const w = document.createElement('span'); w.className = 'track'; w.append(f);
        b.append(l, w);
        return b;
      };
      const group = (t: string): HTMLDivElement => { const g = document.createElement('div'); g.className = 'nation-group'; g.textContent = t; return g; };
      bars.append(group('Estado'), bar(`legitimidade ${n.legitimacy}`, n.legitimacy / 100), bar(`polarização ${Math.round(n.polarization * 100)}`, n.polarization));
      bars.append(group('Satisfação das classes'));
      n.classes.forEach((v, k) => bars.append(bar(`${CL[k] ?? ''} ${Math.round(v * 100)}`, v)));
      row.append(name, info, bars);
      this.nationsBox.append(row);
    }
  }
}
