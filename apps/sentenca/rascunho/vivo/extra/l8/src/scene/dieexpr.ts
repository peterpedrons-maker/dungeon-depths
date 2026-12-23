// O MAPA DAS EXPRESSÕES DO DADO (DESIGN.md §190): que cara o dado faz em cada momento. Um lugar só, para o narrador ajustar sem mexer no
// motor. O desenho de cada cara (nos dois graus) está em dierosto.ts; quem anda de uma cara para outra é o DieLife (dielife.ts).
//
// Como funciona:
//  - um EVENTO (o motor chama `life.mood('evento')`) põe a cara, no grau do mapa, por `secs` segundos; depois ela volta ao neutro aos poucos;
//  - uma FALA do dado (qualquer balão: dieSay, dieTalk, as conversas, a pergunta) olha as palavras dela em FALA: a 1ª palavra da fala que
//    estiver na tabela decide a cara, por `FALA_SECS`, entrando devagar; as falas marcadas com `joy` (as comemorações) fazem `alegria`;
//  - a cara mais nova manda; o sono vem sozinho quando o jogador fica parado, e antes dele a desconfiança cresce devagar (REPOUSO).
// Nada aqui muda texto, tempo de cena ou som: só o desenho do rosto.

import type { Expr } from './dierosto';
export type { Expr } from './dierosto';

export type DieEvent =
  | 'acendeu' // o dado acendeu alguma coisa (ele queima: recua)
  | 'porta' // uma porta abriu, um pilar subiu (o puzzle foi resolvido)
  | 'erro' // o som de erro de uma sala (a Casa não aceitou)
  | 'recusa' // A CASA RECUSOU (L3): o escuro e o recomeço da sala
  | 'placa' // o dado pesado afundou uma placa
  | 'apagou' // uma chama que ele acendeu se apagou
  | 'achado' // peça, gema, segredo, a face nova do altar
  | 'pergunta' // o dado vai fazer uma pergunta (da tremida até a resposta)
  | 'acertou' // o jogador acertou a pergunta
  | 'errou' // errou a pergunta
  | 'nao_sei' // respondeu «não sei»
  | 'parado' // o jogador ficou muito tempo parado e o dado reclamou (a conversa 'idle')
  | 'traduz' // o dado mostra o desenho de uma palavra que o jogador olha
  | 'tremor' // a Casa treme (a passagem entre capítulos)
  | 'acordou' // acordou do cochilo com o jogador se mexendo
  | 'menu_novo' // tela inicial: o cursor em «Novo jogo»
  | 'menu_sair'; // tela inicial: o cursor em «Sair»

// Cada cara tem dois graus, pintados à mão (dierosto.ts): 1 = LEVE (o padrão no tom do jogo) e 2 = FORTE. `brusco`: a cara entra de uma vez
// (as sobrancelhas sobem um instante antes e o resto troca num piscar: o susto); sem `brusco`, as peças andam grau a grau, as sobrancelhas
// primeiro, a boca por último, a cada `passo` segundos (padrão PASSO). `relance`: os olhos correm até o que causou o evento antes da cara.
export interface Reacao {
  expr: Expr;
  grau?: 1 | 2; // padrão 1
  secs: number;
  brusco?: boolean;
  passo?: number;
}
export const PASSO = 0.085; // segundos por passo de uma peça (de um grau para o outro)
export const PASSO_VOLTA = 0.13; // a volta ao neutro, mais devagar
export const PASSO_FALA = 0.17; // a cara de uma fala entra devagar
export const FALA_ATRASO = 0.35; // e começa um pouco depois do balão

export const EVENTO: Record<DieEvent, Reacao> = {
  acendeu: { expr: 'medo', grau: 1, secs: 1.2, passo: 0.05 }, // o sobressalto de quem queimou
  porta: { expr: 'alegria', grau: 2, secs: 1.8 }, // (a alegria é contida e curta: Pedro, 12/12)
  erro: { expr: 'medo', grau: 1, secs: 2.2 },
  recusa: { expr: 'medo', grau: 2, secs: 4, brusco: true }, // o susto: atravessa o escuro
  placa: { expr: 'curioso', grau: 1, secs: 2 },
  apagou: { expr: 'triste', grau: 1, secs: 3 },
  achado: { expr: 'alegria', grau: 2, secs: 2.2 },
  pergunta: { expr: 'curioso', grau: 2, secs: 30 }, // (até a resposta, que troca a cara)
  acertou: { expr: 'alegria', grau: 2, secs: 2.4 },
  errou: { expr: 'triste', grau: 1, secs: 3 },
  nao_sei: { expr: 'desconfia', grau: 1, secs: 2.6 },
  parado: { expr: 'desconfia', grau: 2, secs: 3.5 },
  traduz: { expr: 'curioso', grau: 1, secs: 2.4 },
  tremor: { expr: 'medo', grau: 2, secs: 3, brusco: true },
  acordou: { expr: 'curioso', grau: 1, secs: 1.4 },
  menu_novo: { expr: 'alegria', grau: 1, secs: 2 },
  menu_sair: { expr: 'triste', grau: 2, secs: 2.5 },
};

// as palavras da fala (ids do léxico) que mudam a cara; a 1ª que aparecer na fala decide (grau 1 se não disser)
export const FALA: Record<string, { expr: Expr; grau?: 1 | 2 }> = {
  medo: { expr: 'medo', grau: 2 },
  fogo: { expr: 'medo' }, // «EU SENTIR FOGO»: ele queima
  alegria: { expr: 'alegria', grau: 2 },
  esperanca: { expr: 'alegria' },
  tristeza: { expr: 'triste', grau: 2 },
  saudade: { expr: 'triste' },
  frio: { expr: 'triste' },
  cair: { expr: 'triste' }, // «EU CAIR» (a abertura: ele caiu do poço)
  raiva: { expr: 'desconfia', grau: 2 },
  mentir: { expr: 'desconfia' },
  mentira: { expr: 'desconfia' },
  duvida: { expr: 'desconfia' },
  perg: { expr: 'curioso' }, // toda pergunta («VOCÊ AJUDAR EU ?», «VOCÊ SABER ?»): o olhar de lado
};
export const FALA_SECS = 3;
export const FALA_ALEGRIA_SECS = 2.2; // (as falas `joy`, grau 2: a alegria dura menos que as outras caras)
// as conversas soltas do dado (o `CHAT` de scene.ts, pela chave): a cara da conversa passa na frente da cara das palavras dela
export const CONVERSA: Record<string, DieEvent> = {
  idle: 'parado', // «EU ESPERAR», «VOCÊ ESPERAR ?»: o jogador sumiu
};

// O REPOUSO (sem evento nenhum): variações leves e irregulares, nunca um laço
export const REPOUSO = {
  // o quase-sorriso (só a boca, grau 1) que vem e vai quando está tudo calmo: de quanto em quanto tempo (s) e por quanto tempo
  sorrisoCada: [16, 45] as [number, number],
  sorrisoDura: [1.2, 2.8] as [number, number],
  calmoDepois: 8, // só depois de tantos segundos sem evento
  // a desconfiança que cresce com o jogador parado (antes do cochilo): primeiro as sobrancelhas, depois os olhos, depois a boca
  desconfiaSobrancelha: [12, 20] as [number, number], // parado há tantos segundos (sorteado a cada vez que ele para)
  desconfiaOlhos: [7, 12] as [number, number], // e mais tantos
  desconfiaBoca: [5, 9] as [number, number],
};
// a cara do sono (o cochilo e o bocejo); acordar volta ao neutro
export const SONO: Expr = 'sono';
