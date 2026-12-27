// AS CONQUISTAS (docs/CONQUISTAS.md, DESIGN.md §319; pedido do Pedro, 27/12). Um lugar só que escuta o que o jogador já viveu (marcos, gemas, folhas,
// salas, perguntas: o salvo) e o que o salvo não conta (as recusas somadas, o dado no abismo, a história ouvida até o fim), e guarda as que foram ganhas.
// - São do APARELHO, não do espaço: um jogo novo não as apaga, e as recusas e as histórias somam-se entre jogos.
// - Nada aparece no jogo: quem avisa é a Steam. A versão instalável põe a ponte `window.steamConquista(id)`; sem ela (a web), só ficam guardadas.
// - Os links de teste não ganham nada: `liga()` só é chamado num jogo que grava (scene.ts).
import MAPA from '../scene/mapa_metades.json';
import { FECHA, REGRAS, type Feito, type Vivido } from './conquistasRegra';
import { diaryStore } from './diary';
import { HER_PAGES } from './herpages';
import { progressStore } from './progress';
import { quiz, quizStore } from './quiz';

const KEY = 'mdd-conquistas-v1';
interface Guardado {
  ganhas: Record<string, number>; // quando (ms)
  recusas: number;
  historias: number[];
  fez: Partial<Record<Feito, boolean>>;
}
const VAZIO: Guardado = { ganhas: {}, recusas: 0, historias: [], fez: {} };
const G: Guardado = (() => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...VAZIO, ...JSON.parse(raw) } as Guardado;
  } catch {
    /* sem armazenamento: começa vazio */
  }
  return structuredClone(VAZIO);
})();
const nua = (s: string) => s.replace(/^Sala \d+ · /, ''); // i18n-ok (o nome da sala é a chave dela)
const salasTodas = (MAPA as unknown as { salas: { n?: string }[] }[]).flatMap((m) => m.salas.map((r) => r.n ?? '')).filter(Boolean);
const folhasTodas = HER_PAGES.map((p) => p.id);

let ligada = false;
const avisa = (id: string) => {
  try {
    (window as unknown as { steamConquista?: (id: string) => void }).steamConquista?.(id);
  } catch {
    /* a Steam nunca atrapalha o jogo */
  }
};
const guarda = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(G));
  } catch {
    /* ok */
  }
};
const vivido = (): Vivido => {
  const p = progressStore.get();
  const d = diaryStore.get();
  return {
    flags: p.flags,
    brasas: Object.keys(p.burned).length,
    gemas: d.gems ?? [],
    folhas: d.pages,
    folhasTodas,
    salas: d.rooms.map(nua),
    salasTodas,
    perguntas: quiz.notas(),
    historias: G.historias,
    recusas: G.recusas,
    fez: G.fez,
  };
};
const confere = () => {
  if (!ligada) return;
  const falta = Object.keys(REGRAS).filter((id) => !G.ganhas[id]);
  if (!falta.length) return;
  const v = vivido();
  const novas = falta.filter((id) => REGRAS[id](v));
  if (!novas.length) return;
  for (const id of novas) G.ganhas[id] = Date.now();
  guarda();
  novas.forEach(avisa);
};
// uma vez por instante, por muitas coisas que mudem juntas (escrever no caderno muda-o a cada letra)
let marcada = false;
const jaJa = () => {
  if (!ligada || marcada) return;
  marcada = true;
  setTimeout(() => ((marcada = false), confere()), 250);
};

export const conquistas = {
  // o jogo começou, e grava: confere o que o salvo já tem, volta a dizer à Steam as que ela pode ter perdido, e passa a escutar
  liga() {
    if (ligada) return;
    ligada = true;
    Object.keys(G.ganhas).forEach(avisa);
    let flags = progressStore.get().flags;
    progressStore.subscribe(() => {
      const p = progressStore.get();
      // (S33) o altar do fim de um capítulo: a sala dele passou sem recusa nenhuma neste jogo?
      if (p.flags !== flags) for (const f of Object.keys(FECHA)) if (p.flags[f as keyof typeof p.flags] && !flags[f as keyof typeof flags] && !p.recusou?.[FECHA[f]]) conquistas.fez('deprimeira');
      flags = p.flags;
      jaJa();
    });
    diaryStore.subscribe(jaJa);
    quizStore.subscribe(() => {
      if (quizStore.get()?.result === 'idk') conquistas.fez('naosei');
      jaJa();
    });
    confere();
  },
  // aconteceu uma coisa que o salvo não conta
  fez(o: Feito) {
    if (!ligada || G.fez[o]) return;
    G.fez = { ...G.fez, [o]: true };
    guarda();
    jaJa();
  },
  recusa() {
    if (!ligada) return;
    G.recusas++;
    guarda();
    jaJa();
  },
  ouviu(n: number) {
    if (!ligada || G.historias.includes(n)) return;
    G.historias = [...G.historias, n];
    guarda();
    jaJa();
  },
  // (testes)
  estado: () => ({ ligada, ...G, vivido: vivido() }),
};
