// O CONTADOR: quadro de teste (?vitrine=contador; docs/cap3/arte.md). Hoje o quadro mostra o Contador que ANDA pelo chão e pela parede
// (`buildAnda`, mais abaixo; aprovado pelo Pedro em 10/12); o quadro anterior, descrito aqui em cima, segue em `?vitrine=contador&contador=parede`. FORA do jogo: sem puzzle, nada salvo, nenhum furo contado. O cenário é
// o quadro do capítulo 3 (cap3estilo.ts, a galeria das testemunhas), sem mudar nada nele: o Contador mora no fundo da galeria, no trecho livre
// da parede de cantaria entre a última pilastra e a porta, no frio do poço.
// A FORMA (DIRECAO_DE_ARTE.md §10.1): um desenho de GIZ VELHO (cinza-amarelado, meio apagado: o mesmo giz da contagem do banco), um pouco menor
// que uma pessoa. O tronco são três grupos de cinco empilhados (quatro riscos e o que corta); braços e pernas, riscos soltos (não se tocam no
// cotovelo nem no joelho). Onde seria a cabeça, os PONTOS DE DADO do número que ele está dizendo, no desenho dos números da língua (n1 a n5; o
// zero é o anel), à altura do olho do jogador, sempre INCLINADOS (a cabeça de lado, um dado pousado numa quina): inclinado, nenhum par de
// pontos fica lado a lado, e nada lê como olhos. Sem boca, sem contorno de cabeça, sem capuz. SEMPRE INCOMPLETO: o grupo de baixo não tem o
// risco que corta (o quinto que falta).
// O MOVIMENTO: parado, é um desenho na pedra. Quando conta, SE REFAZ: o desenho novo se risca traço a traço (0,15 s por risco, o ritmo de quem
// conta; o tronco literalmente conta de um em um), cada risco novo sai claro (giz fresco) e envelhece em ~1 s para o giz dele; o desenho velho
// some por DISSOLUÇÃO PONTILHADA na mesma ordem, soltando um pó que cai; a cabeça muda de número por último. Para ANDAR, ele se desenha na
// superfície seguinte (aqui: da parede para a face da pilastra, as pernas passando por cima do degrau da base), começando pelas pernas, enquanto
// o da parede se desfaz das pernas para cima. Na pilastra, ergue a mão de CINCO RISCOS e conta nos dedos (cap. 6): um dedo por vez, e a cabeça
// acompanha (1, 2, 3, 4, 5).
// Feito num canvas pequeno por superfície (80 px por metro, nearest), repintado só enquanto algo muda; um desenho por superfície.
// Para as capturas (só em desenvolvimento): `__contador = { t: segundos do roteiro }` congela o instante; `__estilo()` dá as câmeras
// (parado t=2, contando t=7,45, passando t=16,5); `__contadorCanvas` são os dois canvas, para ver o desenho de perto.
import * as THREE from 'three';
import { buildCap3Estilo } from './cap3estilo';
import { hash } from '../chalkdraw';
import type { Ctx, Room } from '../types';

// ══ o quadro do desenho (metros, no plano da superfície; origem no meio dos pés, y para cima) ══
const FX0 = -0.72;
const FX1 = 0.72;
const FY0 = -0.05;
const FY1 = 2.3; // (a mão erguida, na pilastra, chega a 2,1 m)
const PPM = 50; // pixels por metro (o giz de 2 px = 4 cm: a 3 m, um traço de 2 pixels do jogo; a 5 m ainda lê. Mais fino, some)
const CW0 = Math.round((FX1 - FX0) * PPM);
const CH0 = Math.round((FY1 - FY0) * PPM);
const CW = CW0;
const CH = CH0;
const HEAD_Y = 1.62; // o meio dos pontos da cabeça: a altura do olho do jogador (é com ele que o Contador fala)
const PIP_SP = 0.135; // o passo da grade 3 × 3 dos pontos
const PIP_R = 0.046;
// o giz velho (o da contagem do banco no quadro do cap. 3: #a8a490 e #cfcab2) e o fresco, que só dura o instante de riscar
// (puxados para o cinza: na luz da tocha, o giz mais amarelo caía no DOURADO da paleta, a cor da escrita acesa, que não é dele)
const OLD = [
  [0x8a, 0x89, 0x7f],
  [0xa4, 0xa2, 0x95],
  [0xb8, 0xb5, 0xa6],
  [0xc8, 0xc5, 0xb5],
];
const FRESH = [0xd8, 0xd8, 0xcc]; // (frio e não muito claro: o giz branco na luz da tocha virava laranja, e laranja aceso é do fogo)
const DUST = [0x8e, 0x8a, 0x78];
const DRAW_S = 0.15; // segundos por risco
const PIP_S = 0.15;
const FINGER_S = 0.3; // (contando nos dedos: um dedo de cada vez, com uma pausa entre eles)

type P2 = [number, number];
type Part = 'torso' | 'arm' | 'hand' | 'leg' | 'foot' | 'head';
interface Stroke {
  pts: P2[];
  kind: 'r' | 'pip' | 'ring';
  part: Part;
  dur: number;
  after?: number; // (uma pausa depois do risco: contando nos dedos, ele espera entre um dedo e outro)
}
interface Pose {
  dx: number; // o desenho todo desliza um pouco (cada vez que se refaz, ele não fica no mesmo lugar)
  lean: number;
  arm: [[number, number], [number, number]]; // [esq., dir.]: [braço, antebraço], ângulo a partir de "caído", + para fora
  leg: [[number, number], [number, number]]; // [coxa, canela]
  head: { dx: number; tilt: number };
  n: number; // o número da cabeça (0 = o anel)
  hand?: number; // quantos dedos riscados na mão direita (a mão erguida), 0..5
  headless?: boolean;
  bodyless?: boolean; // (só a cabeça: as trocas de número enquanto conta nos dedos)
  dir?: number; // (andando: os dois pés apontam para onde ele vai, +1 direita, −1 esquerda; parado, cada pé aponta para fora)
}

// as posições dos pontos dos números (lexicon.json: n1 [4], n2 [0,8], n3 [0,4,8], n4 [0,2,6,8], n5 [0,2,4,6,8])
const CELLS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8] };

// monta um desenho (os riscos na ordem "natural"; a ordem de riscar sai de `order`)
function figure(p: Pose, seed: number): Stroke[] {
  let s = seed * 9301 + 49297;
  const r = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  const j = (v: number, a = 0.008) => v + (r() - 0.5) * 2 * a;
  const out: Stroke[] = [];
  const add = (pts: P2[], part: Part, kind: Stroke['kind'] = 'r', dur = DRAW_S, after = 0) => out.push({ pts: pts.map(([x, y]) => [x + p.dx, y] as P2), kind, part, dur, after });
  // o tronco: três grupos de cinco, do peito para a bacia, no eixo inclinado `lean` em torno do meio da bacia
  const HIP: P2 = [0, 0.6];
  const tr = (x: number, y: number): P2 => {
    const c = Math.cos(p.lean);
    const sn = Math.sin(p.lean);
    const dy = y - HIP[1];
    return [HIP[0] + x * c - dy * sn, HIP[1] + x * sn + dy * c];
  };
  const groups = [
    { y0: 1.08, y1: 1.35, w: 0.32 },
    { y0: 0.85, y1: 1.04, w: 0.27 },
    { y0: 0.61, y1: 0.79, w: 0.23, noCross: true }, // (o que falta: o quinto do último grupo)
  ];
  if (!p.bodyless) {
    for (const g of groups) {
      for (let k = 0; k < 4; k++) {
        // (os riscos tombam um pouco para a direita, como a contagem feita à mão: em pé e paralelos, liam como costelas)
        const x = -g.w / 2 + (g.w / 3) * k;
        const lean = 0.035 + (r() - 0.5) * 0.03;
        add([tr(j(x + lean), j(g.y1 + 0.005, 0.012)), tr(j(x - lean * 0.3), j(g.y0, 0.012))], 'torso');
      }
      if (!g.noCross) add([tr(j(-g.w / 2 - 0.06), j(g.y0 + (g.y1 - g.y0) * 0.12)), tr(j(g.w / 2 + 0.06), j(g.y1 - (g.y1 - g.y0) * 0.12))], 'torso');
    }
    // os braços: do canto de cima do peito; o antebraço começa um pouco longe do fim do braço (riscos soltos)
    const wrists: P2[] = [];
    ([-1, 1] as const).forEach((sx, i) => {
      const [a, b] = p.arm[i];
      const sh = tr(sx * 0.2, 1.33); // (o ombro fica para fora do peito: o braço não se mistura com os riscos do tronco)
      const UA = 0.29;
      const FA = 0.26;
      const el: P2 = [sh[0] + sx * Math.sin(a) * UA, sh[1] - Math.cos(a) * UA];
      add([[j(sh[0] + sx * 0.01), j(sh[1])], [j(el[0]), j(el[1])]], 'arm');
      const e2: P2 = [el[0] + sx * Math.sin(b) * 0.025, el[1] - Math.cos(b) * 0.025];
      const wr: P2 = [el[0] + sx * Math.sin(b) * FA, el[1] - Math.cos(b) * FA];
      add([[j(e2[0]), j(e2[1])], [j(wr[0]), j(wr[1])]], 'arm');
      wrists.push(wr);
    });
    // a MÃO DE CINCO RISCOS (na mão erguida, a direita): o polegar para dentro e quatro dedos em leque; cada um é um risco
    if (p.hand) {
      const [wx, wy] = wrists[1];
      const fan: [number, number][] = [
        [-1.1, 0.14], // o polegar
        [-0.45, 0.17],
        [-0.08, 0.19],
        [0.27, 0.18],
        [0.6, 0.15],
      ];
      for (let k = 0; k < p.hand; k++) {
        const [ang, len] = fan[k];
        // (os dedos nascem num arco em volta do pulso, a palma vazia no meio: juntos no pulso, os cinco viravam um borrão)
        const bx = wx + Math.sin(ang) * 0.05;
        const by = wy + Math.cos(ang) * 0.05;
        add([[j(bx, 0.004), j(by, 0.004)], [j(bx + Math.sin(ang) * len, 0.004), j(by + Math.cos(ang) * len, 0.004)]], 'hand', 'r', FINGER_S, 0.3);
      }
    }
    // as pernas: do canto de baixo da bacia; a canela começa um pouco longe do joelho; o pé, um risquinho para fora
    ([-1, 1] as const).forEach((sx, i) => {
      const [a, b] = p.leg[i];
      const hp = tr(sx * 0.075, 0.59);
      const kn: P2 = [hp[0] + sx * Math.sin(a) * 0.31, hp[1] - Math.cos(a) * 0.31];
      add([[j(hp[0]), j(hp[1])], [j(kn[0]), j(kn[1])]], 'leg');
      const k2: P2 = [kn[0] + sx * Math.sin(b) * 0.025, kn[1] - Math.cos(b) * 0.025];
      const an: P2 = [kn[0] + sx * Math.sin(b) * 0.3, kn[1] - Math.cos(b) * 0.3];
      add([[j(k2[0]), j(k2[1])], [j(an[0]), j(an[1])]], 'leg');
      const fx = p.dir ?? sx;
      add([[j(an[0] + fx * 0.012), j(an[1] + 0.004)], [j(an[0] + fx * 0.085), j(an[1] - 0.012)]], 'foot');
    });
  }
  // a cabeça: o 4 e o 5 como a face de um dado um pouco de lado (a grade a 3/4 da largura) e inclinada ~27°: assim NENHUM par de pontos fica
  // a menos de 26° da horizontal (num quadrado, qualquer giro deixa um par a 22° ou menos, e em pé o par de cima lia como olhos; estreitando
  // mais, até 30°, o 5 deixava de ler como o 5 do dado)
  if (!p.headless) {
    // (o 1, o 2 e o 3 ficam como na língua, quase sem giro: a diagonal já não lê como olhos, e estreitada ela virava uma fileira em pé, que
    // não é o 3 dos Contáveis)
    const cx = p.head.dx;
    const side = p.n >= 4;
    const tilt = side ? p.head.tilt : p.head.tilt * 0.15;
    const c = Math.cos(-tilt);
    const sn = Math.sin(-tilt);
    if (p.n === 0) add([[cx, HEAD_Y]], 'head', 'ring', PIP_S * 3);
    else
      for (const i of CELLS[p.n]) {
        const gx = ((i % 3) - 1) * PIP_SP * (side ? 0.75 : 0.8);
        const gy = (1 - Math.floor(i / 3)) * PIP_SP;
        add([[j(cx + gx * c - gy * sn, 0.004), j(HEAD_Y + gx * sn + gy * c, 0.004)]], 'head', 'pip', PIP_S);
      }
  }
  return out;
}

// ══ os pixels de cada risco (no canvas da superfície), com a fração do traço em que cada um nasce ══
interface Pix {
  x: number;
  y: number;
  f: number; // 0..1: quando nasce ao longo do risco
  k: number; // o tom do giz velho
  d: number; // 0..1: quando some na dissolução
  dust: boolean;
}
interface RStroke {
  s: Stroke;
  px: Pix[];
  line: P2[]; // (em px, para a ponta do giz)
  len: number;
}
const toPxFig = ([x, y]: P2): P2 => [(x - FX0) * PPM, (FY1 - y) * PPM];
// (`toPx` e o tamanho do canvas mudam no CHÃO-E-PAREDE do Contador que anda: lá o desenho mora numa folha dobrada na quina)
function raster(s: Stroke, seed: number, fade: number, toPx: (p: P2) => P2 = toPxFig, CW = CW0, CH = CH0): RStroke {
  const m = new Map<number, { x: number; y: number; f: number }>();
  const put = (x: number, y: number, f: number) => {
    if (x < 0 || y < 0 || x >= CW || y >= CH) return;
    const key = y * CW + x;
    const o = m.get(key);
    if (!o || f < o.f) m.set(key, { x, y, f });
  };
  const line = s.pts.map(toPx);
  let len = 0;
  if (s.kind === 'pip' || s.kind === 'ring') {
    const [cx, cy] = line[0];
    const R = (s.kind === 'ring' ? 0.06 : PIP_R) * PPM;
    for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++)
      for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
        const ang = (Math.atan2(y + 0.5 - cy, x + 0.5 - cx) + Math.PI) / (2 * Math.PI);
        if (s.kind === 'pip' ? d <= R + 0.25 : Math.abs(d - R) < 1.0) put(x, y, s.kind === 'pip' ? ang * 0.5 + (d / R) * 0.5 : ang);
      }
  } else {
    for (let k = 1; k < line.length; k++) len += Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]);
    let acc = 0;
    for (let k = 1; k < line.length; k++) {
      const [x0, y0] = line[k - 1];
      const [x1, y1] = line[k];
      const l = Math.hypot(x1 - x0, y1 - y0);
      for (let d = 0; d <= l; d += 0.4) {
        const u = d / (l || 1);
        const f = (acc + d) / (len || 1);
        const size = f < 0.08 || f > 0.92 ? 1 : 2; // (as pontas afinam)
        const bx = Math.round(x0 + (x1 - x0) * u - size / 2);
        const by = Math.round(y0 + (y1 - y0) * u - size / 2);
        for (let yy = 0; yy < size; yy++) for (let xx = 0; xx < size; xx++) put(bx + xx, by + yy, f);
      }
      acc += l;
    }
  }
  // o giz falha no grão da pedra e está meio apagado (esfregões tortos, como em chalkdraw.ts); nos pontos da cabeça, menos (é o que ele diz)
  const px: Pix[] = [];
  const keepBase = s.kind === 'r' ? 0.06 + fade : 0.02 + fade * 0.15;
  for (const o of m.values()) {
    const h = hash(o.x * 7 + seed * 31, o.y * 13 + 5);
    const streak = 0.55 + 0.45 * Math.sin(o.x * 0.13 + o.y * 0.5 + seed) * Math.sin(o.y * 0.21 - o.x * 0.05);
    if (h < keepBase * (0.6 + 0.6 * streak)) continue;
    const h2 = hash(o.x * 5 + 1, o.y * 9 + seed * 7);
    px.push({ x: o.x, y: o.y, f: o.f, k: h2 < 0.22 ? 0 : h2 < 0.55 ? 1 : h2 < 0.85 ? 2 : 3, d: hash(o.x * 3 + seed, o.y * 11 + 17), dust: hash(o.x + seed * 13, o.y * 5 + 3) < 0.28 });
  }
  return { s, px, line, len };
}

// ══ uma APARIÇÃO: um desenho numa superfície, riscado a partir de `t0` numa ordem, e desfeito a partir de `out.t` (noutra ordem) ══
const ORDERS: Record<'conta' | 'passo', Part[]> = {
  conta: ['torso', 'arm', 'hand', 'leg', 'foot', 'head'], // (contando: o tronco conta de um em um; o número sai por último)
  passo: ['leg', 'foot', 'torso', 'arm', 'head', 'hand'], // (andando: as pernas primeiro, na superfície nova; a cabeça antes da mão)
};
interface Out {
  t: number;
  order: 'conta' | 'passo';
  step: number;
  dur: number;
  lag: number;
}
interface App {
  surf: number;
  rs: RStroke[]; // na ordem de riscar
  at: number[]; // quando cada risco começa
  outAt: number[] | null; // quando cada risco começa a se desfazer
  outDur: number;
}
const byOrder = (st: Stroke[], ord: Part[]) => ord.flatMap((p) => st.filter((s) => s.part === p));
function makeApp(surf: number, pose: Pose, seed: number, t0: number, order: 'conta' | 'passo', out?: Out): App {
  const st = byOrder(figure(pose, seed), ORDERS[order]);
  const rs = st.map((s, i) => raster(s, seed * 101 + i, 0.08 + hash(seed, i) * 0.12));
  const at: number[] = [];
  let t = t0;
  for (const s of st) {
    at.push(t);
    t += s.dur + (s.after ?? 0);
  }
  let outAt: number[] | null = null;
  if (out) {
    const od = byOrder(st, ORDERS[out.order]);
    outAt = st.map((s) => out.t + out.lag + od.indexOf(s) * out.step);
  }
  return { surf, rs, at, outAt, outDur: out?.dur ?? 0.6 };
}

// ══ O ROTEIRO (um laço de 26 s; `__contador = { t }` congela um instante dele) ══
// 0 · parado na parede, dizendo 4 · 3 · CONTA: se refaz com o braço erguido, a cabeça vira 5 · 10,5 · ANDA para a pilastra (as pernas primeiro;
// o da parede se desfaz) · 14,1 · conta nos DEDOS: a mão de cinco riscos, um dedo por vez, a cabeça acompanha · 21 · volta para a parede.
const LOOP = 26;
const STAND: Pose = { dx: 0, lean: 0.03, arm: [[0.4, 0.2], [0.34, 0.12]], leg: [[0.1, 0.03], [0.08, -0.02]], head: { dx: 0.02, tilt: 0.47 }, n: 4 };
const COUNT: Pose = { dx: 0.04, lean: -0.05, arm: [[0.4, 0.22], [1.2, 2.95]], leg: [[0.12, 0.04], [0.06, 0.0]], head: { dx: 0.13, tilt: -0.47 }, n: 5 };
const HAND: Pose = { dx: 0, lean: 0.0, arm: [[0.1, 0.04], [3.12, 3.14]], leg: [[0.05, 0.0], [0.05, -0.02]], head: { dx: -0.06, tilt: 0.47 }, n: 0, hand: 5, headless: true };
function script(): App[] {
  const W = 0;
  const P = 1;
  const apps: App[] = [];
  // (o "volta para a parede" do laço anterior: é o desenho parado do começo)
  const back = (t0: number, outT: number) => makeApp(W, STAND, 11, t0, 'passo', { t: outT, order: 'conta', step: DRAW_S, dur: 0.8, lag: 0.15 });
  apps.push(back(21 - LOOP, 3));
  apps.push(makeApp(W, COUNT, 12, 3, 'conta', { t: 10.5, order: 'passo', step: 0.26, dur: 1.1, lag: 0.5 }));
  // a pilastra: o corpo (sem cabeça) e, depois, uma cabeça a cada dedo
  const handApp = makeApp(P, HAND, 13, 10.5, 'passo', { t: 21, order: 'passo', step: 0.12, dur: 0.7, lag: 0.3 });
  apps.push(handApp);
  const fingerAt = handApp.rs.map((r, i) => (r.s.part === 'hand' ? handApp.at[i] : -1)).filter((x) => x >= 0);
  fingerAt.forEach((ft, k) => {
    const next = k + 1 < fingerAt.length ? fingerAt[k + 1] + 0.05 : 21 + 2.5;
    apps.push(makeApp(P, { ...HAND, n: k + 1, hand: 0, headless: false, bodyless: true }, 20 + k, ft + 0.05, 'conta', { t: next, order: 'conta', step: 0.08, dur: 0.5, lag: 0 }));
  });
  apps.push(back(21, LOOP + 3));
  return apps;
}

// ══ as superfícies: o canvas de cada uma, e os pedaços de plano onde ele se cola ══
interface Piece {
  fx0: number;
  fx1: number;
  fy0: number;
  fy1: number;
  off: number; // (o quanto este pedaço fica à frente do plano de referência: a base da pilastra)
}
interface Surf {
  canvas: HTMLCanvasElement;
  g: CanvasRenderingContext2D;
  img: ImageData;
  tex: THREE.CanvasTexture;
  mesh: THREE.Mesh;
  dirty: boolean;
}
function makeSurf(base: THREE.Vector3, u: THREE.Vector3, n: THREE.Vector3, pieces: Piece[]): Surf {
  const canvas = document.createElement('canvas');
  canvas.width = CW;
  canvas.height = CH;
  const g = canvas.getContext('2d')!;
  const img = g.createImageData(CW, CH);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const v = new THREE.Vector3();
  for (const pc of pieces) {
    const i0 = pos.length / 3;
    for (const [fx, fy] of [[pc.fx0, pc.fy0], [pc.fx1, pc.fy0], [pc.fx1, pc.fy1], [pc.fx0, pc.fy1]]) {
      v.copy(base).addScaledVector(n, pc.off + 0.012).addScaledVector(u, fx).addScaledVector(up, fy);
      pos.push(v.x, v.y, v.z);
      uv.push((fx - FX0) / (FX1 - FX0), (fy - FY0) / (FY1 - FY0));
    }
    idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  // (Lambert como os outros decalques de giz; um pouco de emissão própria: giz claro na pedra escura ainda se lê onde a chama não chega,
  // sem virar luz: nada de brilho nem de bloom)
  const mat = new THREE.MeshLambertMaterial({ map: tex, color: 0xb4bac6, emissiveMap: tex, emissive: 0x666662, transparent: true, alphaTest: 0.45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const mesh = new THREE.Mesh(geo, mat);
  return { canvas, g, img, tex, mesh, dirty: true };
}

const sm = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
function paint(sf: Surf, apps: App[], si: number, t: number) {
  const D = sf.img.data;
  D.fill(0);
  const set = (x: number, y: number, c: number[], k = 1) => {
    if (x < 0 || y < 0 || x >= CW || y >= CH) return;
    const o = (y * CW + x) * 4;
    D[o] = c[0] * k;
    D[o + 1] = c[1] * k;
    D[o + 2] = c[2] * k;
    D[o + 3] = 255;
  };
  const tone = [0, 0, 0];
  for (const a of apps) {
    if (a.surf !== si) continue;
    a.rs.forEach((r, i) => {
      const t0 = a.at[i];
      const prog = (t - t0) / r.s.dur;
      if (prog <= 0) return;
      const o0 = a.outAt ? a.outAt[i] : Infinity;
      const dis = Math.min(1, Math.max(0, (t - o0) / a.outDur));
      for (const p of r.px) {
        if (p.f > prog) continue;
        const tdis = o0 + p.d * a.outDur; // (quando este pixel some)
        if (t >= tdis) {
          // o pó: um em cada quatro pixels que somem cai uns centímetros e apaga
          const dt = t - tdis;
          if (p.dust && dt < 0.7) set(p.x + (p.d < 0.5 ? 0 : 1) * Math.round(dt * 2), p.y + Math.round(dt * 8 + dt * dt * 40), DUST, 1 - dt * 0.6);
          continue;
        }
        // o giz fresco: claro no instante do risco, envelhece em ~1,2 s para o giz velho dele
        const age = t - (t0 + p.f * r.s.dur);
        const w = sm(0.05, 1.2, age);
        const old = OLD[p.k];
        for (let c = 0; c < 3; c++) tone[c] = FRESH[c] + (old[c] - FRESH[c]) * w;
        set(p.x, p.y, tone, 1 - 0.3 * dis);
      }
      // a ponta do giz enquanto risca: um toquinho claro e um grão de pó
      if (prog < 1 && r.s.kind === 'r' && r.len > 0) {
        let want = prog * r.len;
        let tip = r.line[r.line.length - 1];
        for (let k = 1; k < r.line.length; k++) {
          const l = Math.hypot(r.line[k][0] - r.line[k - 1][0], r.line[k][1] - r.line[k - 1][1]);
          if (want <= l) {
            const u = want / (l || 1);
            tip = [r.line[k - 1][0] + (r.line[k][0] - r.line[k - 1][0]) * u, r.line[k - 1][1] + (r.line[k][1] - r.line[k - 1][1]) * u];
            break;
          }
          want -= l;
        }
        const tx = Math.round(tip[0]);
        const ty = Math.round(tip[1]);
        set(tx, ty, FRESH);
        set(tx + 1, ty, FRESH);
        set(tx, ty + 1, FRESH);
        const h = hash(Math.floor(t * 24), i * 7 + si);
        set(tx + (h < 0.5 ? -2 : 2), ty + 2 + Math.floor(h * 3), DUST);
      }
    });
  }
  sf.g.putImageData(sf.img, 0, 0);
  sf.tex.needsUpdate = true;
}


// ══ O CONTADOR QUE ANDA (aprovado pelo Pedro, 10/12: ele vive nas superfícies, mas anda também pelo CHÃO) ══
// O chão diante da parede e a parede são UMA folha dobrada na quina: no canvas, a vertical é a distância ao longo da superfície desdobrada
// (w > 0 sobe a parede; w < 0 avança pelo chão, para longe dela). O desenho dele fica sempre "de pé" na folha, com a cabeça para o lado da
// parede: com os pés a uma distância d da parede, ele está deitado no chão (pés perto de quem olha, cabeça para a parede); chegando à parede, a
// parte de cima DOBRA a quina e sobe por ela enquanto as pernas ainda estão no chão (os riscos do tronco divididos pela quina), até ficar de pé
// na parede; para descer, o mesmo ao contrário. Como a sombra de alguém andando até uma parede: o olho já sabe ler essa dobra, e o corpo nunca
// some de uma superfície para aparecer noutra.
// O ANDAR é animação de giz quadro a quadro: a cada passo ele se redesenha um pouco adiante (as pernas riscadas de novo, em giz fresco; o
// tronco e a cabeça, o mesmo desenho, mudam de lugar de uma vez) e o desenho velho se desfaz atrás dele num rastro: o corpo num piscar, as pernas
// em ~0,7 s, e os PÉS ficam como marcas de pó que se apagam em ~2 s. Na parede, o pó cai e se junta no pé dela. A cabeça conta os passos
// (1 a 5, e de novo): é o número que ele está dizendo. Quando se agita, corre: passos mais curtos no tempo, mais longos no chão, o corpo
// tombado para a frente.
const WA0 = -3.2; // a folha: de a = −3,2 a 3,2 m ao longo da parede
const WA1 = 3.2;
const WW0 = -3.1; // e de 3,1 m chão adentro a 2,4 m parede acima
const WW1 = 2.4;
const WCW = Math.round((WA1 - WA0) * PPM);
const WCH = Math.round((WW1 - WW0) * PPM);
const toPxSheet = ([a, w]: P2): P2 => [(a - WA0) * PPM, (WW1 - w) * PPM];
interface WFrame {
  t0: number;
  dur: number;
  rs: RStroke[];
  legAt: number[]; // (quando cada risco da perna começa, dentro do passo; −1 = já está lá)
}
interface Leg {
  to: [number, number]; // (a, d) aonde vai
  steps: number;
  dur: number; // segundos por passo
  run?: boolean;
  hold?: number; // (parado no fim: segundos)
}
// o caminho, fechado (o laço do GIF): o chão, para a direita; a subida em diagonal até a parede; uma pausa (a cabeça recomeça a conta e ele
// se agita); a parede, correndo para a esquerda; e a descida em diagonal, de volta ao começo
const W_START: [number, number] = [-1.6, 2.0];
const W_PATH: Leg[] = [
  { to: [0.9, 2.0], steps: 9, dur: 0.34 },
  { to: [2.2, 0], steps: 6, dur: 0.34, hold: 1.2 },
  { to: [-1.0, 0], steps: 8, dur: 0.21, run: true },
  { to: W_START, steps: 6, dur: 0.26, run: true },
];
function walkPose(k: number, dir: number, run: boolean, n: number): Pose {
  const s = k % 2 ? 1 : -1;
  const al = run ? 0.55 : 0.36;
  const leg = ([-1, 1] as const).map((sx, i) => {
    const A = (i === 0 ? s : -s) * al;
    const front = A * dir > 0;
    const B = front ? A * 0.55 : A - dir * (run ? 0.75 : 0.45); // (a perna de trás dobra o joelho e chuta o pé para trás)
    return [sx * A, sx * B] as [number, number];
  }) as [[number, number], [number, number]];
  const arm = ([-1, 1] as const).map((sx, i) => {
    const A = -(i === 0 ? s : -s) * (run ? 0.5 : 0.28); // (o braço vai ao contrário da perna do mesmo lado)
    return [sx * A + 0.32, sx * A + 0.32 + (run ? 0.9 : 0.25)] as [number, number];
  }) as [[number, number], [number, number]];
  const lean = -dir * (run ? 0.17 : 0.05);
  const tilt = (k % 3 === 0 ? 0.47 : -0.47) * (run ? 1.1 : 1);
  return { dx: 0, lean, arm, leg, head: { dx: -Math.sin(lean) * 1.0 + dir * 0.03, tilt }, n, dir };
}
function walkFrames(): { frames: WFrame[]; loop: number } {
  const frames: WFrame[] = [];
  let t = 0;
  let [a, d] = W_START;
  let k = 0;
  let count = 0;
  const push = (p: Pose, dur: number, seed: number, drawLegs: boolean) => {
    const st = figure(p, 7); // (o tronco é sempre o mesmo desenho: a mesma semente; só as pernas, os braços e a cabeça mudam)
    const map = ([x, y]: P2): P2 => toPxSheet([a + x, y - d]);
    const rs = st.map((s, i) => raster(s, s.part === 'torso' ? 700 + i : seed * 31 + i, 0.08 + hash(7, i) * 0.12, map, WCW, WCH));
    // as pernas (e os pés) riscam-se de novo a cada passo, uma depois da outra, rápido; o resto aparece já feito
    let lt = 0;
    const legAt = rs.map((r) => {
      if (!drawLegs || (r.s.part !== 'leg' && r.s.part !== 'foot')) return -1;
      const v = lt;
      lt += Math.min(0.035, dur / 9);
      return v;
    });
    frames.push({ t0: t, dur, rs, legAt });
  };
  for (const L of W_PATH) {
    const [a0, d0] = [a, d];
    const dir = L.to[0] >= a0 ? 1 : -1;
    for (let i = 1; i <= L.steps; i++) {
      a = a0 + ((L.to[0] - a0) * i) / L.steps;
      d = d0 + ((L.to[1] - d0) * i) / L.steps;
      count = (count % 5) + 1;
      push(walkPose(k, dir, !!L.run, count), L.dur, 40 + k, true);
      t += L.dur;
      k++;
    }
    if (L.hold) {
      // parado na parede: de pé, os pés juntos, a conta recomeça (o anel: zero) e ele se AGITA (o corpo torto, o braço para cima, o 5) e corre
      count = 0;
      const st: Pose = { ...STAND, n: 0, dir: undefined };
      push(st, L.hold * 0.62, 90, true);
      t += L.hold * 0.62;
      const ag: Pose = { ...COUNT, lean: 0.12, head: { dx: -0.1, tilt: 0.5 }, n: 5 };
      push(ag, L.hold * 0.38, 91, false);
      t += L.hold * 0.38;
    }
  }
  return { frames, loop: t };
}
function paintWalk(sf: Surf, frames: WFrame[], loop: number, t: number) {
  const D = sf.img.data;
  D.fill(0);
  const set = (x: number, y: number, c: number[], k = 1) => {
    if (x < 0 || y < 0 || x >= WCW || y >= WCH) return;
    const o = (y * WCW + x) * 4;
    D[o] = c[0] * k;
    D[o + 1] = c[1] * k;
    D[o + 2] = c[2] * k;
    D[o + 3] = 255;
  };
  const yCorner = Math.round(WW1 * PPM); // (a linha da quina no canvas: o pó que cai da parede para ali)
  const tone = [0, 0, 0];
  // os quadros velhos primeiro (o rastro), o do passo de agora por cima
  const live: { f: WFrame; rel: number }[] = [];
  for (const f of frames) {
    let rel = t - f.t0;
    if (rel < 0) rel += loop;
    if (rel < f.dur + 2.6) live.push({ f, rel });
  }
  live.sort((x, y) => y.rel - x.rel);
  for (const { f, rel } of live) {
    const past = rel - f.dur; // > 0: este desenho já ficou para trás
    f.rs.forEach((r, i) => {
      const part = r.s.part;
      const isLeg = part === 'leg' || part === 'foot';
      const la = f.legAt[i];
      const prog = la < 0 ? 1 : (rel - la) / 0.05; // (a perna riscada de novo: o traço corre do quadril ao pé)
      if (prog <= 0) return;
      // quanto o desenho velho dura: o corpo some num piscar (um borrão de movimento), as pernas mais devagar, os pés ficam
      const life = part === 'foot' ? 2.2 : isLeg ? 0.5 : 0.06;
      for (const p of r.px) {
        if (p.f > prog) continue;
        if (past > 0) {
          const tdis = p.d * life;
          if (past >= tdis) {
            // o pó do que se desfez: no chão fica onde estava e apaga; na parede cai e se junta na quina
            const dt = past - tdis;
            const dl = part === 'foot' ? 1.6 : isLeg ? 0.7 : 0.45;
            if (!p.dust || dt > dl) continue;
            let y = p.y;
            if (y < yCorner) y = Math.min(yCorner, p.y + Math.round(dt * 8 + dt * dt * 40));
            set(p.x + (p.d < 0.5 ? 0 : 1) * Math.round(dt * 2), y, DUST, 1 - (dt / dl) * 0.7);
            continue;
          }
        }
        const age = la < 0 ? 9 : rel - (la + p.f * 0.05);
        const w = sm(0.05, 0.9, age);
        const old = OLD[p.k];
        for (let c = 0; c < 3; c++) tone[c] = FRESH[c] + (old[c] - FRESH[c]) * w;
        set(p.x, p.y, tone, past > 0 ? 0.7 : 1);
      }
    });
  }
  sf.g.putImageData(sf.img, 0, 0);
  sf.tex.needsUpdate = true;
}

// ══ SOLTO NO AR (o bônus, só para comparar: a versão de um momento forte do cap. 6) ══
// O mesmo desenho, de pé no meio da sala, mas sem superfície que o segure: os riscos viram PÓ de giz (um ponto por grão), que treme e mal
// guarda a forma; uns grãos se soltam e caem devagar, e voltam para o lugar (um laço). `__contadorSolto = true` mostra (e esconde o que anda).
function makeSolto(at: THREE.Vector3, u: THREE.Vector3): { obj: THREE.Points; tick: (t: number) => void } {
  const st = figure({ ...STAND, n: 3 }, 5);
  const base: number[] = [];
  const rnd: number[] = [];
  st.forEach((s, i) => {
    const r = raster(s, 300 + i, 0.25);
    for (const p of r.px) {
      if (hash(p.x * 3 + i, p.y * 7) < (s.part === 'head' ? 0.15 : 0.4)) continue; // (só uns grãos de cada risco: o pó mal segura a forma)
      const fx = FX0 + (p.x + 0.5) / PPM;
      const fy = FY1 - (p.y + 0.5) / PPM;
      base.push(fx, fy, (hash(p.x, p.y * 3 + 11) - 0.5) * 0.04);
      rnd.push(hash(p.x * 13 + 1, p.y + i), p.k);
    }
  });
  const n = base.length / 3;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({ size: 1, sizeAttenuation: false, vertexColors: true, fog: true });
  const obj = new THREE.Points(geo, mat);
  obj.frustumCulled = false;
  const nrm = new THREE.Vector3().crossVectors(u, new THREE.Vector3(0, 1, 0));
  const tick = (t: number) => {
    for (let i = 0; i < n; i++) {
      const [fx, fy, fz] = [base[i * 3], base[i * 3 + 1], base[i * 3 + 2]];
      const h = rnd[i * 2];
      // o tremor: um pixel, de vez em quando; um em cada seis grãos se solta, cai uns palmos girando no ar e volta
      const q = Math.floor(t * 12 + h * 50);
      let jx = (hash(i, q) - 0.5) * 0.018;
      let jy = (hash(i + 7, q) - 0.5) * 0.018;
      let jz = 0;
      let k = 0.55 + rnd[i * 2 + 1] * 0.15;
      if (h < 0.17) {
        const ph = (t / 3.2 + h * 6) % 1;
        jy -= ph * ph * 0.9;
        jx += Math.sin(ph * 6 + h * 40) * 0.08 * ph;
        jz += Math.cos(ph * 5 + h * 30) * 0.08 * ph;
        k *= 1 - ph * 0.8;
      }
      const x = at.x + u.x * (fx + jx) + nrm.x * (fz + jz);
      const y = at.y + fy + jy;
      const z = at.z + u.z * (fx + jx) + nrm.z * (fz + jz);
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      const c = OLD[2];
      col[i * 3] = (c[0] / 255) * k * 0.95;
      col[i * 3 + 1] = (c[1] / 255) * k * 0.95;
      col[i * 3 + 2] = (c[2] / 255) * k * 0.95;
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
  };
  return { obj, tick };
}

// a folha dobrada: um canvas, dois pedaços de plano (o chão diante da parede e a parede), costurados na quina
function makeSheet(xl: number, zc: number): Surf {
  const canvas = document.createElement('canvas');
  canvas.width = WCW;
  canvas.height = WCH;
  const g = canvas.getContext('2d')!;
  const img = g.createImageData(WCW, WCH);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const at = (a: number, w: number) => (w <= 0 ? [xl - w, 0.012, zc - a] : [xl + 0.012, w, zc - a]);
  for (const [w0, w1] of [[WW0, 0], [0, WW1]]) {
    const i0 = pos.length / 3;
    for (const [a, w] of [[WA0, w0], [WA1, w0], [WA1, w1], [WA0, w1]]) {
      pos.push(...at(a, w));
      uv.push((a - WA0) / (WA1 - WA0), (w - WW0) / (WW1 - WW0));
    }
    idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = new THREE.MeshLambertMaterial({ map: tex, color: 0xb4bac6, emissiveMap: tex, emissive: 0x666662, transparent: true, alphaTest: 0.45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  return { canvas, g, img, tex, mesh: new THREE.Mesh(geo, mat), dirty: true };
}

export function buildContador(ctx: Ctx): Room {
  const room = buildCap3Estilo(ctx);
  // (o quadro anterior, parado na parede e passando para a pilastra: `?vitrine=contador&contador=parede`)
  const parede = typeof location !== 'undefined' && new URLSearchParams(location.search).get('contador') === 'parede';
  room.name = 'Quadro de teste · O Contador'; // i18n-ok (o nome é chave, como nos outros quadros)
  return parede ? buildParede(room) : buildAnda(room);
}

// o Contador que anda: o trecho livre da cantaria entre a última pilastra (z = −22) e a porta do fundo, e o chão diante dele
function buildAnda(room: Room): Room {
  const XL = -3.4;
  const ZC = -25.6;
  const sheet = makeSheet(XL, ZC);
  room.group.add(sheet.mesh);
  const { frames, loop } = walkFrames();
  const solto = makeSolto(new THREE.Vector3(-1.5, 0, ZC + 0.3), new THREE.Vector3(0, 0, -1));
  solto.obj.visible = false;
  room.group.add(solto.obj);
  let lastT = -1;
  const base = room.update.bind(room);
  room.update = (dt, t) => {
    base(dt, t);
    const G = globalThis as Record<string, unknown>;
    const C = G.__contador as { t?: number } | undefined;
    const st = C?.t != null ? C.t : t % loop;
    const so = !!G.__contadorSolto;
    solto.obj.visible = so;
    sheet.mesh.visible = !so;
    if (so) solto.tick(C?.t != null ? C.t : t);
    if (st === lastT) return;
    lastT = st;
    paintWalk(sheet, frames, loop, st);
  };
  if (import.meta.env.DEV) {
    const G = globalThis as Record<string, unknown>;
    G.__contadorCanvas = [sheet.canvas];
    G.__contadorLoop = loop;
    G.__estilo = () => ({
      // (de pé, à altura do olho, de frente para a parede, olhando um pouco para baixo: o chão diante dela e a parede no mesmo quadro)
      anda: { p: [0.55, 1.62, ZC], t: [XL, 0.45, ZC], fov: 58 },
      solto: { p: [0.7, 1.62, ZC + 0.5], t: [-1.5, 1.15, ZC + 0.3], fov: 56 },
    });
  }
  return room;
}

function buildParede(room: Room): Room {
  // as duas superfícies, no fundo da galeria (cap3estilo.ts: a parede de cantaria em x = −3,4; a última pilastra em z = −22, face em x = −3,04,
  // 0,7 de largura; a base dela, de 0,45 m, fica 0,14 à frente). Olhando a parede (para −x), a direita da imagem é −z
  const XL = -3.4;
  const U = new THREE.Vector3(0, 0, -1);
  const N = new THREE.Vector3(1, 0, 0);
  const WALL_Z = -23.75;
  const PIL_Z = -22;
  const surfs = [
    makeSurf(new THREE.Vector3(XL, 0, WALL_Z), U, N, [{ fx0: FX0, fx1: FX1, fy0: FY0, fy1: FY1, off: 0 }]),
    makeSurf(new THREE.Vector3(XL + 0.36, 0, PIL_Z), U, N, [
      { fx0: -0.335, fx1: 0.335, fy0: 0.45, fy1: FY1, off: 0 }, // a face da pilastra
      { fx0: -0.43, fx1: 0.43, fy0: FY0, fy1: 0.45, off: 0.14 }, // a frente da base (as pernas passam por cima do degrau)
    ]),
  ];
  for (const s of surfs) room.group.add(s.mesh);
  const apps = script();
  // (repinta só o que muda: uma superfície está quieta quando nenhum risco dela está nascendo, envelhecendo, se desfazendo ou soltando pó)
  const busy = (si: number, t: number) =>
    apps.some((a) => a.surf === si && a.rs.some((r, i) => (t > a.at[i] - 0.05 && t < a.at[i] + r.s.dur + 1.3) || (a.outAt && t > a.outAt[i] - 0.05 && t < a.outAt[i] + a.outDur + 0.8)));
  let lastT = -1;
  const base = room.update.bind(room);
  room.update = (dt, t) => {
    base(dt, t);
    const C = (globalThis as Record<string, unknown>).__contador as { t?: number } | undefined;
    const st = C?.t != null ? C.t : t % LOOP;
    if (st === lastT) return;
    const jump = lastT < 0 || Math.abs(st - lastT) > 0.5;
    lastT = st;
    surfs.forEach((s, i) => {
      if (jump || s.dirty || busy(i, st)) paint(s, apps, i, st);
      s.dirty = false;
    });
  };
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__contadorCanvas = surfs.map((s) => s.canvas);
  if (import.meta.env.DEV) {
    (globalThis as Record<string, unknown>).__estilo = () => ({
      // (de frente, na altura do olho: os pontos da cabeça na linha do olhar)
      parado: { p: [-0.55, 1.6, WALL_Z - 0.05], t: [XL, 1.42, WALL_Z - 0.05], fov: 58 },
      conta: { p: [-1.25, 1.6, WALL_Z - 0.35], t: [XL, 1.3, WALL_Z - 0.02], fov: 50 },
      // (de três quartos, de longe: a parede, a pilastra com o arco, o banco, o eco embaixo do poço: a escala)
      passa: { p: [-0.1, 1.62, -24.0], t: [-3.0, 1.5, -22.8], fov: 56 },
    });
  }
  return room;
}
