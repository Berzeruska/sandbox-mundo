/**
 * Formato do retrato (salvar; fatia, bloco 0.5; `docs/mecanicas/salvar.md` seções 2, 5 e 6). Só o formato: versão,
 * cabeçalho e partes, em bytes. Quem monta cada parte é o dono dela (planeta, Crônica, e depois pessoas, aldeias,
 * batalhas...). Funções puras: a data real vem de quem chama, nunca do relógio.
 *
 * Bytes (little-endian): "MUND" · u32 versão · u32 tamanho + cabeçalho em JSON (UTF-8) · u32 número de partes ·
 * cada parte: u16 tamanho + nome (UTF-8), u32 tamanho + bytes · u32 código de conferência (FNV-1a de tudo antes dele).
 * As partes vão em ordem de nome, para o mesmo retrato dar sempre os mesmos bytes.
 */

/** Versão do formato: inteiro, começa em 1. Mudou o que se guarda → sobe, com conversor da anterior. */
export const SAVE_VERSION = 1;
const MAGIC = [0x4d, 0x55, 0x4e, 0x44]; // "MUND"

/** Segundos num mês de jogo (30 dias): o tempo dentro do mês vai de 0 a 2.591.999. */
export const SECONDS_PER_MONTH = 30 * 24 * 60 * 60;

export interface SaveHeader {
  /** Versão do jogo (commit). */
  game: string;
  name: string;
  /** Data real do salvamento (texto ISO), passada por quem chama. */
  savedAt: string;
  year: number;
  /** Mês do ano, 0 a 11. */
  month: number;
  /** Segundo dentro do mês, 0 a 2.591.999. */
  second: number;
  /** Fração do relógio dentro do segundo, em [0, 1). */
  fraction: number;
  seedText: string;
  seed: number;
  kind: string;
  speed: string;
  eraCap: number;
}

export interface Snapshot {
  version: number;
  header: SaveHeader;
  /** Partes por nome (cada uma em bytes). */
  parts: Map<string, Uint8Array>;
}

export class SaveError extends Error {}

/** Cabeçalho com as chaves sempre na mesma ordem (o JSON sai igual byte a byte). */
function canonicalHeader(h: SaveHeader): SaveHeader {
  return {
    game: h.game, name: h.name, savedAt: h.savedAt, year: h.year, month: h.month, second: h.second, fraction: h.fraction,
    seedText: h.seedText, seed: h.seed, kind: h.kind, speed: h.speed, eraCap: h.eraCap,
  };
}

function checkTime(h: SaveHeader): void {
  if (!Number.isInteger(h.month) || h.month < 0 || h.month > 11) throw new SaveError(`mês inválido: ${h.month}`);
  if (!Number.isInteger(h.second) || h.second < 0 || h.second >= SECONDS_PER_MONTH) throw new SaveError(`segundo do mês inválido: ${h.second}`);
  if (!(h.fraction >= 0 && h.fraction < 1)) throw new SaveError(`fração do relógio inválida: ${h.fraction}`);
}

/** FNV-1a de 32 bits. */
export function fnv1a(bytes: Uint8Array, end = bytes.length): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < end; i++) h = Math.imul(h ^ (bytes[i] as number), 0x01000193);
  return h >>> 0;
}

const utf8 = new TextEncoder();
const fromUtf8 = new TextDecoder('utf-8', { fatal: true });

export function encodeSnapshot(s: Snapshot): Uint8Array {
  checkTime(s.header);
  const head = utf8.encode(JSON.stringify(canonicalHeader(s.header)));
  const names = [...s.parts.keys()].sort();
  const encNames = names.map((n) => utf8.encode(n));
  let size = 4 + 4 + 4 + head.length + 4 + 4;
  names.forEach((n, i) => { size += 2 + (encNames[i] as Uint8Array).length + 4 + (s.parts.get(n) as Uint8Array).length; });
  const out = new Uint8Array(size);
  const dv = new DataView(out.buffer);
  let o = 0;
  out.set(MAGIC, o); o += 4;
  dv.setUint32(o, s.version, true); o += 4;
  dv.setUint32(o, head.length, true); o += 4;
  out.set(head, o); o += head.length;
  dv.setUint32(o, names.length, true); o += 4;
  names.forEach((n, i) => {
    const nb = encNames[i] as Uint8Array, data = s.parts.get(n) as Uint8Array;
    if (nb.length > 0xffff) throw new SaveError(`nome de parte longo demais: ${n}`);
    dv.setUint16(o, nb.length, true); o += 2;
    out.set(nb, o); o += nb.length;
    dv.setUint32(o, data.length, true); o += 4;
    out.set(data, o); o += data.length;
  });
  dv.setUint32(o, fnv1a(out, o), true);
  return out;
}

/**
 * Lê um retrato. Recusa com mensagem clara (nunca carrega pela metade): arquivo que não é retrato, corrompido (o código
 * de conferência não bate), de versão mais nova, ou de versão mais velha sem conversor (seção 6; ainda não há conversor).
 */
export function decodeSnapshot(bytes: Uint8Array): Snapshot {
  const fail = (msg: string): never => { throw new SaveError(msg); };
  if (bytes.length < 20 || MAGIC.some((m, i) => bytes[i] !== m)) fail('não é um retrato de mundo');
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const end = bytes.length - 4;
  if (dv.getUint32(end, true) !== fnv1a(bytes, end)) fail('arquivo corrompido: o código de conferência não bate');
  const version = dv.getUint32(4, true);
  if (version > SAVE_VERSION) fail(`este mundo é de uma versão mais nova do jogo (formato ${version})`);
  if (version < SAVE_VERSION) fail('este mundo é de uma versão antiga e não pode ser aberto');
  let o = 8;
  const need = (n: number): void => { if (o + n > end) fail('arquivo corrompido: acabou antes da hora'); };
  need(4);
  const hl = dv.getUint32(o, true); o += 4;
  need(hl);
  const header = JSON.parse(fromUtf8.decode(bytes.subarray(o, o + hl))) as SaveHeader; o += hl;
  checkTime(header);
  need(4);
  const count = dv.getUint32(o, true); o += 4;
  const parts = new Map<string, Uint8Array>();
  for (let k = 0; k < count; k++) {
    need(2);
    const nl = dv.getUint16(o, true); o += 2;
    need(nl);
    const name = fromUtf8.decode(bytes.subarray(o, o + nl)); o += nl;
    need(4);
    const len = dv.getUint32(o, true); o += 4;
    need(len);
    parts.set(name, bytes.slice(o, o + len)); o += len;
  }
  if (o !== end) fail('arquivo corrompido: sobrou conteúdo');
  return { version, header, parts };
}
