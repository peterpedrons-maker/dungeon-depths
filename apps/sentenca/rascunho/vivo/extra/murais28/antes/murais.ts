// OS MURAIS DAS SALAS (DESIGN.md §229): os desenhos de parede dos capítulos 1 a 3, refeitos no traço do mural do Contador (`muralgiz.ts`): gente
// com pose (o boneco de ampulheta), o braseiro da Casa com a bacia riscada e as línguas de fogo, a faixa de dente de serra, o sombreado
// riscado. Cada um mostra O MESMO de antes (as mesmas figuras, as mesmas contagens, a mesma ordem): só o desenho mudou. O que cada um ensina e
// o que é de puzzle está na lista do §229.
// Unidades: 40 por metro (`U`), 3 px por unidade. As salas pedem a textura por nome (`muralTex`) e o tamanho em metros (`muralSize`).
import * as THREE from 'three';
import { balanca, braseiro, chave, escrivao, fala, ground, livroAberto, moldura, muralTexture, pebbles, person, porta, serra, sino, tabua, type CItem, type MuralOpt } from './muralgiz';

export const U = 40; // unidades do desenho por metro

interface Def {
  w: number;
  h: number;
  items: () => CItem[];
  opt?: Partial<MuralOpt>;
}
// o chão de um quadro: o risco em pedaços e umas pedrinhas
const chao = (x0: number, x1: number, y: number): CItem[] => [...ground(x0, x1, y), ...pebbles([[x0 + (x1 - x0) * 0.3, y + 1.2], [x0 + (x1 - x0) * 0.72, y + 1.3]])];
// uma divisória entre dois quadros do mesmo painel: o risco e uma fileira de pontos ao lado
const divisa = (x: number, y0: number, y1: number): CItem[] => {
  const out: CItem[] = [{ p: [[x, y0], [x, y1]] }];
  for (let y = y0 + 2; y < y1 - 1; y += 3.2) out.push({ dot: [x + 1.5, y, 0.3] }, { dot: [x - 1.5, y + 1.6, 0.3] });
  return out;
};
// uma seta curta (o risco e a ponta), de (x0, y) a (x1, y)
const seta = (x0: number, x1: number, y: number): CItem[] => [{ p: [[x0, y], [x1, y]] }, { p: [[x1 - 1.6, y - 1.4], [x1, y], [x1 - 1.6, y + 1.4]] }];

// uma SALA em corte (o achado de SALA e CASA, a Escadaria): as paredes, o teto com a ponta das vigas, o vão da porta em arco embaixo
function salaCorte(x: number, gy: number, w: number, h: number, o: { door?: number; gente?: boolean; forte?: boolean } = {}): CItem[] {
  const t = gy - h;
  const W: { w?: 3 } = o.forte ? { w: 3 } : {};
  const out: CItem[] = [{ p: [[x, gy], [x, t], [x + w, t], [x + w, gy], [x - 0.05, gy]], ...W }];
  for (let vx = x + w * 0.14; vx < x + w - 0.6; vx += Math.max(2.2, w * 0.18)) out.push({ dot: [vx, t + 1.1, 0.3] });
  const dx = x + w * (o.door ?? 0.5);
  const dh = h * 0.52;
  const dw = Math.min(w * 0.16, dh * 0.42);
  out.push({ p: [[dx - dw, gy], [dx - dw, gy - dh + dw], [dx - dw * 0.6, gy - dh + dw * 0.25], [dx, gy - dh], [dx + dw * 0.6, gy - dh + dw * 0.25], [dx + dw, gy - dh + dw], [dx + dw, gy]], c: true });
  if (o.gente) out.push(...person(x + w * 0.74, gy, h * 0.72, { la: [20, 10], ra: [20, 10] }));
  return out;
}
// uma escada de mão encostada, de (x, gy) até a altura y1
function escadaMao(x: number, gy: number, y1: number, n = 4): CItem[] {
  const out: CItem[] = [{ p: [[x, gy], [x + 1.6, y1 - 1]] }, { p: [[x + 2.2, gy], [x + 3.8, y1 - 1]] }];
  for (let k = 1; k <= n; k++) {
    const u = k / (n + 1);
    out.push({ p: [[x + 1.6 * u, gy + (y1 - gy) * u], [x + 2.2 + 1.6 * u, gy + (y1 - gy) * u]], w: 1 });
  }
  return out;
}

// (o tom do giz: 0,74, perto do 0,7 dos desenhos a giz das paredes; a cal inteira, ao lado de uma tocha, pegava o laranja e o brilho do
// pós-processo e lia como escrita ACESA, que é gramática de puzzle)
const TALHADO: Partial<MuralOpt> = { fundo: 'laje', sulco: true, tone: 0.74, traco: 3 }; // os relevos: a laje lisa, o traço talhado e caiado
const AULA: Partial<MuralOpt> = { fundo: 'nada', sulco: true, tone: 0.85, traco: 3 }; // os desenhos pequenos e altos da Aula e do encaixe: na própria parede

export const MURAIS = {
  // ── Os Nichos (sala 5): ANTES · AGORA · DEPOIS. Três quadros, o mesmo braseiro e a mesma pessoa: frio; a mão que acende, a primeira chama;
  // aceso, a chama alta. (O que ensina: a ordem do tempo, pelo estado do braseiro. As palavras ficam embaixo de cada quadro, a 1,2 m uma da outra) ──
  tempo: {
    w: 144,
    h: 48,
    items: () => [
      ...moldura(144, 48),
      ...divisa(48, 6, 42),
      ...divisa(96, 6, 42),
      // ANTES: de pé, os braços caídos, diante do braseiro frio
      ...chao(4, 44, 41),
      ...person(15, 41, 27, { la: [14, 6], ra: [22, 10] }),
      ...braseiro(32, 41, 15, 0),
      // AGORA: curvado para ele, a mão dentro da bacia; a primeira chama, pequena
      ...chao(52, 92, 41),
      ...person(62, 41, 27, { lean: 13, la: [20, 12], ra: [62, 86], ll: [10, 2], rl: [14, 6] }),
      ...braseiro(81, 41, 15, 6.5),
      // DEPOIS: a chama alta; ele recua, os braços abertos para o calor
      ...chao(100, 140, 41),
      ...person(108.5, 41, 27, { lean: -4, la: [118, 158], ra: [122, 152] }),
      ...braseiro(128, 41, 15, 15),
    ],
    opt: TALHADO,
  },
  // ── O Pátio da Cisterna (sala 5): os Contáveis em volta do braseiro aceso (quatro, dois de cada lado, o braço estendido para o fogo) ──
  contaveis: {
    w: 136,
    h: 48,
    items: () => [
      ...moldura(136, 48),
      ...chao(4, 132, 41.5),
      ...braseiro(68, 41.5, 18, 15.5),
      ...person(15, 41.5, 26, { la: [16, 6], ra: [72, 82], skirt: true }),
      ...person(40, 41.5, 28.5, { lean: 6, la: [40, 70], ra: [66, 88] }),
      ...person(97, 41.5, 28.5, { lean: -6, la: [66, 88], ra: [150, 165] }),
      ...person(121, 41.5, 26, { la: [72, 82], ra: [16, 6], skirt: true }),
    ],
    opt: TALHADO,
  },
  // ── Os Banhos Secos (sala 9), a estela de DIZER: alguém fala (os riscos da fala saem da boca) para o nicho onde o DADO pousou (o dado é de
  // pedra, de verdade, na prateleira em frente ao desenho: o nicho o emoldura, com os riscos de quem pousou) ──
  dizer: {
    w: 100,
    h: 44,
    items: () => [
      ...moldura(100, 44, 1.2, 2.2, 1.4),
      ...chao(6, 58, 38.5),
      ...person(28, 38.5, 28, { la: [18, 8], ra: [64, 112] }),
      ...fala(33.5, 13.6, 1, 1.5),
      // o nicho do dado: os pés, o arco e a prateleira; em cima, os riscos curtos de quem acabou de pousar
      { p: [[66, 37.2], [97, 37.2]], w: 3 },
      { p: [[68, 37.2], [68, 21], [71, 15.5], [81.5, 12.5], [92, 15.5], [95, 21], [95, 37.2]], c: true },
      { p: [[74.5, 9.6], [73, 6.8]], w: 1 },
      { p: [[81.5, 8.8], [81.5, 5.8]], w: 1 },
      { p: [[88.5, 9.6], [90, 6.8]], w: 1 },
    ],
    opt: TALHADO,
  },
  // ── Os Banhos Secos, a estela de MENTIR (gasta): alguém cochicha no ouvido de outro, a mão em concha junto da boca ──
  mentir: {
    w: 100,
    h: 44,
    items: () => [
      ...moldura(100, 44, 1.2, 2.2, 1.4),
      ...chao(22, 80, 38.5),
      ...person(42, 38.5, 28, { lean: 15, la: [16, 6], ra: [100, 168] }),
      ...person(61, 38.5, 28, { la: [20, 10], ra: [18, 8], skirt: true }),
      { p: [[53.4, 13.8], [56.6, 13.4]], w: 1 },
      { p: [[53.6, 15.6], [56.4, 16.2]], w: 1 },
    ],
    opt: { ...TALHADO, gasto: 0.3 },
  },
  // ── A Biblioteca, a Ala das Pedras: a figura em cima, a palavra embaixo ──
  // ESCREVER: alguém, de braço erguido, risca uma tábua em pé (a última linha pela metade, a ponta do giz na mão)
  escrever: {
    w: 44,
    h: 44,
    items: () => [
      ...moldura(44, 44, 1.2, 2.2, 1.4),
      ...chao(4, 40, 38.5),
      ...person(13, 38.5, 26, { la: [16, 6], ra: [96, 118] }),
      ...tabua(24, 39, 38.5, 29, 3),
      { dot: [22.6, 15.4, 0.6] },
    ],
    opt: TALHADO,
  },
  // LER: alguém segura um livro aberto diante do rosto; o pontilhado do olhar vai da cabeça à página
  ler: {
    w: 44,
    h: 44,
    items: () => [
      ...moldura(44, 44, 1.2, 2.2, 1.4),
      ...chao(4, 40, 38.5),
      ...person(13, 38.5, 26, { la: [24, 60], ra: [52, 100] }),
      ...livroAberto(28.5, 20.5, 17),
      { p: [[16, 14.4], [20.4, 17]], d: true, w: 1 },
    ],
    opt: TALHADO,
  },
  // ESCRIVÃO: o capuz pontudo, a túnica, os dois olhos, o braço com a pena
  escrivao: {
    w: 44,
    h: 44,
    items: () => [...moldura(44, 44, 1.2, 2.2, 1.4), ...chao(4, 40, 38.5), ...escrivao(18, 38.5, 31, true)],
    opt: TALHADO,
  },
  // SENTENÇA: a tábua escrita, com o lugar da marca vazio embaixo à direita
  sentenca: {
    w: 44,
    h: 44,
    items: () => [...moldura(44, 44, 1.2, 2.2, 1.4), ...chao(4, 40, 38.5), ...tabua(11, 33, 38.5, 30, 4, true)],
    opt: TALHADO,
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
  sala: { w: 44, h: 44, items: () => [...moldura(44, 44, 1.2, 2.2, 1.4), ...chao(4, 40, 38.5), ...salaCorte(9, 38.5, 26, 24, { door: 0.34, gente: true, forte: true })], opt: TALHADO },
  casa: {
    w: 44,
    h: 44,
    items: () => [
      ...moldura(44, 44, 1.2, 2.2, 1.4),
      ...chao(2.5, 41.5, 38.5),
      ...salaCorte(4, 38.5, 11, 10),
      ...salaCorte(16, 38.5, 11, 10),
      ...salaCorte(28, 38.5, 11, 10),
      ...salaCorte(8, 28.5, 12, 9.5),
      ...salaCorte(22, 28.5, 13, 9.5),
      ...salaCorte(13, 19, 17, 9.5),
      ...escadaMao(35.4, 38.5, 28.5, 3),
      ...escadaMao(30.4, 28.5, 19, 3),
    ],
    opt: TALHADO,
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
