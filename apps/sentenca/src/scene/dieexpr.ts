// O MAPA DAS EXPRESSÕES DO DADO (DESIGN.md §190): que cara o dado faz em cada momento. Um lugar só, para o narrador ajustar sem mexer no
// motor. O desenho de cada cara está em dierosto.ts; quem troca de cara (sempre com um piscar, nunca pulando) é o DieLife (dielife.ts).
//
// Como funciona:
//  - um EVENTO (o motor chama `life.mood('evento')`) põe a cara por `secs` segundos; depois ela volta ao neutro, piscando;
//  - uma FALA do dado (qualquer balão: dieSay, dieTalk, as conversas, a pergunta) olha as palavras dela em FALA: a 1ª palavra da fala que
//    estiver na tabela decide a cara, por `FALA_SECS`; as falas marcadas com `joy` (as comemorações) fazem `alegria`;
//  - a cara mais nova manda (um evento depois de outro troca a cara); o sono vem sozinho quando o jogador fica parado (`sono`).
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

export const EVENTO: Record<DieEvent, { expr: Expr; secs: number }> = {
  acendeu: { expr: 'medo', secs: 1.2 },
  porta: { expr: 'alegria', secs: 1.8 }, // (a alegria é contida e curta: Pedro, 12/12)
  erro: { expr: 'medo', secs: 2.2 },
  recusa: { expr: 'medo', secs: 4 },
  placa: { expr: 'curioso', secs: 2 },
  apagou: { expr: 'triste', secs: 3 },
  achado: { expr: 'alegria', secs: 2.2 },
  pergunta: { expr: 'curioso', secs: 30 }, // (até a resposta, que troca a cara)
  acertou: { expr: 'alegria', secs: 2.4 },
  errou: { expr: 'triste', secs: 3 },
  nao_sei: { expr: 'desconfia', secs: 2.6 },
  parado: { expr: 'desconfia', secs: 3.5 },
  traduz: { expr: 'curioso', secs: 2.4 },
  tremor: { expr: 'medo', secs: 3 },
  acordou: { expr: 'curioso', secs: 1.4 },
  menu_novo: { expr: 'alegria', secs: 2 },
  menu_sair: { expr: 'triste', secs: 2.5 },
};

// as palavras da fala (ids do léxico) que mudam a cara; a 1ª que aparecer na fala decide
export const FALA: Record<string, Expr> = {
  medo: 'medo',
  fogo: 'medo', // «EU SENTIR FOGO»: ele queima
  alegria: 'alegria',
  esperanca: 'alegria',
  tristeza: 'triste',
  saudade: 'triste',
  frio: 'triste',
  cair: 'triste', // «EU CAIR» (a abertura: ele caiu do poço)
  raiva: 'desconfia',
  mentir: 'desconfia',
  mentira: 'desconfia',
  duvida: 'desconfia',
  perg: 'curioso', // toda pergunta («VOCÊ AJUDAR EU ?», «VOCÊ SABER ?»)
};
export const FALA_SECS = 3;
export const FALA_ALEGRIA_SECS = 2.2; // (as falas `joy`: a alegria dura menos que as outras caras)
// as conversas soltas do dado (o `CHAT` de scene.ts, pela chave): a cara da conversa passa na frente da cara das palavras dela
export const CONVERSA: Record<string, DieEvent> = {
  idle: 'parado', // «EU ESPERAR», «VOCÊ ESPERAR ?»: o jogador sumiu
};
// a cara do sono (o cochilo e o bocejo); acordar volta ao neutro
export const SONO: Expr = 'sono';
