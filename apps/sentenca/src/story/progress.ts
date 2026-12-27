import { FACES } from '../faces';
import { saves, slotKey } from './save';
import { createStore } from './store';

// Marcos da história. O mundo muda conforme eles acontecem (luz, escrita mais viva, faces do dado).
// Guardado no aparelho; sem isso o jogador começaria de novo a cada visita.
const KEY = slotKey('progress'); // (no espaço de jogo ativo: story/save.ts)

// Em ordem: cada marco alcançado sobe um "estágio" da Casa.
export const STAGE_FLAGS = ['fogo', 'dois', 'tres', 'escrivao', 'selo', 'brasas'] as const;
export type Flag = (typeof STAGE_FLAGS)[number] | 'intro' | 'prologo' | 'eco' | 'elevador' | 'nota5caiu' | 'nota5' | 'licenca5dado' | 'licenca5' | 'abismo5' | 'atravessar' | 'cap5' | 'fim5' | 'cap6abre' | 'cap6' | 'fim6' | 'cap7abre' | 'contou7' | 'mureta7' | 'juiz7' | 'parede7' | 'pergunta7' | 'fimconf' | 'fimnao' | 'fimdenovo' | 'fimlancar' | 'dela6' | 'vida6' | 'cidade6' | 'arquivo6' | 'visita6' | 'conta6frase' | 'conta6dedos' | 'conta6' | 'conta6numero' | 'boca6' | 'varal6' | 'varal6fundo' | 'varal6ponto' | 'varal6soponto' | 'varal6fim' | 'limiar6viu' | 'limiar6' | 'limiar6foi' | 'sofa5' | 'sofa5voz' | 'sofa5letras' | 'sofa5faltou' | 'sofa5palavra' | 'sofa5fim' | 'dela5' | 'c4_dado' | 'c4_entregou' | 'dado' | 'giz' | 'caiu' | 'caderno' | 'cap1' | 'cap2' | 'cap3' | 'cap4' | 'troca' | 'gema' | 'peso' | 'passagem1' | 'passagem2' | 'passagem3' | 'corredor1' | 'alcapao' | 'ecoTut' | 'argola' | 'portas' | 'deslizar' | 'conto1' | 'conto2' | 'conto3' | 'conto4' | 'conto5' | 'fim4' | 'cap5abre' | 'atalho5' | 'escada3pe' | 'escada3alto' | 'escada3' | 'sino5' | 'beira5'; // escada3pe, escada3alto: prendeu aberto o portão do pé e o do alto da escada de serviço do poço, no capítulo 3 (rooms/c3portoes.ts); escada3: os dois // boca6: abriu por dentro a boca «DENTRO» do abismo (a s11 do cap. 6) // cidade6: abriu o elevador da cidade (a s5 do cap. 6); é o que chama a 4ª história do Contador (story/conto.ts) // visita6: resolveu a s6 do cap. 6; é o gancho do sino da 5ª // conta6*, varal6*: a cena da s8 do cap. 6 (rooms/varalCena.ts) // beira5: já pensou «Já está escrito.» na beira do abismo // atalho5: levantou por baixo a tampa do atalho da beira (s4) na s1 // sino5: o sino da cidade já tocou para quem chegou à beira do abismo (a 3ª história do Contador) // cap5abre: já entrou no capítulo 5 (o cartão «CINCO · A Ordem» vem uma vez, na s1)
 // portas: abriu a porta do fim da rua de «Portas Iguais» (a s11 do capítulo 4; docs/cap4/puzzles.md §11): a s10 o lê para o sino tocar na volta à praça (a história 1 do Contador) // argola: já chegou perto da 1ª porta que julga do capítulo 3 (a argola) e ouviu o pensamento de ensino (DESIGN.md §245) // ecoTut: já fez o 1º eco no tutorial guiado da Vertigem (o aviso não volta; DESIGN.md §219) // alcapao: abriu por baixo o alçapão do atalho da s10 do capítulo 3 para o poço do contrapeso da s9 do capítulo 2 (DESIGN.md §209) // passagem2: já desceu do capítulo 2 para o 3 pela escada «Até a Rocha» (só com ?cap3=1, DESIGN.md §191) // corredor1: já passou pelo corredor de carga e sentiu a Casa se mexer em cima (DESIGN.md §126.1) // passagem1: já viu a passagem do capítulo 1 para o 2 (DESIGN.md §122) // gema: já viu a cena inteira da gema (as outras são curtas) // cap2: terminou o capítulo 2 (a passagem de fecho 2→3, DESIGN.md §161) // cap1: terminou o capítulo 1 (a tela inicial passa a mostrar o último lugar salvo) // peso: o dado voltou do altar do Tribunal com a face do Peso (DESIGN.md §77) // troca: o dado voltou do altar de «Todos Contra Mim» (o fim do capítulo 3) com a face da Troca (DESIGN.md §217) // cap3: terminou o capítulo 3 (a passagem de fecho 3→4, §217)
export const MAX_STAGE = STAGE_FLAGS.length;

interface State {
  flags: Partial<Record<Flag, true>>;
  recusou?: Record<string, true>; // as salas em que a Casa já o recusou neste jogo (a conquista S33: story/conquistas.ts)
  burned: Record<string, true>; // braseiros que o jogador já acendeu (a cena completa só toca na 1ª vez de cada um)
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const j = JSON.parse(raw);
      const flags = j.flags ?? {};
      // quem já tinha passado da sala 2 antes de o caderno existir continua com o diário
      if (STAGE_FLAGS.slice(1).some((f) => flags[f])) flags.caderno = true;
      // (DESIGN.md §183) o caderno saiu do Vestíbulo e foi para o Poço: quem salvou FORA do Poço sem o caderno (no Vestíbulo, antes de pegá-lo)
      // não volta para buscá-lo: ganha o caderno, como quem já tinha passado da sala 2. Quem salvou no Poço o acha lá.
      const m = saves.meta();
      if (!flags.caderno && m && m.roomName.replace(/^Sala \d+ · /, '') !== 'O Poço') flags.caderno = true; // i18n-ok
      return { flags, burned: j.burned ?? {}, recusou: j.recusou };
    }
  } catch {
    /* sem armazenamento: começa do zero */
  }
  return { flags: {}, burned: {} };
}

export const progressStore = createStore<State>(load());
let persist = true;
progressStore.subscribe(() => {
  if (!persist) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(progressStore.get()));
  } catch {
    /* ok */
  }
});

// as faces do dado liberadas dependem dos marcos: o capítulo 1 inteiro é só o Fogo
function applyFaces() {
  const f = progressStore.get().flags;
  // O capítulo 1 é só o Fogo. O Peso chega no fim dele: o dado entra no altar do Tribunal e volta com a face nova (DESIGN.md §13 e §77).
  FACES[2].unlocked = true; // Fogo
  FACES[1].unlocked = !!f.peso; // Peso
  FACES[0].unlocked = !!f.eco; // (reservado: a 3ª face chega com o marco "eco")
  FACES[3].unlocked = !!f.troca; // (a 4ª face, a Troca, chega no fim do capítulo 3, no altar de «Todos Contra Mim»: DESIGN.md §217)
  FACES[5].unlocked = !!f.atravessar; // (a 6ª, o Atravessar, no fim do capítulo 5, no altar de «Cinco Linhas»: docs/cap5/puzzles.md §16)
  FACES[4].unlocked = !!f.deslizar; // (a 5ª, o Deslizar, no fim do capítulo 4, no altar de «Quatro Linhas»: docs/cap4/puzzles.md §17)
}
applyFaces();

export const progress = {
  has: (f: Flag) => !!progressStore.get().flags[f],
  stage: () => STAGE_FLAGS.reduce((n, f) => n + (progressStore.get().flags[f] ? 1 : 0), 0),
  // devolve true se o marco é novo
  set(f: Flag): boolean {
    if (progressStore.get().flags[f]) return false;
    progressStore.set((s) => ({ ...s, flags: { ...s.flags, [f]: true } }));
    applyFaces();
    return true;
  },
  // true se é a primeira vez que este braseiro é aceso
  firstBurn(key: string): boolean {
    if (progressStore.get().burned[key]) return false;
    progressStore.set((s) => ({ ...s, burned: { ...s.burned, [key]: true } }));
    return true;
  },
  recusou(sala: string) {
    if (!progressStore.get().recusou?.[sala]) progressStore.set((s) => ({ ...s, recusou: { ...s.recusou, [sala]: true } }));
  },
  // só pré-visualizações (?demo) e testes
  noSave() {
    persist = false;
  },
  reset() {
    progressStore.set({ flags: {}, burned: {} });
    applyFaces();
  },
};
