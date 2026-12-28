// OS MURAIS DAS SALAS (DESIGN.md §229 e §324): os desenhos de parede dos capítulos 1 a 3, pintados por `muralgiz.ts`: a gente dos filmes do
// Contador (corpo inteiro, com roupa: `muralgente.ts`), o braseiro da Casa com a bacia riscada e as línguas de fogo, a faixa de dente de serra, o sombreado
// riscado. Cada um mostra O MESMO de antes (as mesmas figuras, as mesmas contagens, a mesma ordem): só o desenho mudou. O que cada um ensina e
// o que é de puzzle está na lista do §229.
// Unidades: 40 por metro (`U`), 3 px por unidade. As salas pedem a textura por nome (`muralTex`) e o tamanho em metros (`muralSize`).
import * as THREE from 'three';
import type { Pose } from '../ui/conto/vivo';
import { braseiroCheio, chaoCheio, escrivaoCheio, falaCheia, gente, livroCheio, massa, chapa, molduraCheia, tabuaCheia, vara, type Alguem } from './muralgente';
import { balanca, braseiro, chave, ground, livroAberto, muralTexture, porta, serra, sino, type CItem, type CMassa, type MItem, type MuralOpt } from './muralgiz';

export const U = 40; // unidades do desenho por metro

interface Def {
  w: number;
  h: number;
  items: () => MItem[];
  opt?: Partial<MuralOpt>;
}
// uma divisória entre dois quadros do mesmo painel: uma tira de pedra
const divisa = (x: number, y0: number, y1: number): CMassa => vara([[x, y0], [x, y1]], 1.1, 0.8);
// uma seta curta (o risco e a ponta), de (x0, y) a (x1, y)
const seta = (x0: number, x1: number, y: number): CItem[] => [{ p: [[x0, y], [x1, y]] }, { p: [[x1 - 1.6, y - 1.4], [x1, y], [x1 - 1.6, y + 1.4]] }];

// uma SALA em corte (o achado de SALA e CASA, a Escadaria): as paredes e o teto cheios, com a ponta das vigas, o escuro de dentro, e o vão da porta em arco
function salaCheia(x: number, gy: number, w: number, h: number, door = 0.5, e = 1.5, dentro = 0.22): CMassa {
  const t = gy - h;
  const v = massa([chapa([[x, gy], [x, t], [x + w, t], [x + w, gy]], 0)], 0.86);
  v.push({ f: [[x + e, gy], [x + e, t + e], [x + w - e, t + e], [x + w - e, gy]], k: 0 }, { f: [[x + e + 0.3, gy], [x + e + 0.3, t + e + 0.3], [x + w - e - 0.3, t + e + 0.3], [x + w - e - 0.3, gy]], k: dentro });
  for (let a = x + w * 0.1; a < x + w - 0.6; a += Math.max(2.4, w * 0.13)) v.push({ dot: [a, t + e * 0.42, 0.32], t: 4 });
  const dx = x + w * door;
  const dh = h * 0.56;
  const dw = Math.min(w * 0.15, dh * 0.4);
  const arco = (d: number) => [[dx - dw - d, gy], [dx - dw - d, gy - dh + dw], [dx - (dw + d) * 0.7, gy - dh + dw * 0.28 - d * 0.7], [dx, gy - dh - d], [dx + (dw + d) * 0.7, gy - dh + dw * 0.28 - d * 0.7], [dx + dw + d, gy - dh + dw], [dx + dw + d, gy]];
  v.push({ f: arco(e * 0.75), k: 0.8 }, { f: arco(0), k: 0 });
  return { v };
}
// uma escada de mão encostada, de (x, gy) até a altura y1
const escadaCheia = (x: number, gy: number, y1: number, n = 4): CMassa => {
  const [a, b] = [[x, gy], [x + 1.6, y1 - 1.4]];
  const o = [vara([a, b], 0.7, 0.97), vara([[a[0] + 2.6, a[1]], [b[0] + 2.6, b[1]]], 0.7, 0.97)];
  for (let k = 1; k <= n; k++) { const u = k / (n + 1); const p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; o.push({ v: [{ p: [p, [p[0] + 2.6, p[1]]], e: 0.6 }] }); }
  return { v: o.flatMap((q) => q.v) };
};

// (o tom do giz: 0,74, perto do 0,7 dos desenhos a giz das paredes; a cal inteira, ao lado de uma tocha, pegava o laranja e o brilho do
// pós-processo e lia como escrita ACESA, que é gramática de puzzle)
const TALHADO: Partial<MuralOpt> = { fundo: 'laje', sulco: true, tone: 0.74, traco: 3, longe: true }; // os relevos: a laje lisa, o traço talhado e caiado
const GENTE: Partial<MuralOpt> = { ...TALHADO, pedra: [64, 60, 62] }; // (§324) os que têm gente: o campo da laje rebaixado, mais escuro, e as figuras claras nele
const DE_PE: Pose = { le: [-6, -3], ld: [7, 2], be: [-13, 4], bd: [11, 12] };
// a pessoa dos três quadros do ANTES · AGORA · DEPOIS: a mesma, com a mesma roupa
const A_DO_FOGO: Alguem = { rosto: 1, saia: 0.27, listras: 2, cabelo: 'tranca', cheio: 0.46 };
const AULA: Partial<MuralOpt> = { fundo: 'nada', sulco: true, tone: 0.85, traco: 3 }; // os desenhos pequenos e altos da Aula e do encaixe: na própria parede

export const MURAIS = {
  // ── Os Nichos (sala 5): ANTES · AGORA · DEPOIS. Três quadros, o mesmo braseiro e a mesma pessoa: frio; a mão que acende, a primeira chama;
  // aceso, a chama alta. (O que ensina: a ordem do tempo, pelo estado do braseiro. As palavras ficam embaixo de cada quadro, a 1,2 m uma da outra) ──
  tempo: {
    w: 144,
    h: 48,
    items: () => [
      molduraCheia(144, 48),
      divisa(48, 5.5, 42.5),
      divisa(96, 5.5, 42.5),
      // ANTES: de pé, os braços caídos, de olhos no braseiro frio
      chaoCheio(3.5, 45, 41.8),
      braseiroCheio(33, 42, 15, 0),
      gente(15, 42, 32, { ...DE_PE, inc: 2, cab: 9 }, A_DO_FOGO),
      // AGORA: curvada para ele, a mão dentro da bacia; a primeira chama, pequena
      chaoCheio(51.5, 93, 41.8),
      braseiroCheio(81, 42, 15, 6),
      gente(61.5, 42, 32, { le: [-9, -4], ld: [20, -2], be: [-26, -4], bd: [0, 0], inc: 15, cab: 4 }, { ...A_DO_FOGO, pegaD: [76, 22.5, -1] }),
      // DEPOIS: a chama alta; ela recua, os braços abertos para o calor
      chaoCheio(99.5, 141, 41.8),
      braseiroCheio(129, 42, 15, 13.5),
      gente(111, 42, 32, { le: [-16, -6], ld: [9, 6], be: [-118, -152], bd: [112, 150], inc: -6, cab: -4 }, { ...A_DO_FOGO, pasmo: 0.6 }),
    ],
    opt: GENTE,
  },
  // ── O Pátio da Cisterna (sala 5): os Contáveis em volta do braseiro aceso (quatro, dois de cada lado, o braço estendido para o fogo) ──
  contaveis: {
    w: 136,
    h: 48,
    items: () => [
      molduraCheia(136, 48),
      chaoCheio(4, 132, 41.8),
      gente(18, 42, 32.5, { le: [-7, -3], ld: [7, 2], be: [-10, 14], bd: [0, 0], inc: 3 }, { rosto: 1, saia: 0.27, listras: 2, cabelo: 'coque', cheio: 0.72, pegaD: [31.5, 19.5, -1], pegaE: [29.5, 24, -1] }),
      gente(43, 42, 34.5, { le: [-13, -8], ld: [17, 1], be: [-16, 12], bd: [0, 0], inc: 8 }, { rosto: 1, saia: 0.09, listras: 1, cabelo: 'curto', cheio: 0.42, pegaD: [56.5, 16.5, -1] }),
      braseiroCheio(68, 42, 18, 14.5),
      gente(93, 42, 34, { le: [-15, 0], ld: [12, 6], be: [0, 0], bd: [128, 168], inc: -6 }, { rosto: -1, saia: 0.11, listras: 2, cabelo: 'curto', barba: true, cheio: 0.74, pegaE: [79.5, 16.5, 1] }),
      gente(118.5, 42, 32, { le: [-7, -2], ld: [6, 3], be: [0, 0], bd: [22, -30], inc: -3 }, { rosto: -1, saia: 0.27, listras: 2, cabelo: 'tranca', cheio: 0.46, pegaE: [105, 19.5, 1] }),
    ],
    opt: GENTE,
  },
  // ── Os Banhos Secos (sala 9), a estela de DIZER: alguém fala (os riscos da fala saem da boca) para o nicho onde o DADO pousou (o dado é de
  // pedra, de verdade, na prateleira em frente ao desenho: o nicho o emoldura, com os riscos de quem pousou) ──
  dizer: {
    w: 100,
    h: 44,
    items: () => [
      molduraCheia(100, 44),
      chaoCheio(5, 60, 38.4),
      gente(26, 38.6, 30, { le: [-9, -4], ld: [11, 2], be: [-14, 10], bd: [0, 0], inc: 3 }, { rosto: 1, saia: 0.12, listras: 2, cabelo: 'curto', barba: true, cheio: 0.7, pasmo: 0.7, pegaD: [39.5, 21, -1] }),
      falaCheia(33.4, 12.6, 1, 1.5),
      // o nicho do dado: as pedras do arco, o escuro de dentro e a prateleira; em cima, os riscos curtos de quem acabou de pousar
      { v: [...massa([chapa([[65.4, 38], [65.4, 38], [65.4, 21], [69.4, 13.6], [81.5, 9.8], [93.6, 13.6], [97.6, 21], [97.6, 38], [97.6, 38]], 1)], 0.66), { f: chapa([[68.6, 38], [68.6, 38], [68.6, 21.6], [72, 16], [81.5, 13], [91, 16], [94.4, 21.6], [94.4, 38], [94.4, 38]], 1)(0), k: 0 }] },
      ...[[65.6, 24], [65.6, 31], [94.8, 24], [94.8, 31]].map(([x, y]): CMassa => ({ v: [{ p: [[x, y], [x + 2.6, y]], apaga: true, e: 0.45 }] })),
      vara([[65.6, 37.8], [97.4, 37.8]], 1.6, 0.97),
      vara([[74.2, 8.4], [73, 6.0]], 0.7),
      vara([[81.5, 7.8], [81.5, 5.2]], 0.7),
      vara([[88.8, 8.4], [90, 6.0]], 0.7),
    ],
    opt: GENTE,
  },
  // ── Os Banhos Secos, a estela de MENTIR (gasta): alguém cochicha no ouvido de outro, a mão em concha junto da boca ──
  mentir: {
    w: 100,
    h: 44,
    items: () => [
      molduraCheia(100, 44),
      chaoCheio(20, 82, 38.4),
      gente(58.4, 38.6, 30, { ...DE_PE, bd: [16, -24], cab: -10 }, { rosto: 1, saia: 0.27, listras: 2, cabelo: 'coque', cheio: 0.48 }),
      gente(42.5, 38.6, 31, { le: [-14, -6], ld: [16, 4], be: [-10, 8], bd: [0, 0], inc: 12, cab: 2 }, { rosto: 1, saia: 0.1, listras: 1, cabelo: 'curto', cheio: 0.74, pegaD: [51.4, 15.8, -1] }),
      falaCheia(50.6, 11.2, 1, 0.68), // (o cochicho: a marca da fala do DIZER, pequena, da boca para o ouvido; em leque, porque dois riscos paralelos leriam IGUAL)
    ],
    opt: { ...GENTE, gasto: 0.3 },
  },
  // ── A Biblioteca, a Ala das Pedras: a figura em cima, a palavra embaixo ──
  // ESCREVER: alguém, de braço erguido, risca uma tábua em pé (a última linha pela metade, a ponta do giz na mão)
  escrever: {
    w: 44,
    h: 44,
    items: () => [
      molduraCheia(44, 44),
      chaoCheio(3.5, 40.5, 38.4),
      tabuaCheia(23, 39.5, 38.6, 31, [1, 1, 0.42, 0, 0]),
      gente(16, 38.6, 30, { le: [-10, -4], ld: [9, 2], be: [-14, 8], bd: [0, 0], inc: 4 }, { rosto: 1, saia: 0.12, listras: 2, cabelo: 'curto', cheio: 0.46, pegaD: [27.6, 26.4, -1] }),
      vara([[27.6, 26.2], [30.4, 24.3]], 0.9, 1),
    ],
    opt: GENTE,
  },
  // LER: alguém segura um livro aberto diante do rosto; o pontilhado do olhar vai da cabeça à página
  ler: {
    w: 44,
    h: 44,
    items: () => [
      molduraCheia(44, 44),
      chaoCheio(3.5, 40.5, 38.4),
      gente(14, 38.6, 30, { ...DE_PE, inc: 2, cab: 12 }, { rosto: 1, saia: 0.27, listras: 2, cabelo: 'coque', cheio: 0.5, pegaD: [24.5, 24.5, -1], pegaE: [22, 25.5, -1] }),
      livroCheio(30, 20.5, 16),
      ...[[19.6, 12.6], [21.4, 13.7], [23.2, 14.8]].map(([a, b]): CItem => ({ dot: [a, b, 0.42] })),
    ],
    opt: GENTE,
  },
  // ESCRIVÃO: o capuz pontudo, a túnica, os dois olhos, o braço com a pena
  escrivao: {
    w: 44,
    h: 44,
    items: () => [molduraCheia(44, 44), chaoCheio(3.5, 40.5, 38.4), escrivaoCheio(19, 38.6, 32)],
    opt: GENTE,
  },
  // SENTENÇA: a tábua escrita, com o lugar da marca vazio embaixo à direita
  sentenca: {
    w: 44,
    h: 44,
    items: () => [molduraCheia(44, 44), chaoCheio(3.5, 40.5, 38.4), tabuaCheia(11, 33, 38.6, 31, [1, 1, 1, 0.8], true)],
    opt: GENTE,
  },
  // ── A Biblioteca, a Sala de Aula: os três exercícios (PUZZLE: as contagens e a ordem não mudam) ──
  // (a) «ACENDER ▢ BRASEIRO»: QUATRO braseiros acesos, em fila
  aula0: { w: 48, h: 32, items: () => [...ground(2, 46, 28), ...[7.5, 18.5, 29.5, 40.5].flatMap((x) => braseiro(x, 28, 9, 9))], opt: AULA },
  // (b) «▢ ANTES UM»: dois braseiros acesos; o da esquerda com DOIS pontos embaixo, o da direita com UM; a seta vai do DOIS para o UM
  aula1: {
    w: 48,
    h: 32,
    items: () => [
      ...braseiro(13, 23, 10, 9),
      ...braseiro(35, 23, 10, 9),
      ...seta(20, 28, 15),
      { dot: [10.8, 28.2, 1.0] },
      { dot: [15.2, 28.2, 1.0] },
      { dot: [35, 28.2, 1.0] },
    ],
    opt: AULA,
  },
  // (c) «PEQUENO IGUAL ▢»: UM braseiro pequeno, aceso, e embaixo dele os QUATRO pontos em quadrado
  aula2: {
    w: 48,
    h: 32,
    items: () => [...braseiro(24, 17.5, 6.6, 6), ...[[-4, 21.5], [4, 21.5], [-4, 28.5], [4, 28.5]].map(([dx, y]): CItem => ({ dot: [24 + dx, y, 1.0] }))],
    opt: AULA,
  },
  // ── A Biblioteca, o mural de encaixe (PUZZLE: cada desenho tem de se reconhecer sozinho): a porta, o livro, a chave, o sino, como as peças
  // do Museu dos Nomes (§228) ──
  porta: { w: 28, h: 28, items: () => porta(14, 25.5, 23), opt: AULA },
  livro: { w: 28, h: 28, items: () => [...livroAberto(14, 13.5, 23), { p: [[14, 20.2], [13.2, 24.6], [15.4, 23.4]], w: 1 }], opt: AULA }, // (aberto, com a fita: o livro que todo mundo reconhece)
  chave: { w: 28, h: 28, items: () => chave(5.5, 12.5, 21), opt: AULA },
  sino: { w: 28, h: 28, items: () => sino(14, 22.5, 19), opt: AULA },
  // ── A Lei Pequena (sala 18): a balança em equilíbrio, DOIS braseirinhos acesos em cada prato («DOIS IGUAL DOIS») ──
  balanca2: {
    w: 64,
    h: 45,
    items: () => {
      const b = balanca(32, 40.5, 33, 20, 0, 0.56);
      return [...serra(1.2, 62.8, 1.2, 1, 2.2, 1.4), { p: [[1.2, 43.8], [62.8, 43.8]] }, ...b.items, ...b.pans.flatMap(([px, py]) => [...braseiro(px - 4.3, py + 0.4, 6.4, 5.4, false), ...braseiro(px + 4.3, py + 0.4, 6.4, 5.4, false)])];
    },
    opt: TALHADO,
  },
  // ── A Escadaria (sala 19), o achado de SALA e CASA: uma sala sozinha, com a sua porta (e alguém dentro: é um lugar de ficar); e MUITAS
  // salas empilhadas em três andares (3, 2 e 1, como antes), ligadas por escadas de mão ──
  sala: {
    w: 44,
    h: 44,
    items: () => [molduraCheia(44, 44), chaoCheio(3.5, 40.5, 38.4), salaCheia(8, 38.6, 28, 28, 0.3), gente(27.5, 38.5, 22, DE_PE, { rosto: -1, saia: 0.27, listras: 2, cabelo: 'coque', cheio: 0.6 })],
    opt: GENTE,
  },
  casa: {
    w: 44,
    h: 44,
    items: () => [
      molduraCheia(44, 44),
      chaoCheio(2.5, 41.5, 38.4),
      ...([[4, 38.6, 11, 10.4], [16, 38.6, 11, 10.4], [28, 38.6, 11, 10.4], [8, 28.2, 12, 10], [22, 28.2, 13, 10], [13, 18.2, 17, 10]] as const).map(([x, y, w, h]) => salaCheia(x, y, w, h, 0.5, 1.1, 0.5)),
      escadaCheia(35.4, 38.6, 28.2, 3),
      escadaCheia(30.4, 28.2, 18.2, 3),
    ],
    opt: GENTE,
  },
} satisfies Record<string, Def>;
export type MuralKind = keyof typeof MURAIS;

const cache = new Map<string, THREE.CanvasTexture>();
// a textura de um mural (uma por nome, feita na primeira vez)
export function muralTex(kind: MuralKind): THREE.CanvasTexture {
  let t = cache.get(kind);
  if (!t) {
    const d: Def = MURAIS[kind];
    t = muralTexture(d.items(), { w: d.w, h: d.h, seed: 7 + [...kind].reduce((a, ch) => a + ch.charCodeAt(0), 0), ...d.opt });
    cache.set(kind, t);
  }
  return t;
}
// o tamanho de um mural na parede, em metros
export const muralSize = (kind: MuralKind): [number, number] => [MURAIS[kind].w / U, MURAIS[kind].h / U];
// (o painel de teste e as folhas de contato) todos os nomes
export const muralKinds = () => Object.keys(MURAIS) as MuralKind[];
