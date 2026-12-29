// ESPAÇOS DE JOGO E SALVAMENTO (INTERFACE.md §2). Três espaços; cada um guarda, com o prefixo `mdd-slotN-`:
//   progress (marcos), diary (anotações, carimbos, mapa à mão, folhas), quiz (perguntas do dado), sketch (desenhos do dado já mostrados)
//   e meta (onde o jogador está, tempo de jogo, gemas, miniatura, data).
// As CONFIGURAÇÕES não entram no espaço: valem para o aparelho (story/config.ts).
// O espaço ativo fica em `mdd-slot`. Trocar de espaço recarrega a página (as lojas leem o espaço ao carregar o módulo).
// Este módulo é importado antes das lojas (progress, diary, quiz), então a migração dos saves antigos acontece antes de elas lerem.
import { createStore } from './store';

export const SLOTS = 3;
const ACTIVE = 'mdd-slot';
const PLAY = 'mdd-play'; // (sessionStorage) "depois de recarregar, entre direto no jogo"
const PARTS = ['progress', 'diary', 'quiz', 'sketch', 'meta'] as const;
type Part = (typeof PARTS)[number];

const ls = {
  get(k: string) {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k: string, v: string) {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* sem armazenamento: o jogo segue sem salvar */
    }
  },
  del(k: string) {
    try {
      localStorage.removeItem(k);
    } catch {
      /* ok */
    }
  },
};

export const keyOf = (slot: number, part: Part) => `mdd-slot${slot}-${part}`;

let active = Math.min(SLOTS, Math.max(1, Number(ls.get(ACTIVE)) || 1));

// saves antigos (antes dos espaços): vão para o espaço 1, se ele estiver vazio
(() => {
  const legacy: Record<string, Part> = { 'mdd-progress-v1': 'progress', 'mdd-diary-v1': 'diary', 'mdd-quiz-v1': 'quiz', 'mdd-sketch-v1': 'sketch' };
  const any = Object.keys(legacy).some((k) => ls.get(k) !== null);
  if (!any) return;
  const empty = PARTS.every((p) => ls.get(keyOf(1, p)) === null);
  for (const [k, p] of Object.entries(legacy)) {
    const v = ls.get(k);
    if (v !== null && empty) ls.set(keyOf(1, p), v);
    ls.del(k);
  }
})();

// a chave de uma parte no espaço ativo
export const slotKey = (part: Exclude<Part, 'meta'>) => keyOf(active, part);

// ── o resumo de um espaço (o que a tela de espaços mostra e de onde o jogo continua) ──
export interface SlotMeta {
  room: number; // índice da sala
  roomName: string;
  x: number;
  z: number;
  feet: number;
  yaw: number;
  solvedHere: boolean; // a sala já estava resolvida quando salvou
  bonus: number[]; // salas cujo segredo (gema) já foi achado
  // AS DUAS METADES DO MUNDO (DESIGN.md §234): em que metade o jogador está (0 = capítulos 1 a 3; 1 = 4 a 7; sem o campo, a 0) e os nomes
  // das salas já resolvidas na OUTRA metade (a que não está montada): ao montá-la de novo, o motor as pula
  metade?: number;
  fora?: string[];
  gems?: number; // gemas no fundo do caderno (DESIGN.md §69)
  time: number; // segundos de jogo
  chapter: number;
  // (DESIGN.md §182) salvo com o fim do capítulo 1 duro (o Claustro, a Memória e o Tribunal de §163)? Os salvos de antes da publicação do
  // capítulo 2 não têm o campo: ao carregar um deles numa dessas três salas, o jogador volta à entrada dela (engine/boot.ts)
  duro?: boolean;
  // (DESIGN.md §182) as salas DEPOIS da sala salva (na ordem da lista) que já estavam resolvidas e visitadas, pelo nome sem o número. No
  // capítulo 2 o caminho volta por salas de antes (a s9 sai na passarela da Biblioteca): salvo ali, o carregar só resolvia as salas de antes
  // dela e as de depois (a Balança, o Tribunal, a s1 a s9) voltavam ao começo. Os salvos sem o campo continuam como eram.
  done?: string[];
  // (DESIGN.md §185) a face do dado na mão quando salvou (1 a 6). Ao carregar volta para a mão se o jogador ainda tem a face (o marco dela);
  // os salvos sem o campo começam no Fogo, como antes
  face?: number;
  at: number; // data (ms)
  thumb?: string; // miniatura (data URL)
}

export function readMeta(slot: number): SlotMeta | null {
  const raw = ls.get(keyOf(slot, 'meta'));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SlotMeta;
  } catch {
    return null;
  }
}
// os marcos de um espaço (para a folha dele na tela de carregar: as faces do dado que já tem)
export function readFlags(slot: number): Record<string, true> {
  try {
    return JSON.parse(ls.get(keyOf(slot, 'progress')) ?? '{}').flags ?? {};
  } catch {
    return {};
  }
}

// um espaço está ocupado se tem resumo ou progresso
export const occupied = (slot: number) => readMeta(slot) !== null || ls.get(keyOf(slot, 'progress')) !== null;

// "salvando…": um contador que a interface observa (o dadinho girando no canto)
export const saveStore = createStore(0);
let persist = true;

export const saves = {
  active: () => active,
  meta: () => readMeta(active),
  occupied,
  // grava o resumo do espaço ativo
  writeMeta(m: SlotMeta) {
    if (!persist) return;
    ls.set(keyOf(active, 'meta'), JSON.stringify(m));
    saveStore.set((n) => n + 1);
  },
  // escolhe o espaço e recarrega já dentro do jogo
  play(slot: number) {
    ls.set(ACTIVE, String(slot));
    try {
      sessionStorage.setItem(PLAY, '1');
    } catch {
      /* ok */
    }
    location.replace(location.pathname + location.search);
  },
  // novo jogo num espaço (apaga o que havia nele)
  newGame(slot: number) {
    persist = false; // o que está na memória (outro jogo) não grava mais por cima de nada
    for (const p of PARTS) ls.del(keyOf(slot, p));
    saves.play(slot);
  },
  // (§317; o caderno, quem confere é ele mesmo: diary.emBranco) o espaço ativo está vazio E nada foi mexido desde que a página abriu: um jogo novo nele pode começar aqui mesmo, sem recarregar a página
  virgem: (slot: number) => slot === active && persist && PARTS.every((p) => p === 'diary' || ls.get(keyOf(slot, p)) === null),
  erase(slot: number) {
    for (const p of PARTS) ls.del(keyOf(slot, p));
    if (slot === active) persist = false;
  },
  // ao abrir a página: entrar direto no jogo (depois de escolher um espaço) em vez de mostrar a tela inicial?
  consumePlay() {
    try {
      const v = sessionStorage.getItem(PLAY);
      sessionStorage.removeItem(PLAY);
      return v === '1';
    } catch {
      return false;
    }
  },
  noSave() {
    persist = false;
  },
  saving: () => persist,
};
