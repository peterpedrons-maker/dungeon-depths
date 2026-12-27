import { convsFromMarcos, convsFromRooms, partsHeard } from './conversas';
import { LEX } from './lexicon';
import { progress } from './progress';
import { slotKey } from './save';
import { createStore } from './store';

// O diário do jogador: guarda o que ele viu e o que ele mesmo anotou. NUNCA diz se uma anotação está certa.
const KEY = slotKey('diary');

export interface Seen {
  room: string;
  at: number;
}

// Um traço de escrita livre no mapa: pontos em meios-pixels da página (x0, y0, x1, y1...), por andar e cor.
export interface Stroke {
  f: number; // andar
  c: number; // caneta
  p: number[];
}

// Um carimbo: um símbolo já avistado, colocado no mapa (centro em pixels da página dupla).
export interface Stamp {
  f: number; // andar
  id: string; // símbolo (do dicionário)
  x: number;
  y: number;
}

export const MAX_STROKES = 220;
export const MAX_STROKE_POINTS = 5000;
export const MAX_STAMPS = 120;

// O TAMANHO DO MAPA (§275): o canto e a escala do mundo na página. Um ponto do mundo (u = -z, v = x) cai em (ox + (u - u0)·s, oy + (v - v0)·s)
export interface MapaEm {
  u0: number;
  v0: number;
  s: number;
  ox: number;
  oy: number;
}
export const mesmoMapa = (a: MapaEm, b: MapaEm) => Math.abs(a.u0 - b.u0) < 0.05 && Math.abs(a.v0 - b.v0) < 0.05 && Math.abs(a.s / b.s - 1) < 0.001 && a.ox === b.ox && a.oy === b.oy;
// um ponto da página no mapa `de`, levado para o mapa `para` (o mesmo lugar do mundo)
export const levaPonto = (x: number, y: number, de: MapaEm, para: MapaEm): [number, number] => [
  para.ox + ((x - de.ox) / de.s + de.u0 - para.u0) * para.s,
  para.oy + ((y - de.oy) / de.s + de.v0 - para.v0) * para.s,
];

export interface DiaryState {
  seen: Record<string, Seen>; // símbolos avistados
  order: string[]; // na ordem em que foram avistados
  notes: Record<string, string>; // "o que eu acho que significa"
  free: string; // anotações livres
  texts: string[]; // textos de lore achados
  pages: string[]; // páginas arrancadas do caderno dela que o jogador achou e encaixou de volta
  gems: string[]; // as gemas, na ordem em que foram achadas (cada uma num furo do dado do fundo do caderno; story/gems.ts)
  herKnown?: boolean; // já leu o relato e sabe que o caderno era DELA, outra condenada (antes disso o índice não diz "Dela")
  newPage?: string | null; // a folha dela que acabou de ser achada e ainda não foi lida: o botão do caderno pulsa e ele abre nela (DESIGN.md §78)
  newFace?: number | null; // a face que o dado acabou de ganhar num altar (2 = o Peso): o botão do caderno pulsa e ele abre na página das faces (§149)
  rooms: string[]; // salas visitadas (para o mapa)
  autos?: string[]; // salas cujo TÍTULO DOS AUTOS (story/autos.ts) o jogador já leu: o mapa mostra o glifo pequeno dentro da sala
  folhaAutos?: 1 | 2; // a folha «Autos» (cap. 5, s6): 1 = já está no caderno e ele ainda não a viu (o caderno abre nela); 2 = vista
  strokes: Stroke[]; // o que o jogador escreveu à mão no mapa
  stamps: Stamp[]; // símbolos já avistados que o jogador carimbou no mapa
  mapaEm?: MapaEm; // (§275) em que tamanho do mapa os riscos e os carimbos estão (o mapa muda de escala quando o mundo cresce)
  here: string; // sala atual
  unread: number; // símbolos novos desde a última vez que abriu
  last: { id: string; n: number } | null; // o último símbolo avistado (para o aviso na tela)
  // a CÓPIA (DESIGN.md §101): a última frase que o jogador copiou para o caderno (abrindo-o enquanto lia), com o lugar de onde veio
  copy?: { lines: string[][]; from: 'parede' | 'conversa'; room: string; chalk?: boolean } | null; // (DESIGN.md §101; '' = lacuna)
  // as CONVERSAS (DESIGN.md §232): os trechos de fala já ouvidos (ids de story/conversas.ts), para a seção «Conversas» do caderno
  convs?: string[];
}

const empty: DiaryState = { seen: {}, order: [], notes: {}, free: '', texts: [], pages: [], gems: [], rooms: [], strokes: [], stamps: [], here: '', unread: 0, last: null };

function load(): DiaryState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d: DiaryState = { ...empty, ...JSON.parse(raw), last: null };
      // (saves de antes da seção «Conversas», §232) o que ele com certeza já ouviu, pelas salas por onde passou
      if (!d.convs) d.convs = convsFromRooms(d.rooms ?? []);
      // (e as dos altares dos caps. 4 e 5, que entraram depois: quem já tem o marco viveu a cena)
      const tem = d.convs;
      const falta = convsFromMarcos(progress.has).filter((id) => !tem.includes(id));
      if (falta.length) d.convs = [...tem, ...falta];
      return d;
    }
  } catch {
    /* sem armazenamento ou dado corrompido: começa vazio */
  }
  return empty;
}

let persist = true;
let counter = 0;
export const diaryStore = createStore<DiaryState>(load());
diaryStore.subscribe(() => {
  if (!persist) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(diaryStore.get()));
  } catch {
    /* ok */
  }
});

// OS RISCOS ANDAM COM O MAPA (§275): quando o mundo cresce, o mapa muda de escala, e o que o jogador riscou e carimbou vai junto. `antes`: o tamanho
// de um caderno que ainda não guardava o dele (os três primeiros capítulos)
let mapaAgora: MapaEm | null = null;
let mapaAntes: MapaEm | null = null;
const ajustaMapa = () => {
  const s = diaryStore.get();
  if (!mapaAgora || (s.mapaEm && mesmoMapa(s.mapaEm, mapaAgora))) return;
  const para = mapaAgora;
  const de = s.mapaEm ?? mapaAntes ?? para;
  const r2 = (v: number) => Math.round(v * 100) / 100;
  const leva = (x: number, y: number) => levaPonto(x, y, de, para).map(r2) as [number, number];
  diaryStore.set((d) => ({
    ...d,
    mapaEm: para,
    // (os riscos são em meios-pixels: o dobro da página)
    strokes: de === para ? d.strokes : d.strokes.map((st) => ({ ...st, p: st.p.flatMap((_, i) => (i % 2 ? [] : leva(st.p[i] / 2, st.p[i + 1] / 2).map((v) => r2(v * 2)))) })),
    stamps: de === para ? d.stamps : d.stamps.map((st) => ({ ...st, ...(([x, y]) => ({ x, y }))(leva(st.x, st.y)) })),
  }));
};
diaryStore.subscribe(ajustaMapa);

export const diary = {
  // (§317) nada escrito, visto nem achado: só a 1ª sala, que a tela inicial já visita (um jogo novo pode começar por cima dele, sem recarregar a página)
  emBranco: () => {
    const d = diaryStore.get();
    return !d.order.length && !d.free && !d.texts.length && !d.pages.length && !d.gems.length && !d.convs?.length && !d.strokes.length && !d.stamps.length && !Object.keys(d.notes).length && d.rooms.length <= 1;
  },
  // o mapa do mundo de agora (engine/world.ts, a cada vez que ele é montado)
  mapaDoMundo(em: MapaEm, antes: MapaEm | null) {
    mapaAgora = em;
    mapaAntes = antes;
    ajustaMapa();
  },
  markSeen(id: string, room?: string) {
    if (!LEX[id] || diaryStore.get().seen[id]) return;
    diaryStore.set((s) => ({
      ...s,
      seen: { ...s.seen, [id]: { room: room || s.here, at: Date.now() } },
      order: [...s.order, id],
      unread: s.unread + 1,
      last: { id, n: ++counter },
    }));
  },
  setNote(id: string, text: string) {
    diaryStore.set((s) => ({ ...s, notes: { ...s.notes, [id]: text } }));
  },
  // copiar para o caderno: os símbolos da cópia contam como vistos (copiar é ler)
  setCopy(c: { lines: string[][]; from: 'parede' | 'conversa'; room: string; chalk?: boolean }) {
    for (const l of c.lines) for (const id of l) if (id) diary.markSeen(id, c.room);
    diaryStore.set((s) => ({ ...s, copy: c }));
  },
  // uma fala em glifos terminou de aparecer (o Escrivão, o dado): o trecho dela entra na seção «Conversas» do caderno (§232)
  hearTalk(words: string[], room?: string) {
    const s0 = diaryStore.get();
    const novo = partsHeard(words, room ?? s0.here).filter((id) => !(s0.convs ?? []).includes(id));
    if (novo.length) diaryStore.set((s) => ({ ...s, convs: [...(s.convs ?? []), ...novo] }));
  },
  // trechos que entram no caderno sem passar por uma fala (o prólogo em mural, DESIGN.md §233)
  hearParts(ids: string[]) {
    const s0 = diaryStore.get();
    const novo = ids.filter((id) => !(s0.convs ?? []).includes(id));
    if (novo.length) diaryStore.set((s) => ({ ...s, convs: [...(s.convs ?? []), ...novo] }));
  },
  setFree(text: string) {
    diaryStore.set((s) => ({ ...s, free: text }));
  },
  addText(id: string) {
    if (diaryStore.get().texts.includes(id)) return;
    diaryStore.set((s) => ({ ...s, texts: [...s.texts, id], unread: s.unread + 1 }));
  },
  addPage(id: string) {
    if (diaryStore.get().pages.includes(id)) return;
    diaryStore.set((s) => ({ ...s, pages: [...s.pages, id], unread: s.unread + 1, newPage: id }));
  },
  // o caderno abriu na folha nova: ela foi lida
  readPage() {
    if (diaryStore.get().newPage) diaryStore.set((s) => ({ ...s, newPage: null }));
  },
  // o dado ganhou a face n num altar: o caderno pulsa até ser aberto na página das faces (DESIGN.md §149)
  setNewFace(n: number) {
    diaryStore.set((s) => ({ ...s, newFace: n }));
  },
  // o caderno abriu na página das faces: a face nova foi vista
  readFace() {
    if (diaryStore.get().newFace) diaryStore.set((s) => ({ ...s, newFace: null }));
  },
  // true se a gema é nova (vai para o próximo furo do fundo do caderno)
  addGem(id: string): boolean {
    if ((diaryStore.get().gems ?? []).includes(id)) return false;
    diaryStore.set((s) => ({ ...s, gems: [...(s.gems ?? []), id] }));
    return true;
  },
  hasGem: (id: string) => (diaryStore.get().gems ?? []).includes(id),
  // leu o título dos autos em cima da entrada de uma sala (HISTORIA.md, parte D)
  markAutos(room: string) {
    if ((diaryStore.get().autos ?? []).includes(room)) return;
    diaryStore.set((s) => ({ ...s, autos: [...(s.autos ?? []), room] }));
  },
  // a folha «Autos» (docs/cap5/textos.md §7.5) aparece antes do mapa, sem aviso nenhum; `vista`: o caderno já abriu nela
  folhaAutos(vista = false) {
    const f = diaryStore.get().folhaAutos;
    if (vista ? f === 1 : !f) diaryStore.set((s) => ({ ...s, folhaAutos: vista ? 2 : 1 }));
  },
  // leu o relato: a partir daqui o caderno é "dela"
  knowHer() {
    if (!diaryStore.get().herKnown) diaryStore.set((s) => ({ ...s, herKnown: true }));
  },
  visitRoom(name: string) {
    diaryStore.set((s) => ({ ...s, here: name, rooms: s.rooms.includes(name) ? s.rooms : [...s.rooms, name] }));
  },
  addStroke(st: Stroke) {
    diaryStore.set((s) => {
      const pts = s.strokes.reduce((n, x) => n + x.p.length / 2, 0);
      if (s.strokes.length >= MAX_STROKES || pts + st.p.length / 2 > MAX_STROKE_POINTS) return s;
      return { ...s, strokes: [...s.strokes, st] };
    });
  },
  removeStrokes(indices: number[]) {
    if (!indices.length) return;
    const drop = new Set(indices);
    diaryStore.set((s) => ({ ...s, strokes: s.strokes.filter((_, i) => !drop.has(i)) }));
  },
  // só símbolos que o jogador já avistou podem virar carimbo
  addStamp(st: Stamp) {
    diaryStore.set((s) => {
      if (!s.seen[st.id] || s.stamps.length >= MAX_STAMPS) return s;
      return { ...s, stamps: [...s.stamps, st] };
    });
  },
  removeStamps(indices: number[]) {
    if (!indices.length) return;
    const drop = new Set(indices);
    diaryStore.set((s) => ({ ...s, stamps: s.stamps.filter((_, i) => !drop.has(i)) }));
  },
  // pré-visualização do mapa grande (?demo=mapa)
  demoMap(rooms: string[], here: string, strokes: Stroke[], stamps: Stamp[] = []) {
    diaryStore.set((s) => ({ ...s, rooms, here, strokes, stamps }));
  },
  clearUnread() {
    if (diaryStore.get().unread) diaryStore.set((s) => ({ ...s, unread: 0 }));
  },
  // para de gravar no aparelho (usado ao recomeçar o jogo do zero)
  noSave() {
    persist = false;
  },
  // Sala de teste (?lab=1): os símbolos da sala já estão no diário, sem gravar no aparelho.
  lab(ids: string[]) {
    persist = false;
    const ok = ids.filter((id) => LEX[id]);
    diaryStore.set((s) => ({
      ...s,
      seen: Object.fromEntries(ok.map((id, k) => [id, { room: s.here || 'Sala 1 · A Placa que Julga', at: k }])),
      order: ok,
      unread: 0,
    }));
  },
  // Pré-visualização (?demo=1): enche o diário com exemplos, sem gravar no aparelho.
  demo() {
    persist = false;
    const ids = ['acender', 'brasa', 'n1', 'n2', 'n3', 'porta', 'voce', 'conf', 'boato', 'eu', 'ter', 'medo', 'escrivao', 'boatodado', 'igual', 'placa'];
    diaryStore.set((s) => ({
      ...s,
      seen: Object.fromEntries(ids.map((id, k) => [id, { room: s.here || 'Sala 5 · A Entrada', at: k }])),
      order: ids,
      notes: { acender: 'acender? fogo?', n3: 'três', porta: 'porta (acho)', eu: 'ele sempre começa com isso… "eu"?' }, // i18n-ok (?demo=1: anotações de exemplo, como as que o jogador escreve)
      texts: ['demo-pagina'],
      pages: ['p2'],
      herKnown: true,
      gems: ['cisterna', 'papel', 'c6', 'demo4'],
      unread: 0,
    }));
  },
};
