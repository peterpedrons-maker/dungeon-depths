// AS CONQUISTAS (docs/CONQUISTAS.md, DESIGN.md §319; pedido do Pedro, 27/12). Um lugar só que escuta o que o jogador já viveu (marcos, gemas, folhas,
// salas, perguntas: o salvo) e o que o salvo não conta (as recusas somadas, o dado no abismo, a história ouvida até o fim), e guarda as que foram ganhas.
// - São do APARELHO, não do espaço: um jogo novo não as apaga, e as recusas e as histórias somam-se entre jogos.
// - (Pedro, 28/12) a LISTA fica na tela inicial e na pausa (src/ui/Conquistas.tsx), e uma conquista nova avisa no canto da tela, num momento calmo. Na versão
//   instalável quem avisa é a Steam (a ponte `window.steamConquista(id)`), e o aviso do jogo se cala para não vir dois.
// - Os links de teste não ganham nada: `liga()` só é chamado num jogo que grava (scene.ts).
import { PARCIAL } from '../demo';
import { guarda } from './guarda';
import MAPA from '../scene/mapa_metades.json';
import { FECHA, REGRAS, type Feito, type Vivido } from './conquistasRegra';
import { diaryStore } from './diary';
import { HER_PAGES } from './herpages';
import { progressStore } from './progress';
import { quiz, quizStore } from './quiz';
import { createStore } from './store';

const KEY = 'mdd-conquistas-v1';
export const CHAVE_CONQUISTAS = KEY;
interface Guardado {
  ganhas: Record<string, number>; // quando (ms)
  recusas: number;
  historias: number[];
  fez: Partial<Record<Feito, boolean>>;
  avisar: string[]; // ganhas e ainda não mostradas (fica guardado: a de um final avisa mesmo que a página recarregue)
}
const VAZIO: Guardado = { ganhas: {}, recusas: 0, historias: [], fez: {}, avisar: [] };
const le = (): Guardado => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...VAZIO, ...JSON.parse(raw) } as Guardado;
  } catch {
    /* sem armazenamento: começa vazio */
  }
  return structuredClone(VAZIO);
};
let G = le();
const nua = (s: string) => s.replace(/^Sala \d+ · /, ''); // i18n-ok (o nome da sala é a chave dela)
const salasTodas = (MAPA as unknown as { salas: { n?: string }[] }[]).flatMap((m) => m.salas.map((r) => r.n ?? '')).filter(Boolean);
if (PARCIAL) salasTodas.push('—'); // (a demo e o playtest: «todas as salas» só no jogo inteiro)
const folhasTodas = HER_PAGES.map((p) => p.id);

let ligada = false;
// o que a interface lê: quantas mudaram (redesenha a lista) e a fila dos avisos
export const conquistasStore = createStore<{ ganhas: Record<string, number>; avisar: string[] }>({ ganhas: G.ganhas, avisar: G.avisar });
const temSteam = () => typeof (window as unknown as { steamConquista?: unknown }).steamConquista === 'function';
const avisa = (id: string) => {
  try {
    (window as unknown as { steamConquista?: (id: string) => void }).steamConquista?.(id);
  } catch {
    /* a Steam nunca atrapalha o jogo */
  }
};
const grava = () => {
  guarda(KEY, JSON.stringify(G));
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
const mostra = () => conquistasStore.set({ ganhas: { ...G.ganhas }, avisar: G.avisar });
const confere = (chegada = false) => {
  if (!ligada) return;
  const falta = Object.keys(REGRAS).filter((id) => !G.ganhas[id]);
  if (!falta.length) return;
  const v = vivido();
  const novas = falta.filter((id) => REGRAS[id](v));
  if (!novas.length) return;
  for (const id of novas) G.ganhas[id] = Date.now();
  // (um jogo de antes das conquistas recebe muitas de uma vez ao abrir: não desfilam; estão na lista)
  if (!temSteam() && !(chegada && novas.length > 3)) G.avisar = [...G.avisar, ...novas];
  grava();
  mostra();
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
    confere(true);
  },
  // aconteceu uma coisa que o salvo não conta
  fez(o: Feito) {
    if (!ligada || G.fez[o]) return;
    G.fez = { ...G.fez, [o]: true };
    grava();
    jaJa();
  },
  recusa() {
    if (!ligada) return;
    G.recusas++;
    grava();
    jaJa();
  },
  ouviu(n: number) {
    if (!ligada || G.historias.includes(n)) return;
    G.historias = [...G.historias, n];
    grava();
    jaJa();
  },
  // outra janela do jogo gravou (story/duasabas.ts): o que ela ganhou vale aqui
  rele() {
    G = le();
    mostra();
  },
  // o aviso desta já apareceu
  avisada(id: string) {
    G.avisar = G.avisar.filter((x) => x !== id);
    grava();
    mostra();
  },
  // quanto falta (só as que se contam): [feito, total], do jogo que está aberto
  progresso(id: string): [number, number] | null {
    const v = vivido();
    const gemas = (n: number): [number, number] => [Math.min(n, v.gemas.length), n];
    switch (id) {
      case 'S13': return gemas(3);
      case 'S14': return gemas(6);
      case 'S15': return gemas(10);
      case 'S16': return gemas(15);
      case 'S17': return gemas(21);
      case 'S11': return [v.salasTodas.filter((s) => v.salas.includes(s)).length, v.salasTodas.length];
      case 'S21': return [v.folhasTodas.filter((f) => v.folhas.includes(f)).length, v.folhasTodas.length];
      case 'S24': return [v.perguntas.filter((q) => q.ok).length, v.perguntas.length];
      default: return null;
    }
  },
  // (testes)
  estado: () => ({ ligada, ...G, vivido: vivido() }),
};
