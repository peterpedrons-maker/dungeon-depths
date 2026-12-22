// A 1ª HISTÓRIA DO CONTADOR, EM DESENHO (protótipo fora do jogo: `?vitrine=conto`; ROTEIRO.md, «COMO SE CONTA»). Quatro quadros riscados a
// giz na parede da praça, no traço dos desenhos da tela de carregamento (scene/chalkdraw.ts): os mesmos quadradinhos de giz, o tremor de mão, a
// ponta que afina, o traço repassado; aqui numa composição maior, com cara de mural tribal (bonecos de ampulheta, faixas de dente de serra,
// sombreado riscado). Só a 1ª história: a cidade vivendo, a Casa, um julgamento que funciona (alguém lançado dentro dela, a Casa que rola e
// pousa). Nada do boato, da estrela, do Juiz nem dos Escrivães (são as histórias seguintes).
// As coordenadas são de uma caixa de 120 × 50 unidades (y para baixo; o chão em y = 44); o pintor (contoart.ts) a encaixa no painel.
import { T, type Tx } from '../../i18n';

// (as formas e os tipos do traço moram em scene/muralgiz.ts, DESIGN.md §229: os murais das salas usam as mesmas; aqui só a história)
import { bird, circle, goat, ground, hop, house, house3d, jar, oven, pebbles, person, pipCount, puff, smallDie, spiral, sprouts, stair, stela, sun, type CItem } from '../../scene/muralgiz';
export type { CDot, CItem, CStroke } from '../../scene/muralgiz';
import type { Vivo } from './vivo';
import { HISTORIA1 } from '../../story/c4contador';
export interface CFrame {
  items: CItem[];
  line: string[]; // a legenda: as palavras (ids do léxico), na ordem em que o Contador as diz
  draw: number; // segundos para riscar o quadro inteiro
  vivo?: Vivo; // (teste, 22/12) o quadro ANIMADO: em vez de riscado traço a traço, redesenhado 12 vezes por segundo (ui/conto/vivo.ts); `draw` = a duração
}

// A MOLDURA (fica na parede de um quadro para o outro): a faixa de dente de serra em cima e embaixo
export function border(): CItem[] {
  const top: number[][] = [];
  for (let k = 0, x = 2; x <= 118; k++, x += 1.6) top.push([x, k % 2 ? 2.6 : 0.9]);
  const bot: number[][] = [];
  for (let k = 0, x = 2; x <= 118; k++, x += 1.6) bot.push([x, k % 2 ? 49.2 : 47.6]);
  return [
    { p: [[1.5, 0.4], [118.5, 0.4]], keep: true },
    { p: top, keep: true, w: 1 },
    { p: [[1.5, 47.1], [118.5, 47.1]], keep: true },
    { p: bot, keep: true, w: 1 },
    { p: [[1.5, 49.7], [118.5, 49.7]], keep: true },
  ];
}

// ══ os quadros ══
const GY = 44;

// 1 · A CIDADE: cada um no seu ofício, em duas faixas como num friso (a de cima, mais longe e menor): em cima, as casas, o poço, a árvore, o
// pastor e as cabras; embaixo, a lavoura, a água, quem conta numa pedra, o forno, as crianças jogando dado, a mãe com o filho, o tear
const UY = 24;
const Q1: CItem[] = [
  ...border(),
  ...ground(3, 117, GY),
  ...ground(20, 117, UY),
  ...sun(10, 10, 4.2),
  // ── a faixa de cima ──
  ...house(22, UY, 9, 11, { door: 0.5, step: true }),
  ...house(32.5, UY, 11, 14, { door: 0.35, band: true, win: [[0.75, 0.62]] }),
  ...house(45, UY, 8, 9, { door: 0.5, ladder: true }),
  // o poço: a boca, os dois paus, a travessa, a corda e o balde; quem puxa a água
  { p: circle(64, UY - 3.2, 3, 0.9, 12), c: true },
  { p: [[61, UY - 3.2], [61, UY]] },
  { p: [[67, UY - 3.2], [67, UY]] },
  { p: [[61.6, UY - 3.4], [61.6, UY - 9]], w: 1 },
  { p: [[66.4, UY - 3.4], [66.4, UY - 9]], w: 1 },
  { p: [[60.8, UY - 9], [67.2, UY - 9]] },
  { p: [[64, UY - 9], [64, UY - 6]], w: 1 },
  { p: [[63, UY - 6], [65, UY - 6], [64.6, UY - 4.6], [63.4, UY - 4.6], [63, UY - 5.95]], w: 1 },
  ...person(71, UY, 9, { la: [125, 150], ra: [40, 20], ll: [14, 6], rl: [10, 4], skirt: true }),
  // a árvore: o tronco, os galhos e a copa em caracóis
  { p: [[79, UY], [79.2, UY - 5], [78.4, UY - 8]], c: true },
  { p: [[79.2, UY - 4.6], [81.6, UY - 7.6]], w: 1 },
  { p: circle(77.6, UY - 9.6, 2.2), c: true, w: 1 },
  { p: circle(81.6, UY - 9.2, 2), c: true, w: 1 },
  { p: circle(79.6, UY - 12, 2.2), c: true, w: 1 },
  { p: spiral(77.6, UY - 9.6, 1.4, 1.3, 10), c: true, w: 1 },
  { p: spiral(81.6, UY - 9.2, 1.2, 1.3, 10), c: true, w: 1 },
  { p: spiral(79.6, UY - 12, 1.4, 1.3, 10), c: true, w: 1 },
  // o pastor, com o cajado; as cabras
  ...person(88, UY, 9.4, { ra: [35, 15], la: [20, 10] }),
  { p: [[90.9, UY - 4.6], [91.6, UY - 10.6], [90.6, UY - 11.4]], c: true },
  ...goat(97, UY, 0.75),
  ...goat(106, UY, 0.72),
  ...goat(113, UY, 0.5),
  // ── a faixa de baixo ──
  // a lavoura e quem capina, curvado, com a enxada
  ...sprouts(4, 11, GY),
  ...person(13.5, GY, 11.5, { lean: 24, la: [35, 20], ra: [50, 35], ll: [12, 4], rl: [6, 0] }),
  { p: [[18.4, 36.4], [11.4, 43.2], [10.3, 43.8]] },
  // quem leva a água na cabeça, andando
  ...person(23, GY, 12, { la: [140, 200], ra: [140, 200], ll: [20, 10], rl: [14, 4] }),
  ...jar(23, GY - 12 - 0.2),
  // quem CONTA: o braço erguido, riscando a pedra de contar (o ofício do Contador, antes)
  ...person(31.5, GY, 12, { ra: [105, 125], la: [15, 5] }),
  ...stela(35, 40.5, GY, 12.5, 13),
  // o forno de barro, a fumaça; quem assa, com a pá
  ...person(46, GY, 11.5, { ra: [70, 85], la: [25, 10], skirt: true }),
  { p: [[48.8, 36.2], [51.2, 38.4]], w: 1 },
  ...oven(55, GY, 4),
  // as crianças jogando dado (um no ar, um no chão)
  ...person(62.5, GY, 7.4, { ra: [115, 140], la: [30, 15] }),
  ...person(72, GY, 7.6, { la: [60, 75], ra: [20, 10], skirt: true }),
  { p: [[64.6, 36], [66.8, 33.4], [69, 35]], c: true, d: true },
  ...smallDie(67, 33.8, 1.5, 2),
  ...smallDie(67.4, GY - 0.8, 1.5, 3),
  // a casa alta, com a janela redonda
  ...house(76, GY, 11, 14, { door: 0.45, round: [0.5, 0.3], step: true, bricks: true }),
  // a mãe e o filho, de mãos dadas
  ...person(93, GY, 12, { ra: [38, 25], la: [15, 5], skirt: true }),
  ...person(97.8, GY, 6.6, { la: [55, 40], ra: [20, 10] }),
  // o tear e quem tece
  { p: [[103, GY], [103, GY - 11]] },
  { p: [[110.5, GY], [110.5, GY - 11]] },
  { p: [[102.4, GY - 10.4], [111.1, GY - 10.4]] },
  { p: [[103, GY - 2.4], [110.5, GY - 2.4]], w: 1 },
  ...[104.4, 105.8, 107.2, 108.6, 110].map((x): CItem => ({ p: [[x - 0.6, GY - 10.2], [x - 0.6, GY - 2.6]], w: 1 })),
  { p: [[103.4, GY - 4.2], [104.6, GY - 6], [105.8, GY - 4.2], [107, GY - 6], [108.2, GY - 4.2], [109.4, GY - 6], [110.2, GY - 4.6]], w: 1 },
  ...person(115, GY, 11.5, { la: [75, 85], ra: [20, 10] }),
  // os passarinhos, por último
  bird(55, 6),
  bird(60, 8.5, 0.8),
  bird(101, 7, 0.9),
  ...pebbles([[28, 45.2], [59, 45.4], [89, 45.1], [57, 25.2], [84, 25.3]]),
];

// 2 · A CASA, ao lado da cidade: a cidade pequena à esquerda; o caminho até ela; a escada encostada; gente do tamanho de um dedo na base
const Q2: CItem[] = [
  ...ground(3, 117, GY),
  ...sun(10, 9, 3.4),
  ...house(4, GY, 6, 7, { door: 0.5 }),
  ...house(11, GY, 7, 9, { door: 0.3, step: true }),
  ...house(19.5, GY, 5.5, 6, { door: 0.55 }),
  ...house(26, GY, 7, 8, { door: 0.5, band: true }),
  ...house(34, GY, 5, 6.5, { door: 0.5 }),
  ...person(41.5, GY, 4.4, { ll: [16, 8], rl: [12, 4] }),
  ...person(45, GY, 4, { la: [30, 15] }),
  // o caminho
  { p: [[43, 45.3], [52, 45.6], [58, 45.4]], d: true, w: 1 },
  // a Casa: a frente com o DOIS, o alto com o UM (o furo do poço), o lado com o TRÊS
  ...house3d(68, GY, 30, 14, 9, { front: 2, top: 1, side: 3 }),
  // a escada, da terra até o alto
  ...stair(54, GY, 68, GY - 30, 12),
  ...person(55.5, GY, 4, { ll: [14, 6] }),
  ...person(62.5, GY, 3.6, { ra: [110, 130] }),
  bird(22, 15, 0.8),
  bird(28, 13, 0.7),
  ...pebbles([[47, 45.6], [60, 45.4], [101, 45.2]]),
];

// 3 · O JULGAMENTO: o povo embaixo, olhando; alguém no alto da escada, de braços abertos; o pontilhado do lance até o furo do UM
const Q3: CItem[] = [
  ...ground(3, 117, GY),
  ...house3d(66, GY, 30, 15, 8, { front: 2, top: 1, side: 3 }),
  ...stair(48, GY, 66, GY - 30, 13),
  // o povo: duas fileiras (a de trás menor e mais alta, nos vãos da da frente), cada um de um jeito
  ...person(10, GY - 5.5, 7, { la: [10, 5], ra: [10, 5] }),
  ...person(18, GY - 5.8, 7.2, { ra: [100, 120] }),
  ...person(26, GY - 5.5, 6.8, { skirt: true }),
  ...person(34, GY - 5.6, 7, { la: [10, 5], ra: [150, 160] }),
  ...person(6, GY, 10, { la: [20, 10], ra: [20, 10] }),
  ...person(14, GY, 10.5, { ra: [105, 115], skirt: true }),
  ...person(21.5, GY, 6.5, { la: [50, 60] }),
  ...person(30, GY, 10.2, { la: [15, 5], ra: [35, 25] }),
  ...person(39, GY, 10, { ra: [118, 128], ll: [12, 4] }),
  // alguém, no alto, de braços abertos
  ...person(70.5, GY - 31.5, 7, { la: [115, 105], ra: [115, 105] }),
  // o lance: o pontilhado sobe e cai dentro do furo
  { p: [[73.8, 6.6], [77.5, 4.4], [81.5, 4], [85.4, 5.6], [88, 8.6]], c: true, d: true },
  ...pebbles([[44, 45.4], [52, 45.2]]),
];

// 4 · A CASA POUSA: o pontilhado dos três quiques (UM, DOIS, TRÊS, contados em pontos no chão, embaixo de cada um), o pó onde ela assentou, o povo de braços para cima.
// A face de cima mudou, como num dado de verdade: rolou para a frente (o UM veio para a frente, o CINCO de trás subiu; o TRÊS ficou de lado)
const Q4: CItem[] = [
  ...ground(3, 117, GY),
  ...person(5, GY, 8.5, { la: [150, 165], ra: [150, 165] }),
  ...person(10.5, GY, 9, { la: [145, 160], ra: [150, 170], skirt: true }),
  ...person(16, GY, 6, { la: [150, 160], ra: [150, 160] }),
  ...person(21, GY, 9.2, { la: [140, 155], ra: [155, 170] }),
  // os quiques: do alto, à esquerda, até onde ela pousou; a cada vez que toca o chão, o pó e a conta em pontos
  { p: hop(24, 4, 36, GY - 1, 0), c: true, d: true, w: 1 },
  { p: hop(36.4, GY - 1, 54, GY - 1, 19), c: true, d: true, w: 1 },
  { p: hop(54.4, GY - 1, 71.6, GY - 1, 27), c: true, d: true, w: 1 },
  ...puff(35.6, GY, -1),
  ...pipCount(36, 45.6, 1, 0.75),
  ...puff(53.6, GY, -1),
  ...pipCount(54, 45.6, 2, 0.75),
  ...puff(71.4, GY, -1),
  ...pipCount(71.6, 45.6, 3, 0.75),
  ...house3d(72, GY, 30, 13, 8, { front: 1, top: 5, side: 3 }),
  // ela acabou de parar: os riscos do balanço no canto de cima e o pó dos dois lados da base
  { p: [[68, 15], [66.6, 12.4], [67.4, 9.6]], c: true, w: 1 },
  { p: [[66, 17], [64.2, 13.4], [65, 9.2]], c: true, w: 1 },
  ...puff(115.5, GY - 8, 1),
  ...pebbles([[44, 45.3], [62, 45.4], [96, 45.2]]),
];

// as legendas (o que o Contador diz: números e poucas palavras; ids do léxico). O texto mora em story/c4contador.ts (narrador, docs/cap4/textos.md §17)
export const FRAMES: CFrame[] = [
  { items: Q1, line: HISTORIA1[0], draw: 14 }, // CONTÁVEIS FAZER PEQUENO CASA MEMÓRIA: «os Contáveis faziam casas pequenas» (era VIVER, que só se lê no cap. 6)
  { items: Q2, line: HISTORIA1[1], draw: 11 }, // CONTÁVEIS FAZER UM GRANDE CASA MEMÓRIA: «os Contáveis fizeram uma Casa grande»
  { items: Q3, line: HISTORIA1[2], draw: 11 }, // CASA JULGAR ALGUÉM MEMÓRIA: «a Casa julgava alguém» (LANÇAR não: é o segredo do cap. 3)
  { items: Q4, line: HISTORIA1[3], draw: 10 }, // CASA DIZER VERDADE CONFIRMADO: «a Casa dizia a verdade» (só palavras dos caps. 1 a 3)
];

// ── O QUE O JOGADOR SABE (simulado; no jogo seriam as anotações DELE no caderno, `diary.notes`, DESIGN.md §101). O jogo nunca traduz: embaixo
// de cada glifo aparece a ANOTAÇÃO dele, a lápis; sem anotação, nada. Três jogadores de exemplo ──
export type Saber = 'cap3' | 'tudo' | 'pouco';
export const SABER_ORDEM: Saber[] = ['cap3', 'tudo', 'pouco'];
export const SABER_NOME: Record<Saber, Tx> = {
  cap3: T('jogador no fim do capítulo 3', 'player at the end of chapter 3', 'jugador al final del capítulo 3'),
  tudo: T('conhecendo tudo', 'knowing everything', 'conociendo todo'),
  pouco: T('conhecendo pouco', 'knowing little', 'conociendo poco'),
};
// as anotações de quem sabe tudo (as palavras certas, como um jogador as escreveria)
const CERTAS: Record<string, Tx | string> = {
  pequeno: T('pequeno', 'small', 'pequeño'),
  todos: T('todos', 'all', 'todos'),
  contaveis: T('Contáveis', 'Countables', 'Contables'),
  mem: T('era (passado)', 'was (past)', 'era (pasado)'),
  fazer: T('fazer', 'make', 'hacer'),
  n1: '1', // i18n-ok
  n2: '2', // i18n-ok
  n3: '3', // i18n-ok
  grande: T('grande', 'big', 'grande'),
  casa: T('casa', 'house', 'casa'),
  julgar: T('julgar', 'judge', 'juzgar'),
  alguem: T('alguém', 'someone', 'alguien'),
  dizer: T('dizer', 'say', 'decir'),
  verdade: T('verdade', 'truth', 'verdad'),
  conf: T('confirmado', 'confirmed', 'confirmado'),
};
// o jogador no fim do capítulo 3: as palavras do léxico até o capítulo 3, uma ou outra com a dúvida dele;
// (LANÇAR, o segredo do capítulo 3, não entra no conto: Pedro, 16/12)
const CAP3: Record<string, Tx | string> = {
  ...CERTAS,
  contaveis: T('eles (o povo?)', 'them (the people?)', 'ellos (¿el pueblo?)'),
  mem: T('antes', 'before', 'antes'),
  julgar: T('julgar? pesar?', 'judge? weigh?', '¿juzgar? ¿pesar?'),
};
// quem sabe pouco: só os números e o que o capítulo 1 ensina nos puzzles
const POUCO: Record<string, Tx | string> = {
  todos: T('todos', 'all', 'todos'),
  n1: '1', // i18n-ok
  n2: '2', // i18n-ok
  n3: '3', // i18n-ok
  grande: T('grande', 'big', 'grande'),
  pequeno: T('pequeno', 'small', 'pequeño'),
  conf: T('certo', 'true', 'cierto'),
  dizer: T('falar?', 'speak?', '¿hablar?'),
  casa: T('sala + muitos?', 'room + many?', '¿sala + muchos?'),
};
export const NOTES: Record<Saber, Record<string, Tx | string>> = { cap3: CAP3, tudo: CERTAS, pouco: POUCO };
