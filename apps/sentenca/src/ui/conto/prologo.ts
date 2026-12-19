// O PRÓLOGO EM MURAL (docs/PROLOGO_MURAL.md §1, roteiro do narrador, aprovado pelo Pedro em 19/12): quatro quadros mudos, riscados a giz no
// sistema de desenho do Contador (o mesmo pintor, `contoart.ts`, e as mesmas formas, `scene/muralgiz.ts`), antes do poço. Ninguém lê a legenda
// no começo; revisto no caderno depois de aprender a língua, o jogo contou tudo desde o primeiro minuto. Tudo é NOITE até o último quadro: a
// única roda do prólogo é a boca de luz do fim.
// AQUI É SÓ O DESENHO (os quadros, na ordem do traço, e as legendas em ids do léxico). Quem o toca antes da abertura, o pular e o caderno
// são do motor. Para ver: `?vitrine=prologo` (o mesmo `ContoScreen` do conto).
// O que NÃO aparece em quadro nenhum (a lista inteira está no roteiro): capuz, o Juiz, alguém escrevendo ou talhando, as marcas PERGUNTA e
// CONFIRMADO, o dado sendo lançado, fogo na Casa, o seis, riscos de cinco e números, fila de gente, figura de saia destacada, palavras no desenho.
import { circle, clarao, estrelaCadente, fala, ground, house, house3d, pebbles, person, smallDie, type CItem } from '../../scene/muralgiz';
import { border, type CFrame } from './historia1';

const GY = 44;
const estrela = (x: number, y: number, r = 0.5): CItem => ({ dot: [x, y, r] });
const fio = (a: number[], b: number[]): CItem => ({ p: [a, b], w: 1 });

// 1 · O CÉU LIDO: as casas baixas, cinco pessoas (duas apontam para cima, uma no telhado, um adulto de mão dada com uma criança) e, em mais
// da metade do quadro, o céu: as estrelas, batidas uma por uma, e três grupos delas ligados por riscos finos (com «cara de escrita», sem
// formar glifo, grade 3 × 3, face de dado nem constelação dos puzzles: cadeias tortas, de passos desiguais)
const G1 = [[22, 9.5], [27.5, 13.2], [33, 10.4], [39, 15.6]];
const G2 = [[54, 7.4], [60.5, 12.2], [66.5, 8.6], [62, 18]];
const G3 = [[84, 11.6], [90, 7.2], [97.5, 12.8], [104, 9.4]];
const SOLTAS = [[11, 17.5], [45.5, 21], [48, 11], [74.5, 16.4], [78, 6.4], [110.5, 17], [113, 7], [70, 23.5]];
const Q1: CItem[] = [
  ...border(),
  ...ground(3, 117, GY),
  ...house(7, GY, 9, 7, { door: 0.5 }),
  ...house(18, GY, 10.5, 8.6, { door: 0.35, ladder: true }),
  ...house(89, GY, 9, 7.2, { door: 0.55, win: [[0.22, 0.4]] }),
  // quem aponta para cima, do chão
  ...person(38, GY, 9.2, { la: [16, 6], ra: [152, 170] }),
  ...person(47, GY, 9, { la: [150, 168], ra: [18, 8] }),
  // quem subiu no telhado
  ...person(23.5, GY - 8.7, 8.6, { la: [20, 10], ra: [148, 166] }),
  // o adulto e a criança, de mão dada, olhando
  ...person(64, GY, 9.2, { la: [18, 8], ra: [40, 25] }),
  ...person(68.4, GY, 5.2, { la: [58, 40], ra: [20, 10] }),
  ...pebbles([[30, 45.3], [56, 45.4], [80, 45.2], [108, 45.3]]),
  // as estrelas, uma por uma
  ...[...G1, ...G2, ...G3].map(([x, y]) => estrela(x, y, 0.72)),
  ...SOLTAS.map(([x, y], i) => estrela(x, y, i % 3 ? 0.5 : 0.62)),
  // os riscos finos que ligam três grupos
  fio(G1[0], G1[1]),
  fio(G1[1], G1[2]),
  fio(G1[2], G1[3]),
  fio(G2[0], G2[1]),
  fio(G2[1], G2[2]),
  fio(G2[1], G2[3]),
  fio(G3[0], G3[1]),
  fio(G3[1], G3[2]),
  fio(G3[2], G3[3]),
];

// 2 · A LUZ: a Casa, o dado grande (UM em cima, DOIS na frente, TRÊS no lado, o lado riscado; sem porta), riscada primeiro; uma casa só, no
// canto; três pessoas de braços para cima, uma correndo; a estrela, do alto à esquerda, com o rabo tracejado até o canto de cima da Casa, e
// onde ela encosta os riscos retos e curtos do clarão. Nenhum fogo: nem língua de chama, nem fumaça, nem a Casa «acesa»
const CASA = { x: 64, s: 22, dx: 10, dy: 6.5 };
const Q2: CItem[] = [
  ...house3d(CASA.x, GY, CASA.s, CASA.dx, CASA.dy, { front: 2, top: 1, side: 3 }),
  ...ground(3, 117, GY),
  ...house(5, GY, 8.5, 7, { door: 0.5 }),
  ...person(22, GY, 8.6, { la: [150, 166], ra: [152, 168] }),
  ...person(32, GY, 9, { la: [146, 162], ra: [154, 170] }),
  // o que corre para ela
  ...person(44, GY, 8.8, { lean: 15, la: [140, 160], ra: [150, 168], ll: [-26, 30], rl: [34, 6] }),
  ...pebbles([[16, 45.3], [52, 45.4], [104, 45.2]]),
  // as estrelas que ficaram
  estrela(9, 16, 0.45),
  estrela(34, 8, 0.5),
  estrela(47, 17, 0.42),
  estrela(98, 7.5, 0.5),
  estrela(108, 14, 0.42),
  estrela(113, 24, 0.42),
  // a estrela: o ponto, e o rabo de uma vez
  ...estrelaCadente(17, 7.5, CASA.x - 0.6, GY - CASA.s - 2.6, 1.05),
  // o clarão no canto de cima
  ...clarao(CASA.x - 0.4, GY - CASA.s - 1.4, 6, 150, 318, 1.3, 2.8),
];

// 3 · O BOATO: a mesa de lance e o dado, POUSADO, reto, parado (riscados primeiro); a praça em dois grupos frouxos, inclinados uns para os
// outros, e os riscos de fala de par em par, cada um depois do anterior (a frase anda pela praça; o dado não se mexe). As duas pontas da mesa,
// o lugar de quem lançaria, vazias. No canto direito, o pé da Casa, escura, sem raios. Ninguém apontado, ninguém no meio, ninguém escrevendo
const boca = (x: number, h: number, lean: number): [number, number] => [x + Math.sin((lean * Math.PI) / 180) * h * 0.9 + (lean > 0 ? 1.1 : -1.1), GY - h * 0.9];
const gente = (x: number, h: number, lean: number): CItem[] => person(x, GY, h, { lean, la: [16, 7], ra: [18, 8] });
const diz = (x: number, h: number, lean: number): CItem[] => fala(...boca(x, h, lean), lean > 0 ? 1 : -1, 0.8);
const Q3: CItem[] = [
  // a mesa de lance: a laje baixa em dois pés
  { p: [[51, 36.6], [69, 36.6]] },
  { p: [[51, 36.6], [51.5, 38.3], [68.5, 38.3], [69, 36.6]] },
  { p: [[54.4, 38.3], [53.8, GY]] },
  { p: [[56.4, 38.3], [56.6, GY]], w: 1 },
  { p: [[65.6, 38.3], [66.2, GY]] },
  { p: [[63.6, 38.3], [63.4, GY]], w: 1 },
  ...smallDie(60, 34.9, 3.2, 1),
  ...ground(3, 117, GY),
  // o grupo da esquerda: de A para B, de B para C, de C para D
  ...gente(9, 13.4, 9),
  ...gente(20, 12.8, -4),
  ...diz(9, 13.4, 9),
  ...gente(31, 13.6, 7),
  ...diz(20, 12.8, 6),
  ...gente(42, 12.8, -8),
  ...diz(31, 13.6, 7),
  // o da direita: a frase atravessou a praça
  ...gente(76, 13, 8),
  ...gente(87, 13.6, -5),
  ...diz(76, 13, 8),
  ...gente(98, 12.8, -9),
  ...diz(87, 13.6, 6),
  // o pé da Casa, entrando no quadro: duas arestas e um ponto
  { p: [[108.5, GY], [108.5, 4.2]] },
  { p: [[108.5, GY], [118, GY]] },
  { p: circle(114.4, 30, 1.9, 1.9, 10), c: true },
  ...pebbles([[26, 45.3], [47, 45.4], [72, 45.2], [101, 45.3]]),
  estrela(16, 9, 0.62),
  estrela(44, 6.5, 0.55),
  estrela(71, 11, 0.62),
  estrela(92, 7, 0.5),
];

// 4 · A QUEDA: o poço em corte (dois riscos compridos de cima a baixo), a BOCA no alto (o círculo, `keep`: é o que fica sozinho no fim), os
// riscos curtos de luz descendo dela; no meio, alguém de cabeça para baixo, braços e pernas abertos, com os tracinhos da velocidade por cima;
// embaixo, a linha do chão, ainda longe. Ninguém na boca, ninguém embaixo, nenhum dado caindo junto; quem cai é qualquer um
const Q4: CItem[] = [
  { p: [[50.5, 4], [50, 20], [48.6, 36], [47.4, GY]], c: true },
  { p: [[69.5, 4], [70, 20], [71.4, 36], [72.6, GY]], c: true },
  { p: circle(60, 10, 5, 5, 14), c: true, keep: true },
  { p: [[57, 16.4], [56.2, 22.5]], d: true, w: 1 },
  { p: [[60, 16.8], [60, 21]], d: true, w: 1 },
  { p: [[63, 16.4], [63.8, 22.5]], d: true, w: 1 },
  // quem cai: os pés para cima (o boneco gira em volta dos pés), a cabeça para baixo
  ...person(59.4, 25, 9.6, { lean: 168, la: [72, 58], ra: [80, 50], ll: [34, 16], rl: [40, 12] }),
  { p: [[56.6, 22.6], [56.4, 20]], w: 1 },
  { p: [[59.8, 23.2], [59.8, 21.2]], w: 1 },
  { p: [[62.8, 22.8], [63, 20.4]], w: 1 },
  ...ground(48, 72, GY),
  ...pebbles([[54, 45.2], [66, 45.3]]),
];

// as legendas (ids do léxico; o texto é do narrador, docs/PROLOGO_MURAL.md §2) e os segundos de traço do roteiro
export const PROLOGO: CFrame[] = [
  { items: Q1, line: ['contaveis', 'ler', 'escuro', 'mem'], draw: 9 },
  { items: Q2, line: ['todos', 'ver', 'casa', 'mem'], draw: 9 },
  { items: Q3, line: ['alguem', 'acender', 'casa', 'boato'], draw: 10 },
  { items: Q4, line: ['voce', 'agora'], draw: 9 },
];
