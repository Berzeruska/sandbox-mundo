/**
 * Crônica do mundo (M5, `docs/07-cronica-nomes.md`): registro permanente dos eventos importantes, cada um com ano, tipo, lugar,
 * envolvidos e uma linha de resumo montada por frase-modelo (sem IA externa). Eventos menores (aldeia fundada, trilha, jazida) entram
 * num resumo por década, para não inchar a memória. Consulta como dicionário: busca por nome, filtro por tipo e por ano.
 */

export type ChronicleKind =
  | 'piromania' | 'pais' | 'regime' | 'golpe' | 'revolucao' | 'reforma' | 'restauracao' | 'lider' | 'morte' | 'socrates'
  | 'fome' | 'epidemia' | 'desastre' | 'extincao' | 'ultimo' | 'pangeia' | 'fim' | 'acao' | 'decada'
  | 'guerra' | 'batalha' | 'conquista' | 'trincheira' | 'paz' | 'bombardeio' | 'dissuasao' | 'epoca' | 'aquecimento';

/** Tipos que entram no resumo da década em vez de uma linha cada. */
export type MinorKind = 'aldeia' | 'rota' | 'jazida' | 'lavoura' | 'rebanho' | 'fogo' | 'fome' | 'epidemia' | 'fim';

export const KIND_LABEL: Record<ChronicleKind, string> = {
  piromania: 'Piromania', pais: 'fundação de país', regime: 'mudança de regime', golpe: 'golpe', revolucao: 'revolução', reforma: 'reforma',
  restauracao: 'restauração', lider: 'líder', morte: 'morte de líder', socrates: 'filosofia', fome: 'fome', epidemia: 'epidemia',
  desastre: 'desastre', extincao: 'extinção', ultimo: 'último indivíduo', pangeia: 'Fim da Pangeia', fim: 'fim de povo', acao: 'decisão', decada: 'resumo da década',
  guerra: 'guerra', batalha: 'batalha', conquista: 'conquista', trincheira: 'trincheira', paz: 'paz',
  bombardeio: 'bombardeio', dissuasao: 'dissuasão', epoca: 'época militar', aquecimento: 'aquecimento',
};

const MINOR_TEXT: Record<MinorKind, [string, string]> = {
  aldeia: ['aldeia fundada', 'aldeias fundadas'], rota: ['trilha aberta', 'trilhas abertas'], jazida: ['jazida achada', 'jazidas achadas'],
  lavoura: ['povo começou a lavrar', 'povos começaram a lavrar'], rebanho: ['rebanho domado', 'rebanhos domados'],
  fogo: ['bando aprendeu o fogo', 'bandos aprenderam o fogo'], fome: ['fome', 'fomes'], epidemia: ['epidemia', 'epidemias'], fim: ['povo acabou', 'povos acabaram'],
};

/**
 * Causa de um fato, o "por quê?" (`cronica.md` seção 5; fatia, bloco 0.5). Guardada no instante do fato pelo código que o
 * decidiu, em até 3 linhas montadas por frase-modelo: o gatilho, a escolha com os números e o que pesou de fora.
 * `from`: o fato anterior que causou este (liga a história, seção 4). Nunca se inventa depois.
 */
export interface Cause {
  trigger: string;
  choice?: string;
  outside?: string;
  from?: number;
}

/** Texto do botão "por quê?": as linhas guardadas, ou "causa não registrada" (nunca inventa). */
export function causeLines(e: { cause?: Cause | null }): string[] {
  const c = e.cause;
  if (!c) return ['causa não registrada'];
  return [c.trigger, c.choice, c.outside].filter((x): x is string => !!x);
}

/**
 * Fato = todo registro de uma mudança do mundo feita pela simulação ou por deus (nascer, morrer, casar, mudar de casa,
 * guerra, batalha, tratado, desastre que muda chão ou casa, poder usado), com quem, onde, quando e a causa (bloco 0.5).
 * Toda entrada da Crônica é um fato e tem o lugar da causa (`null` = não registrada).
 */
export interface ChronicleEntry {
  id: number;
  year: number;
  kind: ChronicleKind;
  /** Célula do lugar (-1: o mundo todo). */
  cell: number;
  /** Nomes envolvidos (países, líderes, espécies): a busca procura neles e no texto. */
  who: string[];
  text: string;
  /**
   * Causa guardada na hora; `null` quando o código que decidiu ainda não a passa. `Chronicle.add` sempre preenche.
   * Opcional só no tipo porque a cópia da tela (`src/ui/chronicle-panel.ts`, via `ChronicleNews`) ainda não leva a causa.
   */
  cause?: Cause | null;
}

/** Estado completo da Crônica, para o retrato (salvar). */
export interface ChronicleSnapshot {
  entries: ChronicleEntry[];
  nextId: number;
  decade: number;
  minor: [MinorKind, { count: number; cell: number }][];
}

export interface ChronicleQuery { text?: string | undefined; kind?: ChronicleKind | undefined; from?: number | undefined; to?: number | undefined }

export class Chronicle {
  entries: ChronicleEntry[] = [];
  private nextId = 1;
  private decade = -1;
  private minor = new Map<MinorKind, { count: number; cell: number }>();
  /** Entradas novas desde a última vez (o núcleo manda à tela). */
  fresh: ChronicleEntry[] = [];
  /** Teto de entradas guardadas (as mais antigas de tipo "decisão" saem primeiro). */
  constructor(readonly max = 6000) {}

  /**
   * Registra um fato. `cause`: o porquê, guardado agora. Ponto de ligação (bloco 0.5): as chamadas de `src/sim/core.ts`
   * (desastre e Fim da Pangeia) ainda não passam a causa e ficam "causa não registrada".
   */
  add(year: number, kind: ChronicleKind, cell: number, who: string[], text: string, cause: Cause | null = null): ChronicleEntry {
    this.closeDecade(year);
    const e: ChronicleEntry = { id: this.nextId++, year, kind, cell, who, text, cause };
    this.entries.push(e);
    this.fresh.push(e);
    this.trim();
    return e;
  }

  /** Mantém o teto (os resumos da década também contam; antes só o `add` cortava, e um por vez: a lista passava do teto). */
  private trim(): void {
    while (this.entries.length > this.max) {
      const k = this.entries.findIndex((x) => x.kind === 'acao' || x.kind === 'decada');
      this.entries.splice(k >= 0 ? k : 0, 1);
    }
  }

  /** Evento menor: conta para o resumo da década em que caiu. */
  note(year: number, kind: MinorKind, cell: number): void {
    this.closeDecade(year);
    const m = this.minor.get(kind);
    if (m) m.count++;
    else this.minor.set(kind, { count: 1, cell });
  }

  /** Fecha a década passada num resumo ("Década de 340: 12 aldeias fundadas, 3 trilhas abertas"). */
  private closeDecade(year: number): void {
    const d = Math.floor(year / 10);
    if (this.decade < 0) { this.decade = d; return; }
    if (d === this.decade) return;
    if (this.minor.size) {
      const parts: string[] = [];
      let cell = -1;
      for (const [k, v] of this.minor) { parts.push(`${v.count} ${MINOR_TEXT[k][v.count === 1 ? 0 : 1]}`); if (cell < 0) cell = v.cell; }
      const e: ChronicleEntry = { id: this.nextId++, year: this.decade * 10, kind: 'decada', cell, who: [], text: `Década de ${this.decade * 10}: ${parts.join(', ')}.`, cause: null };
      this.entries.push(e);
      this.fresh.push(e);
      this.minor.clear();
      this.trim();
    }
    this.decade = d;
  }

  takeFresh(): ChronicleEntry[] {
    const f = this.fresh;
    this.fresh = [];
    return f;
  }

  /** Tudo o que a Crônica guarda (as entradas novas, `fresh`, são só para a tela e ficam de fora). */
  snapshot(): ChronicleSnapshot {
    return { entries: this.entries, nextId: this.nextId, decade: this.decade, minor: [...this.minor] };
  }

  static fromSnapshot(s: ChronicleSnapshot, max?: number): Chronicle {
    const c = new Chronicle(max);
    c.entries = s.entries;
    c.nextId = s.nextId;
    c.decade = s.decade;
    c.minor = new Map(s.minor);
    return c;
  }

  query(q: ChronicleQuery): ChronicleEntry[] {
    return filterEntries(this.entries, q);
  }
}

/** Filtro da Crônica (o mesmo no núcleo e na tela). */
export function filterEntries(list: readonly ChronicleEntry[], q: ChronicleQuery): ChronicleEntry[] {
  const t = q.text ? fold(q.text) : '';
  return list.filter((e) => (q.kind === undefined || e.kind === q.kind) && (q.from === undefined || e.year >= q.from) && (q.to === undefined || e.year <= q.to)
    && (!t || fold(e.text).includes(t) || e.who.some((w) => fold(w).includes(t))));
}

/** Sem acento e sem caixa (busca "atenas" acha "Atenas", "republica" acha "República"). */
export function fold(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}
