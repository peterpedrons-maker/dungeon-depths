// O CONTADOR: quadro de teste (?vitrine=contador; docs/cap3/arte.md). Hoje o quadro mostra o Contador que ANDA pelo chão e pela parede
// (`buildAnda`, mais abaixo; aprovado pelo Pedro em 10/12, e com a passada de DETALHE do mesmo dia); o quadro anterior, descrito aqui em cima,
// segue em `?vitrine=contador&contador=parede`. FORA do jogo: sem puzzle, nada salvo, nenhum furo contado. O cenário é
// o quadro do capítulo 3 (cap3estilo.ts, a galeria das testemunhas), sem mudar nada nele: o Contador mora no fundo da galeria, no trecho livre
// da parede de cantaria entre a última pilastra e a porta, no frio do poço.
// A FORMA (DIRECAO_DE_ARTE.md §10.1): um desenho de GIZ VELHO (cinza-amarelado, meio apagado: o mesmo giz da contagem do banco), um pouco menor
// que uma pessoa. O tronco são três grupos de cinco empilhados (quatro riscos e o que corta); braços e pernas, riscos soltos (não se tocam no
// cotovelo nem no joelho). Onde seria a cabeça, os PONTOS DE DADO do número que ele está dizendo, no desenho dos números da língua (n1 a n5; o
// zero é o anel), à altura do olho do jogador, sempre INCLINADOS (a cabeça de lado, um dado pousado numa quina): inclinado, nenhum par de
// pontos fica lado a lado, e nada lê como olhos. Sem boca, sem contorno de cabeça, sem capuz. SEMPRE INCOMPLETO: o grupo de baixo não tem o
// risco que corta (o quinto que falta).
// O DETALHE (a passada de 10/12): o giz é de verdade (o risco aperta no começo e falha no fim, tem grão, uns são repassados, um ou outro levou um
// borrão de dedo, o pó fica nas pontas; os pontos da cabeça são BATIDAS de giz); o corpo tem ombros e quadris de risco curto, mãos e pés de
// risquinhos, e os grupos do tronco não são iguais (um risco torto, um mais curto); o giz acompanha a PEDRA (falha nas juntas e nos poros, é
// mais vivo nas lajes lisas: o mesmo mapa de relevo das texturas da sala).
// O MOVIMENTO: parado, é um desenho na pedra. Quando conta, SE REFAZ: o desenho novo se risca traço a traço (0,15 s por risco, o ritmo de quem
// conta; o tronco literalmente conta de um em um), cada risco novo sai claro (giz fresco) e envelhece em ~1 s para o giz dele; o desenho velho
// some por DISSOLUÇÃO PONTILHADA na mesma ordem, soltando um pó que cai; a cabeça muda de número por último. Para ANDAR, ele se desenha na
// superfície seguinte (aqui: da parede para a face da pilastra, as pernas passando por cima do degrau da base), começando pelas pernas, enquanto
// o da parede se desfaz das pernas para cima. Na pilastra, ergue a mão de CINCO RISCOS e conta nos dedos (cap. 6): um dedo por vez, e a cabeça
// acompanha (1, 2, 3, 4, 5).
// Feito num canvas pequeno por superfície (80 px por metro, nearest), repintado só enquanto algo muda; um desenho por superfície.
// Para as capturas (só em desenvolvimento): `__contador = { t: segundos do roteiro }` congela o instante; `__estilo()` dá as câmeras;
// `__contadorPerto` é o instante do close parado; `__contadorSheet()` devolve a folha do desenho num canvas, para ver o giz de perto.
import * as THREE from 'three';
import { buildCap3Estilo } from './cap3estilo';
import { hash } from '../chalkdraw';
import { flagstones, masonry, ST, type Tex2 } from '../arch';
import type { Ctx, Room } from '../types';

// ══ o quadro do desenho (metros, no plano da superfície; origem no meio dos pés, y para cima) ══
const FX0 = -0.72;
const FX1 = 0.72;
const FY0 = -0.05;
const FY1 = 2.3; // (a mão erguida, na pilastra, chega a 2,1 m)
// pixels por metro: o traço tem ~3 px (4 cm: a 3 m, dois pixels do jogo; a 5 m ainda lê) e, dentro dele, cabe o que faz o giz ser giz (a pressão,
// o grão, a falha). Com 50, o traço era um fio de 2 px liso; mais fino que 4 cm, some
const PPM = 80;
const CW0 = Math.round((FX1 - FX0) * PPM);
const CH0 = Math.round((FY1 - FY0) * PPM);
const CW = CW0;
const CH = CH0;
const HEAD_Y = 1.62; // o meio dos pontos da cabeça: a altura do olho do jogador (é com ele que o Contador fala)
const PIP_SP = 0.135; // o passo da grade 3 × 3 dos pontos
const PIP_R = 0.046;
// o giz velho (o da contagem do banco no quadro do cap. 3: #a8a490 e #cfcab2) e o fresco, que só dura o instante de riscar
// (puxados para o cinza: na luz da tocha, o giz mais amarelo caía no DOURADO da paleta, a cor da escrita acesa, que não é dele). O primeiro tom
// é o giz quase sumido (a borda do risco, a falha, o giz que pegou na junta)
const OLD = [
  [0x6e, 0x6d, 0x66],
  [0x8a, 0x89, 0x7f],
  [0xa4, 0xa2, 0x95],
  [0xb8, 0xb5, 0xa6],
  [0xc8, 0xc5, 0xb5],
];
const FRESH = [0xd8, 0xd8, 0xcc]; // (frio e não muito claro: o giz branco na luz da tocha virava laranja, e laranja aceso é do fogo)
const DUST = [0x8e, 0x8a, 0x78];
const DUST_DIM = [0x70, 0x6d, 0x60];
const DAMP = [0x14, 0x15, 0x1a]; // (a pedra escurecida onde ele passou: pontilhada, um pixel em quatro, nunca uma mancha chapada)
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
  small?: boolean; // (os risquinhos das mãos e dos pés: giz de ponta, mais fino)
}
interface Pose {
  dx: number; // o desenho todo desliza um pouco (cada vez que se refaz, ele não fica no mesmo lugar)
  by?: number; // e sobe ou desce (o andar: o corpo baixa no apoio e sobe na passagem)
  lean: number;
  arm: [[number, number], [number, number]]; // [esq., dir.]: [braço, antebraço], ângulo a partir de "caído", + para fora
  leg: [[number, number], [number, number]]; // [coxa, canela]
  head: { dx: number; tilt: number; dy?: number };
  n: number; // o número da cabeça (0 = o anel)
  hand?: number; // quantos dedos riscados na mão direita (a mão erguida), 0..5
  headless?: boolean;
  mao?: number; // (a 5ª história) a mão direita PEQUENA, de cinco risquinhos: 1 = aberta, 0 = fechada. Cabe em 3/4 do anel da cabeça
  bodyless?: boolean; // (só a cabeça: as trocas de número enquanto conta nos dedos)
  dir?: number; // (andando: os dois pés apontam para onde ele vai, +1 direita, −1 esquerda; parado, cada pé aponta para fora)
}

// as posições dos pontos dos números (lexicon.json: n1 [4], n2 [0,8], n3 [0,4,8], n4 [0,2,6,8], n5 [0,2,4,6,8])
const CELLS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8] };

// o tronco gira em torno do meio da bacia (o `lean`)
const HIP: P2 = [0, 0.6];
const leanAt = (lean: number, x: number, y: number): P2 => {
  const c = Math.cos(lean);
  const sn = Math.sin(lean);
  const dy = y - HIP[1];
  return [HIP[0] + x * c - dy * sn, HIP[1] + x * sn + dy * c];
};
const THIGH = 0.31;
const SHIN = 0.3;
const HIP_X = 0.075;
const HIP_Y = 0.59;

// monta um desenho (os riscos na ordem "natural"; a ordem de riscar sai de `order`)
function figure(p: Pose, seed: number): Stroke[] {
  let s = seed * 9301 + 49297;
  const r = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  const j = (v: number, a = 0.008) => v + (r() - 0.5) * 2 * a;
  const out: Stroke[] = [];
  const by = p.by ?? 0;
  const add = (pts: P2[], part: Part, kind: Stroke['kind'] = 'r', dur = DRAW_S, after = 0, small = false) =>
    out.push({ pts: pts.map(([x, y]) => [x + p.dx, y + by] as P2), kind, part, dur, after, small });
  const tr = (x: number, y: number) => leanAt(p.lean, x, y);
  const groups = [
    { y0: 1.08, y1: 1.35, w: 0.32 },
    { y0: 0.85, y1: 1.04, w: 0.27 },
    { y0: 0.61, y1: 0.79, w: 0.23, noCross: true }, // (o que falta: o quinto do último grupo)
  ];
  if (!p.bodyless) {
    for (const g of groups) {
      // (os grupos não são iguais: em cada um, um risco saiu torto e outro mais curto, como em toda contagem feita à mão)
      const crooked = Math.floor(r() * 4);
      const short = (crooked + 1 + Math.floor(r() * 3)) % 4;
      const shortTop = r() < 0.5;
      for (let k = 0; k < 4; k++) {
        // (os riscos tombam um pouco para a direita, como a contagem feita à mão: em pé e paralelos, liam como costelas)
        const x = -g.w / 2 + (g.w / 3) * k;
        const lean = 0.035 + (r() - 0.5) * 0.03;
        let top = j(g.y1 + 0.005, 0.012);
        let bot = j(g.y0, 0.012);
        if (k === short) {
          if (shortTop) top -= 0.03 + r() * 0.02;
          else bot += 0.025 + r() * 0.015;
        }
        const A = tr(x + lean, top);
        const B = tr(x - lean * 0.3, bot);
        if (k === crooked) add([A, tr(x + lean * 0.35 + (r() < 0.5 ? -1 : 1) * (0.008 + r() * 0.005), (top + bot) / 2 + (r() - 0.5) * 0.05), B], 'torso');
        else add([A, B], 'torso');
      }
      if (!g.noCross) add([tr(j(-g.w / 2 - 0.06), j(g.y0 + (g.y1 - g.y0) * 0.12)), tr(j(g.w / 2 + 0.06), j(g.y1 - (g.y1 - g.y0) * 0.12))], 'torso');
    }
    // os OMBROS e os QUADRIS: um risco curto de cada lado (de fora dos grupos, sem encostar nos braços nem nas pernas)
    for (const sx of [-1, 1]) add([tr(j(sx * 0.11), j(1.4)), tr(j(sx * 0.2), j(1.365))], 'torso');
    for (const sx of [-1, 1]) add([tr(j(sx * 0.112), j(0.625)), tr(j(sx * 0.152), j(0.578))], 'torso');
    // os braços: do canto de cima do peito; o antebraço começa um pouco longe do fim do braço (riscos soltos)
    const wrists: P2[] = [];
    const sobram: [P2, P2][] = []; // (os dois dedos a mais da mão pequena vão para o fim da lista: os outros riscos ficam na ordem dos gestos de sempre)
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
      // a MÃO, insinuada: três risquinhos em leque na ponta do antebraço (a de cinco riscos só aparece quando ele conta nos dedos)
      if (p.mao !== undefined && i === 1) {
        const ang0 = Math.atan2(sx * Math.sin(b), Math.cos(b));
        ([[0.02, 0.057], [-0.6, 0.054], [0.6, 0.05], [-1.18, 0.038], [1.15, 0.036]] as const).forEach(([da, l], k) => {
          const an = ang0 + da * (0.7 + 0.3 * p.mao!);
          const g0 = 0.028 - 0.012 * (1 - p.mao!);
          const g1 = g0 + l * (0.42 + 0.58 * p.mao!);
          const r2: [P2, P2] = [[wr[0] + Math.sin(an) * g0, wr[1] - Math.cos(an) * g0], [wr[0] + Math.sin(an) * g1, wr[1] - Math.cos(an) * g1]];
          if (k < 3) add([r2[0], [j(r2[1][0], 0.001), j(r2[1][1], 0.001)]], 'arm', 'r', DRAW_S * 0.4, 0, true);
          else sobram.push(r2);
        });
      } else if (!(p.hand && i === 1)) {
        const ang0 = Math.atan2(sx * Math.sin(b), Math.cos(b)); // (o ângulo do antebraço, a partir de "para baixo")
        for (const [da, l] of [[-0.55, 0.048], [0.02, 0.058], [0.6, 0.04]] as const) {
          const an = ang0 + da;
          const g0 = 0.02;
          add([[wr[0] + Math.sin(an) * g0, wr[1] - Math.cos(an) * g0], [j(wr[0] + Math.sin(an) * (g0 + l), 0.004), j(wr[1] - Math.cos(an) * (g0 + l), 0.004)]], 'arm', 'r', DRAW_S * 0.4, 0, true);
        }
      }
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
        const by2 = wy + Math.cos(ang) * 0.05;
        add([[j(bx, 0.004), j(by2, 0.004)], [j(bx + Math.sin(ang) * len, 0.004), j(by2 + Math.cos(ang) * len, 0.004)]], 'hand', 'r', FINGER_S, 0.3);
      }
    }
    // as pernas: do canto de baixo da bacia; a canela começa um pouco longe do joelho; o pé, um risco para a frente e dois dedos
    ([-1, 1] as const).forEach((sx, i) => {
      const [a, b] = p.leg[i];
      const hp = tr(sx * HIP_X, HIP_Y);
      const kn: P2 = [hp[0] + sx * Math.sin(a) * THIGH, hp[1] - Math.cos(a) * THIGH];
      add([[j(hp[0]), j(hp[1])], [j(kn[0]), j(kn[1])]], 'leg');
      const k2: P2 = [kn[0] + sx * Math.sin(b) * 0.025, kn[1] - Math.cos(b) * 0.025];
      const an: P2 = [kn[0] + sx * Math.sin(b) * SHIN, kn[1] - Math.cos(b) * SHIN];
      add([[j(k2[0]), j(k2[1])], [j(an[0]), j(an[1])]], 'leg');
      const fx = p.dir ?? sx;
      const f1: P2 = [j(an[0] + fx * 0.085), j(an[1] - 0.012)];
      add([[j(an[0] + fx * 0.012), j(an[1] + 0.004)], f1], 'foot');
      add([[f1[0] + fx * 0.016, f1[1] + 0.012], [f1[0] + fx * 0.05, f1[1] + 0.026]], 'foot', 'r', DRAW_S * 0.4, 0, true);
      add([[f1[0] + fx * 0.02, f1[1] - 0.003], [f1[0] + fx * 0.056, f1[1] - 0.004]], 'foot', 'r', DRAW_S * 0.4, 0, true);
    });
    for (const r2 of sobram) add(r2, 'arm', 'r', DRAW_S * 0.4, 0, true);
  }
  // a cabeça: o 4 e o 5 como a face de um dado um pouco de lado (a grade a 3/4 da largura) e inclinada ~27°: assim NENHUM par de pontos fica
  // a menos de 26° da horizontal (num quadrado, qualquer giro deixa um par a 22° ou menos, e em pé o par de cima lia como olhos; estreitando
  // mais, até 30°, o 5 deixava de ler como o 5 do dado)
  if (!p.headless) {
    // (o 1, o 2 e o 3 ficam como na língua, quase sem giro: a diagonal já não lê como olhos, e estreitada ela virava uma fileira em pé, que
    // não é o 3 dos Contáveis)
    const cx = p.head.dx;
    const cy = HEAD_Y + (p.head.dy ?? 0);
    const side = p.n >= 4;
    const tilt = side ? p.head.tilt : p.head.tilt * 0.15;
    const c = Math.cos(-tilt);
    const sn = Math.sin(-tilt);
    if (p.n === 0) add([[cx, cy]], 'head', 'ring', PIP_S * 3);
    else
      for (const i of CELLS[p.n]) {
        const gx = ((i % 3) - 1) * PIP_SP * (side ? 0.75 : 0.8);
        const gy = (1 - Math.floor(i / 3)) * PIP_SP;
        add([[j(cx + gx * c - gy * sn, 0.004), j(cy + gx * sn + gy * c, 0.004)]], 'head', 'pip', PIP_S);
      }
  }
  return out;
}

// ══ os pixels de cada risco (no canvas da superfície), com a fração do traço em que cada um nasce ══
interface Pix {
  x: number;
  y: number;
  f: number; // 0..1: quando nasce ao longo do risco
  k: number; // o tom do giz velho (0..4)
  d: number; // 0..1: quando some na dissolução
  dust: boolean;
  wear: number; // 0..1: o giz velho perde primeiro os de `wear` baixo (o velho é mais falhado que o fresco)
  c: 0 | 1 | 2; // 0 o giz; 1 o borrão de dedo (giz espalhado, apagado, nunca fresco); 2 o pó na ponta do risco
}
interface RStroke {
  s: Stroke;
  px: Pix[];
  line: P2[]; // (em px, para a ponta do giz)
  len: number;
}
const toPxFig = ([x, y]: P2): P2 => [(x - FX0) * PPM, (FY1 - y) * PPM];
const rngOf = (seed: number) => {
  let s = (Math.abs(Math.floor(seed * 7919)) % 2147483646) + 1;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
};
// (`toPx` e o tamanho do canvas mudam no CHÃO-E-PAREDE do Contador que anda: lá o desenho mora numa folha dobrada na quina; `tooth` é o
// relevo da pedra debaixo de cada pixel da folha: 0 a junta, 1 a face lisa)
function raster(s: Stroke, seed: number, fade: number, toPx: (p: P2) => P2 = toPxFig, CW = CW0, CH = CH0, tooth?: Float32Array): RStroke {
  const m = new Map<number, { x: number; y: number; f: number; e: number; c: 0 | 1 | 2 }>();
  const put = (x: number, y: number, f: number, e: number, c: 0 | 1 | 2 = 0) => {
    if (x < 0 || y < 0 || x >= CW || y >= CH) return;
    const key = y * CW + x;
    const o = m.get(key);
    if (!o) m.set(key, { x, y, f, e, c });
    else {
      if (f < o.f) o.f = f;
      if (e < o.e) o.e = e;
      if (c < o.c) o.c = c;
    }
  };
  const rr = rngOf(seed + 0.5);
  const line = s.pts.map(toPx);
  let len = 0;
  if (s.kind === 'pip' || s.kind === 'ring') {
    const [cx, cy] = line[0];
    const R = (s.kind === 'ring' ? 0.06 : PIP_R) * PPM;
    if (s.kind === 'pip') {
      // a BATIDA de giz: o giz bate de ponta e esmaga (um miolo mais claro), a borda é irregular, uns grãos espirram em volta (mais para o lado
      // de onde a mão veio) e fica um rabinho do arrasto. O miolo é cheio: é o número que ele diz, tem de ler
      const ph = [rr() * 6.3, rr() * 6.3, rr() * 6.3];
      const drag = rr() * Math.PI * 2;
      const edgeR = (ang: number) => R * (0.86 + 0.07 * Math.sin(ang * 2 + ph[0]) + 0.05 * Math.sin(ang * 3 + ph[1]));
      for (let y = Math.floor(cy - R * 1.9); y <= Math.ceil(cy + R * 1.9); y++)
        for (let x = Math.floor(cx - R * 1.9); x <= Math.ceil(cx + R * 1.9); x++) {
          const dx = x + 0.5 - cx;
          const dy = y + 0.5 - cy;
          const d = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          const er = edgeR(ang);
          const ff = ((ang + Math.PI) / (2 * Math.PI)) * 0.5 + Math.min(1, d / R) * 0.5;
          if (d <= er) put(x, y, ff, d / er);
          else if (d < er * 1.75) {
            const near = 1 - (d - er) / (er * 0.75);
            const side = 0.5 + 0.5 * Math.cos(ang - drag);
            if (hash(x * 7 + seed, y * 11 + 3) < near * near * (0.03 + 0.3 * side)) put(x, y, Math.min(1, ff + 0.1), 1, 2);
          }
        }
      // o rabinho do arrasto
      const tl = 1 + rr() * 1.5;
      for (let k = 0; k < tl; k += 0.5) {
        const d = R * 0.9 + k;
        if (rr() < 0.75) put(Math.round(cx + Math.cos(drag) * d - 0.5), Math.round(cy + Math.sin(drag) * d - 0.5), 1, 0.9);
      }
    } else
      for (let y = Math.floor(cy - R - 2); y <= Math.ceil(cy + R + 2); y++)
        for (let x = Math.floor(cx - R - 2); x <= Math.ceil(cx + R + 2); x++) {
          const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
          const ang = (Math.atan2(y + 0.5 - cy, x + 0.5 - cx) + Math.PI) / (2 * Math.PI);
          // (o anel aperta onde começa e afina onde fecha, sem fechar direito)
          const wR = 1.2 + 0.6 * (1 - ang);
          if (Math.abs(d - R) < wR && ang < 0.985) put(x, y, ang, Math.abs(d - R) / wR);
        }
  } else {
    for (let k = 1; k < line.length; k++) len += Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]);
    // A PRESSÃO: o giz aperta onde começa (um nó um pouco mais largo), alivia ao longo do risco e afina no fim; e a largura respira um pouco
    const base = s.small ? 1.8 : len < 8 ? 2.4 : 3.3;
    const ph1 = rr() * 6.3;
    const ph2 = rr() * 6.3;
    const width = (f: number, dpx: number) => {
      let w = base * (1 + 0.38 * Math.max(0, 1 - f / 0.1) - 0.22 * f);
      if (f > 0.8) w *= 1 - ((f - 0.8) / 0.2) * 0.5;
      return Math.max(1, w * (1 + 0.1 * Math.sin(dpx * 0.33 + ph1) + 0.07 * Math.sin(dpx * 0.71 + ph2)));
    };
    const stamp = (cx: number, cy: number, w: number, f: number, c: 0 | 1 = 0, eMin = 0) => {
      const r = w / 2 + 0.15;
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
          const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
          if (d <= r) put(x, y, f, Math.max(eMin, d / r), c);
        }
    };
    let acc = 0;
    for (let k = 1; k < line.length; k++) {
      const [x0, y0] = line[k - 1];
      const [x1, y1] = line[k];
      const l = Math.hypot(x1 - x0, y1 - y0);
      for (let d = 0; d <= l; d += 0.35) {
        const u = d / (l || 1);
        const f = (acc + d) / (len || 1);
        stamp(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, width(f, acc + d), f);
      }
      acc += l;
    }
    const [ax, ay] = line[0];
    const [ex, ey] = line[line.length - 1];
    const ux = (ex - ax) / (Math.hypot(ex - ax, ey - ay) || 1);
    const uy = (ey - ay) / (Math.hypot(ex - ax, ey - ay) || 1);
    // O REPASSE: uns riscos levaram uma segunda passada, colada e um pouco torta, que não chega ao fim (quem conta repassa o risco que falhou)
    if (!s.small && len > 10 && rr() < 0.22) {
      const side = rr() < 0.5 ? -1 : 1;
      const off = 1.2 + rr() * 0.4;
      const rot = (rr() - 0.5) * 0.08;
      const f0 = 0.05 + rr() * 0.15;
      const f1 = 0.55 + rr() * 0.3;
      for (let d = f0 * len; d <= f1 * len; d += 0.4) {
        const f = d / len;
        const along = d - len / 2;
        const cx = ax + ux * d - uy * (side * off + along * rot);
        const cy = ay + uy * d + ux * (side * off + along * rot);
        if (hash(Math.floor(d) + seed * 3, 17) < 0.85) stamp(cx, cy, 1.2, f, 0, 0.75);
      }
    }
    // O BORRÃO DE DEDO: num ou noutro risco do tronco, o giz foi arrastado para um lado (apagado, espalhado, sem brilho)
    if (s.part === 'torso' && len > 10 && rr() < 0.16) {
      const f0 = 0.3 + rr() * 0.4;
      const sd = rr() < 0.5 ? -1 : 1;
      const dl = 5 + rr() * 5;
      const cx0 = ax + ux * f0 * len;
      const cy0 = ay + uy * f0 * len;
      const vx = -uy * sd * 0.9 + ux * 0.4;
      const vy = ux * sd * 0.9 + uy * 0.4;
      for (let k = 0; k < dl; k += 0.5) {
        const sp = 1.2 + k * 0.25;
        for (let q = -sp; q <= sp; q += 1) {
          const x = Math.round(cx0 + vx * k + ux * q);
          const y = Math.round(cy0 + vy * k + uy * q);
          if (hash(x * 13 + seed, y * 7 + 1) < 0.55 * (1 - k / dl)) put(x, y, f0, 1, 1);
        }
      }
    }
    // O PÓ NA PONTA: o giz larga uns grãos onde o risco termina (e onde a mão o levanta), caindo um pouco para baixo
    const ng = s.small ? 1 : 3 + Math.floor(rr() * 4);
    for (let k = 0; k < ng; k++) {
      const gx = Math.round(ex + (rr() - 0.5) * 5);
      const gy = Math.round(ey + rr() * 4 - 0.5);
      put(gx, gy, 1, 1, 2);
    }
  }
  // o giz falha no grão da pedra e está meio apagado (esfregões tortos, como em chalkdraw.ts); nos pontos da cabeça, menos (é o que ele diz).
  // A borda do traço é mais áspera que o miolo; o fim do risco FALHA (a mão alivia: o giz salta, deixa buracos); e a pedra manda: na junta e no
  // poro o giz não pega, na face lisa ele fica cheio e claro
  const px: Pix[] = [];
  const isR = s.kind === 'r';
  const keepBase = isR ? 0.03 + fade * 0.6 : 0.02 + fade * 0.15;
  const skipPh = hash(seed, 91) * 6.3;
  for (const o of m.values()) {
    const h = hash(o.x * 7 + seed * 31, o.y * 13 + 5);
    const streak = 0.55 + 0.45 * Math.sin(o.x * 0.13 + o.y * 0.5 + seed) * Math.sin(o.y * 0.21 - o.x * 0.05);
    let drop = keepBase * (0.6 + 0.6 * streak) + (isR ? o.e * o.e * 0.22 : o.e > 0.8 ? 0.08 : 0);
    if (isR && o.f > 0.72 && o.c === 0) {
      const g = (o.f - 0.72) / 0.28;
      drop += g * 0.4;
      if (Math.sin(o.f * len * 0.85 + skipPh) > 0.95 - g * 1.1) drop += 0.6; // (as falhas em degrau, não em ruído)
    }
    const tv = tooth ? tooth[o.y * CW + o.x] : 0.85;
    // (na cabeça, a pedra pesa pouco: o número tem de ler inteiro; com a junta partindo o anel em dois arcos, o zero virava um rosto)
    const head = !isR;
    if (o.c !== 2) {
      if (tv < 0.25) drop += head ? 0.12 : 0.8;
      else if (tv < 0.5) drop += head ? 0.05 : 0.28;
      else if (tv < 0.72) drop += head ? 0 : 0.08;
    }
    if (h < drop) continue;
    const h2 = hash(o.x * 5 + 1, o.y * 9 + seed * 7);
    // (o tom: o miolo do traço claro, a borda apagada; pouca variação solta, senão o risco vira chuvisco e o grupo de cinco deixa de ler)
    let k = o.e < 0.5 ? 3 : o.e < 0.8 ? 2 : 1;
    if (h2 < 0.15) k--;
    else if (h2 > 0.9) k++;
    if (tv < 0.5 && !head) k--;
    else if (tv > 0.9 && o.e < 0.6) k++;
    if (isR && o.f > 0.85) k--;
    if (s.kind === 'pip' && o.e < 0.35) k = 4; // (o miolo esmagado da batida)
    if (o.c === 1) k = Math.min(k, 1);
    k = Math.max(0, Math.min(4, k));
    px.push({
      x: o.x,
      y: o.y,
      f: o.f,
      k,
      d: hash(o.x * 3 + seed, o.y * 11 + 17),
      dust: o.c === 2 || hash(o.x + seed * 13, o.y * 5 + 3) < 0.28,
      wear: o.c === 0 ? hash(o.x * 17 + 3, o.y * 3 + seed) * (0.6 + 0.4 * tv) + (o.e < 0.4 ? 0.3 : 0) : 1,
      c: o.c,
    });
  }
  return { s, px, line, len };
}
// a cor de um pixel do giz: `w` é a idade (0 fresco, 1 velho); o borrão e o pó nunca saem frescos
function pixTone(p: Pix, w: number, out: number[]) {
  if (p.c === 2) {
    const c = p.k >= 2 ? DUST : DUST_DIM;
    out[0] = c[0];
    out[1] = c[1];
    out[2] = c[2];
    return;
  }
  const old = OLD[p.k];
  const ww = p.c === 1 ? 1 : w;
  for (let c = 0; c < 3; c++) out[c] = FRESH[c] + (old[c] - FRESH[c]) * ww;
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
// (Lambert como os outros decalques de giz; um pouco de emissão própria: giz claro na pedra escura ainda se lê onde a chama não chega, sem
// virar luz: nada de brilho nem de bloom. Testado com menos emissão, para a luz da tocha passar mais por cima dele: o giz virava DOURADO na
// chama, a cor da escrita acesa, que não é dele. A tocha já passa por ele no Lambert; a emissão segura o cinza)
const chalkMat = (tex: THREE.Texture) =>
  new THREE.MeshLambertMaterial({ map: tex, color: 0xb4bac6, emissiveMap: tex, emissive: 0x666662, transparent: true, alphaTest: 0.45, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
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
  const mesh = new THREE.Mesh(geo, chalkMat(tex));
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
          if (p.dust && dt < 0.7) set(p.x + (p.d < 0.5 ? 0 : 1) * Math.round(dt * 2), p.y + Math.round(dt * 13 + dt * dt * 64), DUST, 1 - dt * 0.6);
          continue;
        }
        // o giz fresco: claro no instante do risco, envelhece em ~1,2 s para o giz velho dele (e, velho, perde uns grãos)
        const age = t - (t0 + p.f * r.s.dur);
        const w = sm(0.05, 1.2, age);
        if (p.wear < 0.12 * w) continue;
        pixTone(p, w, tone);
        set(p.x, p.y, tone, 1 - 0.3 * dis);
      }
      // a ponta do giz enquanto risca: um toquinho claro e um grão de pó
      if (prog < 1 && r.s.kind === 'r' && r.len > 0) {
        const [tx, ty] = tipAt(r, prog);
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
function tipAt(r: RStroke, prog: number): [number, number] {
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
  return [Math.round(tip[0]), Math.round(tip[1])];
}

// ══ O CONTADOR QUE ANDA (aprovado pelo Pedro, 10/12: ele vive nas superfícies, mas anda também pelo CHÃO) ══
// O chão diante da parede e a parede são UMA folha dobrada na quina: no canvas, a vertical é a distância ao longo da superfície desdobrada
// (w > 0 sobe a parede; w < 0 avança pelo chão, para longe dela). O desenho dele fica sempre "de pé" na folha, com a cabeça para o lado da
// parede: com os pés a uma distância d da parede, ele está deitado no chão (pés perto de quem olha, cabeça para a parede); chegando à parede, a
// parte de cima DOBRA a quina e sobe por ela enquanto as pernas ainda estão no chão (os riscos do tronco divididos pela quina), até ficar de pé
// na parede; para descer, o mesmo ao contrário. Como a sombra de alguém andando até uma parede: o olho já sabe ler essa dobra, e o corpo nunca
// some de uma superfície para aparecer noutra.
// O ANDAR é animação de giz quadro a quadro, com os PÉS PLANTADOS: na folha, o chão dele é a linha do caminho (no chão, de lado; na diagonal,
// uma rampa); a cada passo, o pé de apoio fica onde pousou e o outro passa por cima, num arco, até o próximo apoio (as pernas saem de uma conta
// de duas peças, coxa e canela, com o joelho para a frente). Cada passo tem três desenhos (dois correndo): o apoio (o corpo baixa), a passagem
// (sobe) e o meio; os braços vão ao contrário das pernas; a cabeça vem um tique atrasada. A cada desenho, as pernas se riscam de novo, em giz
// fresco; o desenho velho se desfaz atrás dele: o corpo num piscar, as pernas em ~0,25 s. Cada pé que pousa deixa uma MARCA de giz (com um
// sopro de pó e a pedra escurecida em volta) que se apaga em ~2,5 s: o rastro. Na parede, o pó escorre em fios e se junta na quina. A cabeça
// conta os passos (1 a 5, e de novo). Antes de subir a parede e antes de correr ele se ENCOLHE (a antecipação); ao parar, ASSENTA (o corpo
// baixa além do ponto e volta, os pés se ajeitam, um sopro de pó).
const WA0 = -3.2; // a folha: de a = −3,2 a 3,2 m ao longo da parede
const WA1 = 3.2;
const WW0 = -3.1; // e de 3,1 m chão adentro a 2,4 m parede acima
const WW1 = 2.4;
const WCW = Math.round((WA1 - WA0) * PPM);
const WCH = Math.round((WW1 - WW0) * PPM);
const Y_CORNER = Math.round(WW1 * PPM); // (a linha da quina no canvas)
const toPxSheet = ([a, w]: P2): P2 => [(a - WA0) * PPM, (WW1 - w) * PPM];
interface WFrame {
  t0: number;
  dur: number;
  rs: RStroke[];
  legAt: number[]; // (quando cada risco da perna começa, dentro do desenho; −1 = já está lá)
  ldur: number; // (quanto leva para riscar uma perna)
  dusty: boolean; // (só os desenhos de apoio soltam pó ao se desfazer: com três desenhos por passo, todos soltando, a parede virava areia)
  // (o Contador numa SALA, `makeContadorVivo`: o corpo sem a cabeça, que é desenhada à parte com o número que a sala manda; aqui fica onde ela
  // está neste desenho, na folha, e para que lado pende)
  head?: P2;
  tilt?: number;
  variant?: 'calmo' | 'feliz'; // (a parada na parede tem dois desenhos no mesmo instante: a sala escolhe um)
}
interface Print {
  t0: number;
  rs: RStroke[];
  cx: number; // o meio da marca, em px da folha
  cy: number;
  puff: number[]; // os grãos do sopro: x, y, vx, vy (px, px/s)
  life: number;
}
interface Seg {
  to: [number, number]; // (a, d) aonde vai
  steps: number;
  dur: number; // segundos por passo
  run?: boolean;
  pre?: number; // (a antecipação antes do trecho: segundos)
  settle?: boolean; // (assenta no fim)
  hold?: number; // (parado no fim, na parede: segundos)
}
// o caminho, fechado (o laço do GIF): o chão, para a direita; a subida em diagonal até a parede; a pausa (a cabeça recomeça a conta e ele se
// agita); a parede, correndo para a esquerda; e a descida em diagonal, de volta ao começo
const W_START: [number, number] = [-1.6, 2.0];
const W_PATH: Seg[] = [
  { to: [0.9, 2.0], steps: 9, dur: 0.34 },
  { to: [2.2, 0], steps: 6, dur: 0.34, pre: 0.24, settle: true, hold: 1.0 },
  { to: [-1.0, 0], steps: 8, dur: 0.21, run: true, pre: 0.24 },
  { to: W_START, steps: 6, dur: 0.26, run: true, settle: true },
];
// a conta das duas peças da perna: o quadril em H, o tornozelo em A (coordenadas do desenho); o joelho dobra para `dir`. Devolve os ângulos do
// mundo (a partir de "para baixo", + para a direita) da coxa e da canela
function ik(H: P2, A: P2, dir: number): [number, number] {
  let dx = A[0] - H[0];
  let dy = A[1] - H[1];
  let d = Math.hypot(dx, dy);
  const dm = THIGH + SHIN - 0.004;
  if (d > dm) {
    dx *= dm / d;
    dy *= dm / d;
    d = dm;
  }
  d = Math.max(d, 0.08);
  const base = Math.atan2(dx, -dy);
  const c = (THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d);
  const th = Math.acos(Math.max(-1, Math.min(1, c)));
  const al = base + dir * th;
  const K: P2 = [H[0] + Math.sin(al) * THIGH, H[1] - Math.cos(al) * THIGH];
  const A2: P2 = [H[0] + dx, H[1] + dy];
  return [al, Math.atan2(A2[0] - K[0], -(A2[1] - K[1]))];
}
interface WalkOut {
  frames: WFrame[];
  prints: Print[];
  loop: number;
  perto: number; // (o instante do close: parado, de pé na parede)
  hold: [number, number]; // (a parada na parede, de pé: do começo ao fim do desenho parado, antes do agitado)
  headless: boolean;
}
// (`o.headless`: o corpo sem a cabeça, com o lugar dela guardado em cada desenho, para a sala desenhar o número que quiser; `o.hold`: quanto ele
// fica parado de pé na parede; sem nada, o laço da vitrine, como sempre foi)
function walkFrames(tooth: Float32Array, o: { headless?: boolean; hold?: number } = {}): WalkOut {
  const HL = !!o.headless;
  const PATH = o.hold === undefined ? W_PATH : W_PATH.map((s) => (s.hold ? { ...s, hold: o.hold } : s));
  const frames: WFrame[] = [];
  const prints: Print[] = [];
  let hold: [number, number] = [0, 0];
  let t = 0;
  // na folha: a = ao longo da parede; g = a altura do chão dele (−d)
  let pos: P2 = [W_START[0], -W_START[1]];
  // os pés plantados (a, g), [esq., dir.]; o laço começa assentado, um de cada lado
  const feet: P2[] = [
    [pos[0] - 0.13, pos[1]],
    [pos[0] + 0.13, pos[1]],
  ];
  let k = 0;
  let count = 0;
  let headAt: P2 | null = null;
  const sheetMap = (at: P2) => ([x, y]: P2): P2 => toPxSheet([at[0] + x, at[1] + y]);
  const draw = (p: Pose, at: P2, dur: number, seed: number, dusty: boolean) => {
    // a cabeça um tique atrasada: ela vai 70% do caminho até onde devia estar
    const want: P2 = [at[0] + p.dx + p.head.dx, at[1] + HEAD_Y + (p.by ?? 0) + (p.head.dy ?? 0)];
    const got: P2 = headAt ? [headAt[0] + (want[0] - headAt[0]) * 0.7, headAt[1] + (want[1] - headAt[1]) * 0.7] : want;
    headAt = got;
    const pp: Pose = { ...p, head: { ...p.head, dx: p.head.dx + got[0] - want[0], dy: (p.head.dy ?? 0) + got[1] - want[1] }, headless: p.headless || HL };
    const st = figure(pp, 7); // (o tronco é sempre o mesmo desenho: a mesma semente; as pernas, os braços e a cabeça mudam)
    const map = sheetMap(at);
    const rs = st.map((s, i) => raster(s, s.part === 'torso' ? 700 + i : seed * 31 + i, 0.08 + hash(7, i) * 0.12, map, WCW, WCH, tooth));
    // as pernas saem em giz fresco a cada desenho; no de APOIO elas se riscam, do quadril ao pé, uma depois da outra, num relance (riscando
    // em todos, a perna passava metade de cada desenho por fazer: o corpo andava sem pernas); o resto aparece já feito
    let lt = 0;
    const legAt = rs.map((r) => {
      if (r.s.part !== 'leg' && r.s.part !== 'foot') return -1;
      const v = lt;
      if (dusty && r.s.part === 'leg') lt += 0.01;
      return v;
    });
    // (sem a cabeça: guarda-se o meio dela, já com o atraso, e o lado para onde pende; a sala a desenha com o número dela)
    frames.push({ t0: t, dur, rs, legAt, ldur: dusty ? 0.022 : 0.001, dusty, ...(HL ? { head: got, tilt: p.head.tilt } : {}) });
  };
  // a MARCA do pé que pousou: o risco do pé e os dois dedos, mais apagados, um sopro de pó para os lados
  const stamp = (foot: P2, dir: number, seed: number, strong = 1) => {
    const st = figure({ ...STAND, dir, leg: [[0, 0], [0, 0]], headless: true }, 7).filter((s) => s.part === 'foot').slice(3);
    // (o pé direito do desenho parado, levado para onde o pé pousou)
    const ankle = leanAt(STAND.lean, HIP_X, HIP_Y);
    const off: P2 = [foot[0] - ankle[0], foot[1] + 0.012 - (ankle[1] - THIGH - SHIN)];
    const map = sheetMap(off);
    const rs = st.map((s, i) => raster(s, seed * 17 + i, 0.3, map, WCW, WCH, tooth));
    const [cx, cy] = toPxSheet([foot[0] + dir * 0.05, foot[1]]);
    const puff: number[] = [];
    const n = Math.round(5 + 5 * strong);
    for (let i = 0; i < n; i++) {
      const h = hash(seed * 7 + i, 3);
      const ang = Math.PI + (h - 0.5) * Math.PI * 0.9 + (hash(seed, i) < 0.5 ? 0 : Math.PI); // (para os lados, rente ao chão)
      const v = (8 + hash(i, seed * 3) * 14) * strong;
      puff.push(cx + (hash(i * 5, seed) - 0.5) * 6, cy - 1, Math.cos(ang) * v, -Math.abs(Math.sin(ang)) * v * 0.35);
    }
    prints.push({ t0: t, rs, cx, cy, puff, life: 2.5 });
  };
  const swingArms = (fw: [number, number], dir: number, amp: number, bend: number): Pose['arm'] =>
    ([-1, 1] as const).map((sx, i) => {
      const al = -dir * fw[i] * amp + sx * 0.3;
      const be = al + sx * bend;
      return [sx * al, sx * be] as [number, number];
    }) as Pose['arm'];
  // um desenho com os pés em `fa` e `fb` (a, g), o corpo em `at`
  const legPose = (at: P2, by: number, lean: number, dir: number): Pose['leg'] =>
    ([-1, 1] as const).map((sx, i) => {
      const H0 = leanAt(lean, sx * HIP_X, HIP_Y);
      const H: P2 = [H0[0], H0[1] + by];
      const A: P2 = [feet[i][0] - at[0], feet[i][1] - at[1] + 0.012];
      const [al, be] = ik(H, A, dir);
      return [sx * al, sx * be] as [number, number];
    }) as Pose['leg'];
  const headFor = (lean: number, dir: number, tilt: number) => ({ dx: -Math.sin(lean) * 1.0 + dir * 0.03, tilt });
  // a ANTECIPAÇÃO: encolhe (o joelho dobra, o corpo tomba para trás, os braços para trás) antes de ir
  const crouch = (dur: number, dir: number, run: boolean) => {
    const parts = 2;
    for (let q = 0; q < parts; q++) {
      const deep = q === 0 ? 0.6 : 1;
      const by = -(run ? 0.1 : 0.07) * deep;
      const lean = dir * (run ? 0.16 : 0.1) * deep;
      const at: P2 = [pos[0] - dir * 0.02 * deep, pos[1]];
      const p: Pose = { dx: 0, by, lean, arm: swingArms([1, 1], dir, 0.55 * deep, run ? 0.7 : 0.35), leg: legPose(at, by, lean, dir), head: headFor(lean, dir, 0.47), n: count, dir };
      draw(p, at, dur / parts, 60 + k * 3 + q, q === 1);
      t += dur / parts;
    }
  };
  // o ASSENTAR: o corpo passa do ponto (baixa, tomba para a frente), volta um pouco para trás e fica; os pés se ajeitam; um sopro de pó
  const settle = (dir: number, run: boolean) => {
    const steps: [number, number, number][] = [
      [-(run ? 0.11 : 0.07), -dir * (run ? 0.2 : 0.12), run ? 0.12 : 0.1],
      [-0.025, dir * 0.05, 0.11],
      [-0.006, -dir * 0.01, 0.13],
    ];
    steps.forEach(([by, lean, dur], q) => {
      const at: P2 = [pos[0] + dir * (q === 0 ? 0.04 : 0.01), pos[1]];
      if (q === 1) {
        feet[0] = [pos[0] - 0.13, pos[1]];
        feet[1] = [pos[0] + 0.13, pos[1]];
        stamp(feet[0], dir, 300 + k, run ? 1.2 : 0.8);
        stamp(feet[1], dir, 301 + k, run ? 1.2 : 0.8);
      }
      const fw: [number, number] = q === 0 ? [1, 1] : q === 1 ? [-0.4, -0.4] : [0, 0];
      const p: Pose = { dx: 0, by, lean, arm: swingArms(fw, dir, 0.45, 0.3), leg: legPose(at, by, lean, dir), head: headFor(lean, dir, q === 2 ? 0.47 : -0.47), n: count, dir };
      draw(p, at, dur, 80 + k * 3 + q, q < 2);
      t += dur;
    });
    k++;
  };
  let perto = 0;
  for (const seg of PATH) {
    const p0: P2 = [pos[0], pos[1]];
    const p1: P2 = [seg.to[0], -seg.to[1]];
    const dir = p1[0] >= p0[0] ? 1 : -1;
    const segLen = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const ua = (p1[0] - p0[0]) / segLen;
    const ug = (p1[1] - p0[1]) / segLen;
    const L = segLen / seg.steps;
    const run = !!seg.run;
    if (seg.pre) crouch(seg.pre, dir, run);
    const nd = run ? 2 : 3;
    for (let i = 0; i < seg.steps; i++) {
      const stance = k % 2;
      const swing = 1 - stance;
      count = (count % 5) + 1;
      const from: P2 = [feet[swing][0], feet[swing][1]];
      const dS = Math.min(seg.steps, i + 1.5) * L; // (o último passo pousa o pé só meio passo além do fim)
      const to: P2 = [p0[0] + ua * dS, p0[1] + ug * dS];
      for (let q = 0; q < nd; q++) {
        const u = (q + 0.5) / nd;
        const at: P2 = [p0[0] + ua * (i + u) * L, p0[1] + ug * (i + u) * L];
        // o pé que passa: um arco por cima, do apoio de trás ao da frente
        const e = sm(0, 1, u);
        const lift = (run ? 0.16 : 0.1) * Math.sin(Math.PI * u);
        feet[swing] = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e + lift];
        // o corpo: baixa no apoio, sobe na passagem
        const by = (run ? -0.07 : -0.045) + (run ? 0.05 : 0.035) * Math.sin(Math.PI * u);
        const lean = -dir * (run ? 0.17 : 0.05) + dir * 0.02 * Math.cos(Math.PI * 2 * u);
        const fw: [number, number] = [0, 0];
        fw[stance] = ((feet[stance][0] - at[0]) * dir) / (L * 0.5 + 0.01);
        fw[swing] = ((feet[swing][0] - at[0]) * dir) / (L * 0.5 + 0.01);
        fw[0] = Math.max(-1.2, Math.min(1.2, fw[0]));
        fw[1] = Math.max(-1.2, Math.min(1.2, fw[1]));
        const tilt = (k % 3 === 0 ? 0.47 : -0.47) * (run ? 1.1 : 1);
        const p: Pose = {
          dx: 0,
          by,
          lean,
          arm: swingArms(fw, dir, run ? 0.55 : 0.32, run ? 0.9 : 0.25),
          leg: legPose(at, by, lean, dir),
          head: headFor(lean, dir, tilt),
          n: count,
          dir,
        };
        draw(p, at, seg.dur / nd, 40 + k * 3 + q, q === 0);
        t += seg.dur / nd;
      }
      feet[swing] = to;
      stamp(to, dir, 200 + k, run ? 1 : 0.6);
      k++;
    }
    pos = p1;
    if (seg.settle) settle(dir, run);
    if (seg.hold) {
      // parado na parede: de pé, a conta recomeça (o anel: zero) e ele se AGITA (o corpo torto, o braço para cima, o 5) antes de correr
      count = 0;
      perto = t + seg.hold * 0.62 + seg.hold * 0.19; // (o close: parado, agitado, o 5 na cabeça)
      hold = [t, t + seg.hold * 0.62];
      draw({ ...STAND, n: 0, dir: undefined }, pos, seg.hold * 0.62, 90, false);
      t += seg.hold * 0.62;
      const tA = t;
      draw({ ...COUNT, lean: 0.12, head: { dx: -0.1, tilt: 0.5 }, n: 5 }, pos, seg.hold * 0.38, 91, false);
      if (HL) {
        // (na sala: o agitado é o CONTENTE, e há um desenho calmo no mesmo instante, um pouco refeito no lugar; a sala escolhe)
        frames[frames.length - 1].variant = 'feliz';
        t = tA;
        draw({ ...STAND, dx: 0.02, lean: 0.05, n: 0, dir: undefined }, pos, seg.hold * 0.38, 92, false);
        frames[frames.length - 1].variant = 'calmo';
      }
      t = tA + seg.hold * 0.38;
    }
  }
  return { frames, prints, loop: t, perto, hold, headless: HL };
}

// o relevo da pedra debaixo da folha: as MESMAS texturas da sala (cap3estilo.ts: a cantaria `masonry` 731 na parede, as lajes `flagstones` 733
// no chão), lidas no mapa de altura, com o mesmo UV em metros. 0 = a junta (o giz não pega), ~0,3 = a quina gasta e a racha, ~0,4 = o poro,
// 1 = a face lisa (o giz fica cheio)
function stoneTooth(xl: number, zc: number): Float32Array {
  const read = (t: Tex2) => {
    const cv = t.bump.image as HTMLCanvasElement;
    const d = cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data;
    t.map.dispose();
    t.bump.dispose();
    return { w: cv.width, h: cv.height, d };
  };
  const wall = read(masonry({ rows: [16, 26], blocks: [30, 66], seed: 731, theme: 'eco', cracks: 0.4 }));
  const floor = read(flagstones(733, 'eco'));
  const fr = (v: number) => v - Math.floor(v);
  const out = new Float32Array(WCW * WCH);
  for (let y = 0; y < WCH; y++)
    for (let x = 0; x < WCW; x++) {
      const a = WA0 + (x + 0.5) / PPM;
      const w = WW1 - (y + 0.5) / PPM;
      const z = zc - a;
      const T = w >= 0 ? wall : floor;
      const u = w >= 0 ? -z / ST : (xl - w) / (2 * ST);
      const v = w >= 0 ? w / ST : -z / (2 * ST);
      const tx = Math.min(T.w - 1, Math.floor(fr(u) * T.w));
      const ty = Math.min(T.h - 1, Math.floor((1 - fr(v)) * T.h));
      const h = T.d[(ty * T.w + tx) * 4] / 255;
      out[y * WCW + x] = h < 0.24 ? 0 : h < 0.38 ? 0.45 : h < 0.46 ? 0.7 : 1; // (as alturas da pedra esculpida, §266)
    }
  return out;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
interface Sheet {
  data: Uint8Array;
  tex: THREE.DataTexture;
  mesh: THREE.Mesh;
}
// A CABEÇA À PARTE (o Contador numa sala): o número que a sala manda (`n`, 0 = o anel), trocado no instante `since` (no relógio de `now`); o de
// antes (`prev`) se desfaz em pontilhado em ~0,3 s, e o novo se bate ponto a ponto (o ritmo de PIP_S), em giz fresco que envelhece em ~1 s
export interface HeadDraw {
  n: number;
  prev: number; // (−1 = nenhum)
  since: number;
  now: number;
  feliz: boolean; // (na parada da parede: o desenho contente em vez do calmo)
}
const HEAD_OFF = 24; // (a cabeça é rasterizada num quadradinho à parte: o meio dela fica neste pixel)
const headCache = new Map<string, RStroke[]>();
function headStrokes(n: number, sgn: number, seed: number): RStroke[] {
  const key = `${n}|${sgn}|${seed}`;
  let rs = headCache.get(key);
  if (!rs) {
    const st = figure({ ...STAND, dx: 0, n, head: { dx: 0, tilt: 0.47 * sgn }, bodyless: true }, 300 + seed * 13 + n);
    const map = ([x, y]: P2): P2 => [x * PPM + HEAD_OFF, (HEAD_Y - y) * PPM + HEAD_OFF];
    rs = st.map((s, i) => raster(s, 900 + seed * 41 + n * 7 + i, 0.1, map, HEAD_OFF * 2, HEAD_OFF * 2));
    headCache.set(key, rs);
  }
  return rs;
}
function paintWalk(sf: Sheet, W: WalkOut, t: number, hd?: HeadDraw) {
  const D = sf.data;
  D.fill(0);
  const set = (x: number, y: number, c: number[], k = 1) => {
    if (x < 0 || y < 0 || x >= WCW || y >= WCH) return;
    const o = (y * WCW + x) * 4;
    D[o] = c[0] * k;
    D[o + 1] = c[1] * k;
    D[o + 2] = c[2] * k;
    D[o + 3] = 255;
  };
  const { frames, prints, loop } = W;
  const relOf = (t0: number) => {
    let rel = t - t0;
    if (rel < 0) rel += loop;
    return rel;
  };
  const tone = [0, 0, 0];
  // o pó que cai: na parede ESCORRE (devagar, em fio, com um tremor de um pixel) e se junta na quina; no chão fica onde caiu
  const fall = (x: number, y: number, dt: number, seed: number): [number, number] => {
    if (y >= Y_CORNER) return [x, y];
    const v = 22 + seed * 30;
    let yy = y + Math.round(dt * v + dt * dt * 10);
    let xx = x + (hash(Math.floor(dt * 9), seed * 99) < 0.2 ? (seed < 0.5 ? -1 : 1) : 0);
    if (yy >= Y_CORNER - 1) {
      yy = Y_CORNER - 1 + (seed < 0.4 ? 1 : 0);
      xx = x + Math.round((seed - 0.5) * 3);
    }
    return [xx, yy];
  };
  // 1 · a PEDRA ESCURECIDA onde ele pisou (debaixo de tudo): um oval pontilhado em volta de cada marca, que clareia devagar
  for (const pr of prints) {
    const rel = relOf(pr.t0);
    const life = 4.5;
    if (rel > life) continue;
    const dens = 0.42 * (1 - rel / life) * Math.min(1, rel / 0.15);
    for (let y = -4; y <= 4; y++)
      for (let x = -9; x <= 9; x++) {
        const r2 = (x / 9) ** 2 + (y / 4) ** 2;
        if (r2 > 1) continue;
        const X = Math.round(pr.cx + x);
        const Y = Math.round(pr.cy + y);
        if (BAYER[(Y & 3) * 4 + (X & 3)] < dens * (1 - r2 * 0.7)) set(X, Y, DAMP);
      }
  }
  // 2 · as MARCAS dos pés e o sopro de pó
  for (const pr of prints) {
    const rel = relOf(pr.t0);
    if (rel > pr.life + 1.5) continue;
    for (const r of pr.rs)
      for (const p of r.px) {
        const tdis = 0.5 + p.d * pr.life;
        if (rel >= tdis) {
          const dt = rel - tdis;
          if (!p.dust || dt > 1.2) continue;
          const [x, y] = fall(p.x, p.y, dt, p.d);
          set(x, y, p.k >= 2 ? DUST : DUST_DIM, 1 - (dt / 1.2) * 0.6);
          continue;
        }
        if (p.wear < 0.25 + 0.4 * (rel / pr.life)) continue; // (a marca é giz batido de leve: já nasce falhada, e falha mais)
        pixTone(p, 1, tone);
        set(p.x, p.y, tone, 0.85);
      }
    for (let i = 0; i < pr.puff.length; i += 4) {
      const pt = Math.min(rel, 0.35);
      const x = pr.puff[i] + pr.puff[i + 2] * pt * (1 - pt);
      const y = pr.puff[i + 1] + pr.puff[i + 3] * pt * (1 - pt);
      const seed = hash(i, pr.t0 * 10);
      if (rel > 1.4 + seed) continue;
      const [fx, fy] = rel > 0.35 ? fall(Math.round(x), Math.round(y), rel - 0.35, seed) : [Math.round(x), Math.round(y)];
      set(fx, fy, seed < 0.5 ? DUST : DUST_DIM, 1 - (rel / (1.4 + seed)) * 0.6);
    }
  }
  // 3 · os desenhos: os velhos primeiro (o rastro), o de agora por cima
  const live: { f: WFrame; rel: number }[] = [];
  const want = hd?.feliz ? 'feliz' : 'calmo';
  for (const f of frames) {
    if (f.variant && f.variant !== want) continue;
    const rel = relOf(f.t0);
    if (rel < f.dur + 1.1) live.push({ f, rel });
  }
  live.sort((x, y) => y.rel - x.rel);
  let cur: WFrame | null = null; // (o desenho de agora: é nele que a cabeça à parte fica)
  for (const { f, rel } of live) {
    const past = rel - f.dur; // > 0: este desenho já ficou para trás
    if (past <= 0) cur = f;
    f.rs.forEach((r, i) => {
      const part = r.s.part;
      const isLeg = part === 'leg' || part === 'foot';
      const la = f.legAt[i];
      const prog = la < 0 ? 1 : (rel - la) / f.ldur; // (a perna riscada de novo: o traço corre do quadril ao pé)
      if (prog <= 0) return;
      // quanto o desenho velho dura: o corpo e a cabeça somem no ato (com três desenhos por passo, o piscar de antes deixava dois troncos e
      // duas cabeças na tela); as pernas ficam um instante, o borrão do movimento
      const life = isLeg ? 0.16 : 0;
      for (const p of r.px) {
        if (p.f > prog) continue;
        if (past > 0) {
          const tdis = p.d * life;
          if (past >= tdis) {
            // o pó do que se desfez (só dos desenhos de apoio, e só uma parte): no chão fica e apaga; na parede escorre
            const dt = past - tdis;
            const dl = isLeg ? 0.9 : 0.5;
            if (!f.dusty || !p.dust || dt > dl || !isLeg || p.d > 0.5) continue;
            const [x, y] = fall(p.x, p.y, dt, p.d);
            set(x, y, DUST, 1 - (dt / dl) * 0.7);
            continue;
          }
        }
        const age = la < 0 ? 9 : rel - (la + p.f * f.ldur);
        const w = sm(0.05, 0.9, age);
        if (p.wear < 0.12 * w) continue; // (o giz velho mais falhado que o fresco)
        pixTone(p, w, tone);
        set(p.x, p.y, tone, past > 0 ? 0.72 : 1);
      }
    });
  }
  // 4 · a CABEÇA À PARTE (o Contador numa sala): no lugar dela no desenho de agora, o número que a sala manda
  if (hd && cur?.head) {
    const [bx, by] = toPxSheet(cur.head);
    const ox = Math.round(bx) - HEAD_OFF;
    const oy = Math.round(by) - HEAD_OFF;
    const sgn = (cur.tilt ?? 0.47) >= 0 ? 1 : -1;
    const boil = frames.indexOf(cur) % 3; // (a cada desenho do andar, a cabeça também é riscada de novo)
    const age = hd.now - hd.since;
    // o número de antes se desfaz (o pó cai)
    if (hd.prev >= 0 && age < 0.75)
      for (const r of headStrokes(hd.prev, sgn, boil))
        for (const p of r.px) {
          const td = p.d * 0.3;
          if (age >= td) {
            const dt = age - td;
            if (p.dust && dt < 0.45) set(ox + p.x, oy + p.y + Math.round(dt * 13 + dt * dt * 64), DUST, 1 - dt);
            continue;
          }
          pixTone(p, 1, tone);
          set(ox + p.x, oy + p.y, tone);
        }
    // o novo, batido ponto a ponto, em giz fresco que envelhece
    headStrokes(hd.n, sgn, boil).forEach((r, k) => {
      const t0 = 0.12 + k * PIP_S;
      const prog = (age - t0) / r.s.dur;
      if (prog <= 0) return;
      for (const p of r.px) {
        if (p.f > prog) continue;
        const w = sm(0.05, 1.2, age - t0 - p.f * r.s.dur);
        if (p.wear < 0.12 * w) continue;
        pixTone(p, w, tone);
        set(ox + p.x, oy + p.y, tone);
      }
    });
  }
  sf.tex.needsUpdate = true;
}

// ══ SOLTO NO AR (o bônus, só para comparar: a versão de um momento forte do cap. 6) ══
// O mesmo desenho, de pé no meio da sala, mas sem superfície que o segure. Uns riscos ainda se seguram INTEIROS (o giz cheio, tremendo um
// pixel); o resto virou NUVEM de pó (os grãos afastados do risco, de tamanhos diferentes: o grão de um pixel, o de dois, um torrão de três);
// e de umas pontas (os pés, as mãos, o fundo do tronco) o pó CAI EM FIOS até o chão, onde se junta num montinho. `__contadorSolto = true`
// mostra (e esconde o que anda).
function makeSolto(at: THREE.Vector3, u: THREE.Vector3): { obj: THREE.Points; tick: (t: number) => void } {
  const st = figure({ ...STAND, n: 3 }, 5);
  // grão: base (x, y, z do desenho), o tom, o tamanho, o tipo (0 inteiro, 1 nuvem, 2 solto que gira, 3 fio, 4 montinho), a fase
  const G: { x: number; y: number; z: number; k: number; s: number; kind: number; h: number; ex?: number; ey?: number; sp?: number }[] = [];
  // os que ainda seguram, escolhidos (no sorteio, a contagem do tronco se perdia toda): dois riscos do grupo de cima e o que os corta, um do
  // meio, um do de baixo, o antebraço direito e a canela direita (a ordem de `figure`: os grupos 0–13, ombros e quadris 14–17, os braços com
  // as mãos 18–27, as pernas com os pés 28–37, a cabeça)
  const whole = new Set<number>([0, 1, 4, 6, 12, 24, 34]);
  st.forEach((s, i) => {
    const r = raster(s, 300 + i, whole.has(i) ? 0.03 : 0.25);
    for (const p of r.px) {
      const h = hash(p.x * 3 + i, p.y * 7);
      const fx = FX0 + (p.x + 0.5) / PPM;
      const fy = FY1 - (p.y + 0.5) / PPM;
      const fz = (hash(p.x, p.y * 3 + 11) - 0.5) * 0.04;
      if (whole.has(i) || s.part === 'head') {
        if (h < (s.part === 'head' ? 0.12 : 0.06)) continue;
        G.push({ x: fx, y: fy, z: fz, k: p.k, s: p.k >= 4 && h > 0.85 ? 2 : 1, kind: 0, h });
        continue;
      }
      if (h < 0.62) continue;
      const h2 = hash(p.y * 5 + i, p.x * 11 + 2);
      // a nuvem: o grão se afastou do risco (mais para baixo que para cima: o pó pesa)
      const g1 = hash(p.x * 13 + 1, p.y + i) - 0.5;
      const g2 = hash(p.x + 5, p.y * 17 + i) - 0.5;
      const g3 = hash(p.x * 3 + 9, p.y * 5 + i * 3) - 0.5;
      G.push({
        x: fx + g1 * 0.07,
        y: fy + g2 * 0.06 - Math.abs(g3) * 0.05,
        z: fz + g3 * 0.08,
        k: Math.max(0, p.k - 2),
        s: h2 < 0.82 ? 1 : h2 < 0.98 ? 2 : 3,
        kind: h2 < 0.12 ? 2 : 1,
        h: h2,
      });
    }
  });
  // os FIOS: das pontas de baixo (os pés, as mãos, o fundo do tronco), o pó cai sem parar, um grão atrás do outro, até o chão
  const tips: P2[] = [];
  for (const s of st) {
    if (s.kind !== 'r') continue;
    const e = s.pts[s.pts.length - 1];
    if ((s.part === 'foot' && !s.small) || (s.part === 'arm' && s.small && hash(e[0] * 100, e[1] * 100) < 0.45)) tips.push(e);
  }
  tips.push([-0.02, 0.6], [0.08, 0.62]);
  tips.forEach(([ex, ey], ti) => {
    const sp = 0.28 + hash(ti, 5) * 0.2;
    const n = Math.round(10 + ey * 22);
    for (let q = 0; q < n; q++) G.push({ x: ex, y: ey, z: 0, k: 2, s: hash(ti, q) < 0.15 ? 2 : 1, kind: 3, h: q / n, ex, ey, sp });
    // o montinho no chão, debaixo do fio
    for (let q = 0; q < 7; q++) G.push({ x: ex + (hash(ti * 3, q) - 0.5) * 0.07, y: 0.012 + (hash(q, ti) < 0.3 ? 0.012 : 0), z: (hash(q * 7, ti) - 0.5) * 0.05, k: 1, s: 1, kind: 4, h: hash(ti, q * 3) });
  });
  const n = G.length;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const size = new Float32Array(n);
  G.forEach((g, i) => (size[i] = g.s));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('psize', new THREE.BufferAttribute(size, 1));
  const mat = new THREE.PointsMaterial({ size: 1, sizeAttenuation: false, vertexColors: true, fog: true });
  // (o tamanho de cada grão: um atributo a mais no shader dos pontos; um desenho só para tudo)
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('uniform float size;', 'uniform float size;\nattribute float psize;').replace('gl_PointSize = size;', 'gl_PointSize = size * psize;');
  };
  const obj = new THREE.Points(geo, mat);
  obj.frustumCulled = false;
  const nrm = new THREE.Vector3().crossVectors(u, new THREE.Vector3(0, 1, 0));
  const tick = (t: number) => {
    for (let i = 0; i < n; i++) {
      const g = G[i];
      let x = g.x;
      let y = g.y;
      let z = g.z;
      let k = 0.55 + g.k * 0.09;
      const q = Math.floor(t * 12 + g.h * 50);
      if (g.kind === 0) {
        // inteiro: só o tremor de um pixel, de vez em quando
        if (hash(i, q) < 0.25) {
          x += (hash(i + 3, q) - 0.5) * 0.012;
          y += (hash(i + 7, q) - 0.5) * 0.012;
        }
      } else if (g.kind === 1 || g.kind === 2) {
        // a nuvem: deriva devagar em volta do lugar, e treme
        x += Math.sin(t * 0.7 + g.h * 40) * 0.012 + (hash(i, q) - 0.5) * 0.014;
        y += Math.cos(t * 0.5 + g.h * 30) * 0.01 + (hash(i + 7, q) - 0.5) * 0.014;
        z += Math.sin(t * 0.6 + g.h * 20) * 0.015;
        k *= 0.85;
        if (g.kind === 2) {
          // um em cada oito se solta, cai uns palmos girando no ar e volta
          const ph = (t / 3.2 + g.h * 6) % 1;
          y -= ph * ph * 0.9;
          x += Math.sin(ph * 6 + g.h * 40) * 0.08 * ph;
          z += Math.cos(ph * 5 + g.h * 30) * 0.08 * ph;
          k *= 1 - ph * 0.8;
        }
      } else if (g.kind === 3) {
        // o fio: cada grão desce da ponta até o chão, quase reto (um tremor de nada), apagando no caminho
        const ph = (t * g.sp! / Math.max(0.2, g.ey!) + g.h) % 1;
        y = g.ey! - ph * (g.ey! - 0.015);
        x = g.ex! + Math.sin(ph * 9 + g.h * 30) * 0.004 + (hash(i, q) < 0.15 ? 0.008 : 0);
        z = Math.sin(ph * 7 + g.h * 20) * 0.004;
        k *= 0.95 - ph * 0.35;
      } else k *= 0.7;
      pos[i * 3] = at.x + u.x * x + nrm.x * z;
      pos[i * 3 + 1] = at.y + y;
      pos[i * 3 + 2] = at.z + u.z * x + nrm.z * z;
      const c = OLD[3];
      col[i * 3] = (c[0] / 255) * k;
      col[i * 3 + 1] = (c[1] / 255) * k;
      col[i * 3 + 2] = (c[2] / 255) * k;
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
  };
  return { obj, tick };
}

// a folha dobrada: uma textura de dados (sem passar por canvas: o celular sobe só os bytes), dois pedaços de plano (o chão diante da parede e a
// parede), costurados na quina
function makeSheet(xl: number, zc: number): Sheet {
  // (a vitrine: a parede em x = xl, olhando para +x; ao longo dela, a direita de quem olha é −z)
  return makeSheetAt(new THREE.Vector3(xl, 0, zc), new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0));
}
// a folha numa parede qualquer: `O` = o pé da parede no meio da folha; `u` = ao longo da parede, para a direita de quem olha para ela; `n` = para
// fora da parede (para dentro da sala). Coordenadas da sala
function makeSheetAt(O: THREE.Vector3, u: THREE.Vector3, n: THREE.Vector3): Sheet {
  const data = new Uint8Array(WCW * WCH * 4);
  const tex = new THREE.DataTexture(data, WCW, WCH, THREE.RGBAFormat);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const at = (a: number, w: number) => {
    const d = w <= 0 ? -w : 0.012;
    const y = w <= 0 ? 0.012 : w;
    return [O.x + u.x * a + n.x * d, O.y + y, O.z + u.z * a + n.z * d];
  };
  for (const [w0, w1] of [[WW0, 0], [0, WW1]]) {
    const i0 = pos.length / 3;
    for (const [a, w] of [[WA0, w0], [WA1, w0], [WA1, w1], [WA0, w1]]) {
      pos.push(...at(a, w));
      // (a linha 0 dos dados é o alto da folha: v = 0 em cima)
      uv.push((a - WA0) / (WA1 - WA0), (WW1 - w) / (WW1 - WW0));
    }
    idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return { data, tex, mesh: new THREE.Mesh(geo, chalkMat(tex)) };
}

// ══ O CONTADOR NUMA SALA (o de `?vitrine=contador`, aprovado pelo Pedro em 10/12, como peça; a 1ª sala dele: rooms/c3fiqueavontade.ts) ══
// O mesmo laço que anda (o chão diante da parede e a parede, uma folha dobrada na quina), com duas diferenças: a CABEÇA é da sala (o número que
// ele está dizendo: `paint(lt, head)`, com `HeadDraw`) e a parada na parede tem dois desenhos, o calmo e o CONTENTE (`head.feliz`). `hold` = o
// tempo do laço em que ele está parado de pé na parede (a sala pode segurar o relógio ali enquanto ele fala). `tooth(a, w)` = o relevo da pedra
// debaixo da folha (0 a junta, 1 a face lisa; `a` ao longo da parede, `w` > 0 parede acima, < 0 chão adentro): use `toothFromBumps` com os
// mapas de relevo das texturas da sala.
export interface ContadorVivo {
  mesh: THREE.Mesh;
  loop: number;
  hold: [number, number];
  // `lt` = o tempo do laço (0..loop), quem manda é a sala
  paint(lt: number, head: HeadDraw): void;
  ms(): number; // (o tempo médio da pintura, ms)
}
export function makeContadorVivo(o: { origin: THREE.Vector3; u: THREE.Vector3; n: THREE.Vector3; tooth: (a: number, w: number) => number; hold?: number }): ContadorVivo {
  const sheet = makeSheetAt(o.origin, o.u, o.n);
  const tooth = new Float32Array(WCW * WCH);
  for (let y = 0; y < WCH; y++)
    for (let x = 0; x < WCW; x++) {
      const h = o.tooth(WA0 + (x + 0.5) / PPM, WW1 - (y + 0.5) / PPM);
      tooth[y * WCW + x] = h < 0.3 ? 0 : h < 0.56 ? 0.45 : h < 0.66 ? 0.7 : 1;
    }
  const W = walkFrames(tooth, { headless: true, hold: o.hold });
  let ms = 0;
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__contadorVivo = { data: sheet.data, tooth, mesh: sheet.mesh };
  return {
    mesh: sheet.mesh,
    loop: W.loop,
    hold: W.hold,
    paint(lt, head) {
      const t0 = performance.now();
      paintWalk(sheet, W, ((lt % W.loop) + W.loop) % W.loop, head);
      ms += (performance.now() - t0 - ms) * 0.1;
    },
    ms: () => ms,
  };
}
// ══ O CONTADOR QUE CONTA DE PÉ NA PAREDE (a conta dos moradores, s10 do cap. 4; docs/ROTEIRO_CENAS_4-7.md C4.5; docs/cap4/arte.md) ══
// O mesmo desenho (os mesmos riscos, o mesmo giz, as mesmas cabeças), parado num lugar da parede: quem anda aqui é a CONTA. Três diferenças:
//  · ele SE REFAZ TRAÇO A TRAÇO: ao mudar de gesto, só os riscos que mudam de lugar se apagam (em pó) e se riscam de novo, um por um; o resto fica;
//  · a cabeça tem os ALGARISMOS LADO A LADO (o 5 e o 5 de trinta e cinco), cada um um pouco mais alto que o de antes e torto para o outro lado:
//    contando de um em um, o número inteiro tem de ler de longe, e a fileira torta nunca lê como olhos (DIRECAO_DE_ARTE.md §10.4);
//  · `esc`: maior que gente, porque se lê do outro lado da praça.
// Quem conduz é a sala (rooms/c4conta.ts): `gesto`, `numero`, `cai`, `rabisco`, `lembra` marcam o que muda e quando; `paint` só desenha.
export type GestoConta = 'apaga0' | 'apaga1' | 'baixa' | 'calmo' | 'aponta0' | 'aponta1' | 'aponta2' | 'raiva0' | 'raiva1' | 'olhaE' | 'olhaD' | 'peito' | 'toca' | 'feliz' | 'pula' | 'ponto' | 'abre' | 'fecha';
const GESTOS: Record<GestoConta, Pose> = {
  calmo: STAND,
  // (cap. 7, s1: a mão de cinco riscos passa pela própria cabeça, de um lado ao outro, e a conta sai; depois, a cabeça baixa)
  apaga0: { ...STAND, arm: [[0.4, 0.2], [1.95, 3.75]], head: { dx: 0.0, dy: -0.05, tilt: -0.2 } },
  apaga1: { ...STAND, arm: [[0.4, 0.2], [2.25, 4.35]], head: { dx: -0.03, dy: -0.05, tilt: -0.3 } },
  baixa: { ...STAND, lean: 0.03, head: { dx: 0.0, dy: -0.07, tilt: -0.3 } },
  // (aponta a cidade, uma fileira de seis de cada vez: no alto, em frente, do outro lado)
  aponta0: { ...STAND, arm: [[0.4, 0.2], [1.95, 2.3]], head: { dx: 0.0, tilt: -0.47 } },
  aponta1: { ...STAND, arm: [[0.4, 0.2], [1.45, 1.62]], head: { dx: 0.05, tilt: 0.47 } },
  aponta2: { ...STAND, arm: [[1.95, 2.3], [0.34, 0.12]], head: { dx: -0.02, tilt: 0.47 } },
  // (a irritação: o corpo torto de um lado e do outro, os punhos no ar)
  raiva0: { ...STAND, lean: 0.17, arm: [[1.0, 2.5], [1.15, 2.7]], leg: [[0.2, 0.06], [0.04, -0.02]], head: { dx: -0.13, tilt: 0.5 } },
  raiva1: { ...STAND, lean: -0.15, arm: [[1.15, 2.7], [1.0, 2.5]], leg: [[0.04, -0.02], [0.2, 0.06]], head: { dx: 0.15, tilt: -0.5 } },
  olhaE: { ...STAND, lean: 0.07, head: { dx: -0.17, tilt: 0.47 } },
  olhaD: { ...STAND, lean: -0.06, head: { dx: 0.17, tilt: -0.47 } },
  peito: { ...STAND, head: { dx: 0.0, dy: -0.07, tilt: -0.3 } },
  toca: { ...STAND, arm: [[0.4, 0.2], [0.62, -1.95]], head: { dx: 0.0, dy: -0.07, tilt: -0.3 } },
  feliz: { ...COUNT, lean: 0.12, head: { dx: -0.1, tilt: 0.5 } }, // (o contente da parede do cap. 3, o mesmo desenho)
  pula: { ...COUNT, lean: 0.06, by: 0.07, arm: [[1.2, 2.95], [1.2, 2.95]], leg: [[0.3, -0.1], [0.3, -0.1]], head: { dx: -0.05, dy: 0.02, tilt: 0.5 } },
  ponto: { ...STAND, lean: 0.24, arm: [[1.0, 1.1], [0.3, 0.05]], head: { dx: -0.2, dy: -0.03, tilt: 0.47 } }, // (a 4ª história: o dedo no ponto do desenho, à esquerda dele)
  // (a 5ª: a mão aberta ao lado do banco que riscou, à direita dele; e a mesma mão, fechada)
  abre: { ...STAND, arm: [[0.4, 0.2], [1.2, 2.3]], head: { dx: 0.02, tilt: 0.47 }, mao: 1 },
  fecha: { ...STAND, arm: [[0.4, 0.2], [1.2, 2.3]], head: { dx: 0.02, tilt: 0.47 }, mao: 0 },
};
const QX0 = -1.02; // o quadro dele (metros do desenho, antes da escala)
const QX1 = 1.02;
const QY0 = -0.05;
const QY1 = 2.35;
const QW = Math.round((QX1 - QX0) * PPM);
const QH = Math.round((QY1 - QY0) * PPM);
const toPxConta = ([x, y]: P2): P2 => [(x - QX0) * PPM, (QY1 - y) * PPM];
const NUNCA = Infinity;
export interface ContadorConta {
  mesh: THREE.Mesh;
  // o gesto novo: `traco` = os riscos que mudam se fazem um por um; `ja` = de uma vez (a agitação)
  gesto(g: GestoConta, now: number, modo?: 'traco' | 'ja'): void;
  // o número: `batido` = ponto a ponto (o que ele DIZ); senão já feito (a conta correndo). `passo` = o intervalo entre os algarismos (s)
  numero(d: number[], now: number, batido?: boolean, passo?: number): void;
  cai(now: number): void; // o ponto do meio do último algarismo despenca (o cinco vira quatro)
  desaba(now: number): void; // todos os pontos da cabeça caem
  rabisco(now: number): void; // o risco borrado de irritação, ao lado dele
  lembra(now: number, i?: number): void; // os riscos do peito ficam frescos de novo: todos em fila, ou só o `i`
  vivo(now: number): boolean; // alguma coisa ainda se mexe (a sala só pinta enquanto isto ou depois de uma mudança)
  paint(now: number): void;
  ms(): number;
}
export function makeContadorConta(o: { origin: THREE.Vector3; u: THREE.Vector3; n: THREE.Vector3; esc: number; tooth: (a: number, w: number) => number }): ContadorConta {
  const data = new Uint8Array(QW * QH * 4);
  const tex = new THREE.DataTexture(data, QW, QH, THREE.RGBAFormat);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pos: number[] = [];
  const v = new THREE.Vector3();
  for (const [x, y] of [[QX0, QY0], [QX1, QY0], [QX1, QY1], [QX0, QY1]]) {
    v.copy(o.origin).addScaledVector(o.n, 0.012).addScaledVector(o.u, x * o.esc);
    pos.push(v.x, v.y + Math.max(0.004, y * o.esc), v.z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const v0 = 1 + QY0 / (QY1 - QY0); // (o pé do quadro fica rente ao chão)
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, v0, 1, v0, 1, 0, 0, 0], 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.computeVertexNormals();
  const mat = chalkMat(tex);
  mat.color.set(0xdde0e6); // (mais claro que o do cap. 3: a praça é escura e ele se lê a 14 m; ainda cinza, longe do bloom e do dourado)
  mat.emissive.set(0x97978f);
  const mesh = new THREE.Mesh(geo, mat);
  const tooth = new Float32Array(QW * QH);
  for (let y = 0; y < QH; y++)
    for (let x = 0; x < QW; x++) {
      const h = o.tooth((QX0 + (x + 0.5) / PPM) * o.esc, (QY1 - (y + 0.5) / PPM) * o.esc);
      tooth[y * QW + x] = h < 0.3 ? 0.3 : h < 0.45 ? 0.6 : 1; // (a junta quebra o risco, mas não o apaga: as fiadas cortavam o peito em dois)
    }

  // os riscos de cada gesto (montados na 1ª vez que ele o faz): a mesma semente em todos, então o risco que não muda de lugar é o MESMO risco
  const feitos = new Map<GestoConta, RStroke[]>();
  const riscos = (g: GestoConta) => {
    let rs = feitos.get(g);
    if (!rs) {
      rs = figure({ ...GESTOS[g], headless: true }, 7).map((s, i) => raster(s, 700 + i, 0.08 + hash(7, i) * 0.12, toPxConta, QW, QH, tooth));
      feitos.set(g, rs);
    }
    return rs;
  };
  const igual = (a: RStroke, b: RStroke) => a.s.pts.length === b.s.pts.length && a.s.pts.every((p, i) => Math.abs(p[0] - b.s.pts[i][0]) + Math.abs(p[1] - b.s.pts[i][1]) < 1e-4);

  // o que está na parede: cada risco com a hora em que nasceu e a hora em que se desfaz
  interface Na {
    r: RStroke;
    t0: number; // nasce
    dur: number;
    t1: number; // começa a se desfazer
    dis: number; // em quanto tempo
    pulso: number; // (a hora em que ficou fresco de novo)
  }
  let G: GestoConta = 'calmo';
  let corpo: Na[] = riscos('calmo').map((r) => ({ r, t0: -99, dur: r.s.dur, t1: NUNCA, dis: 0.4, pulso: -99 }));
  let indo: Na[] = []; // (os riscos do gesto de antes, desfazendo-se)
  // a cabeça: um ponto (ou anel) por peça; `dx, dy` = o lugar do algarismo na fileira (px)
  interface Ponto extends Na {
    dx: number;
    dy: number;
    queda: number; // (a hora em que despenca)
  }
  interface Algarismo {
    n: number;
    dx: number;
    dy: number;
    pts: Ponto[];
  }
  let cabeca: Algarismo[] = [];
  let solto: Ponto[] = []; // (os pontos do número de antes, sumindo ou caindo)
  let rab: { rs: Na[]; seed: number } | null = null;
  let rabN = 0;
  let ate = 0;
  let hx = 0;
  let hy = 0;
  let mudou = 0; // (a cabeça vem um tique atrasada: a hora do último gesto)
  let hAntes: P2 = [0, 0];
  const cabecaDe = (g: GestoConta): P2 => {
    const p = GESTOS[g];
    return [p.dx + p.head.dx, (p.head.dy ?? 0) + (p.by ?? 0)];
  };
  [hx, hy] = cabecaDe('calmo');
  hAntes = [hx, hy];
  const dura = (t: number) => (ate = Math.max(ate, t));

  const gesto: ContadorConta['gesto'] = (g, now, modo = 'traco') => {
    if (g === G) return;
    const novo = riscos(g);
    const muda = novo.map((r, i) => !corpo[i] || !igual(r, corpo[i].r)); // (só a mão pequena da 5ª história tem riscos a mais)
    const quantos = muda.filter(Boolean).length;
    const passo = modo === 'ja' ? 0 : Math.min(0.06, 0.55 / Math.max(1, quantos));
    let k = 0;
    for (const c of corpo.slice(novo.length)) indo.push({ ...c, t1: now, dis: modo === 'ja' ? 0.1 : 0.4 });
    corpo = novo.map((r, i) => {
      const c = corpo[i];
      if (!muda[i]) return c;
      const t0 = now + k++ * passo;
      if (c) indo.push({ ...c, t1: modo === 'ja' ? now : t0, dis: modo === 'ja' ? 0.1 : 0.4 });
      return { r, t0: modo === 'ja' ? now - 0.5 : t0, dur: modo === 'ja' ? 0.01 : 0.12, t1: NUNCA, dis: 0.4, pulso: -99 };
    });
    G = g;
    hAntes = [hx, hy];
    [hx, hy] = cabecaDe(g);
    mudou = now;
    dura(now + 2.2);
  };

  const numero: ContadorConta['numero'] = (d, now, batido = false, passo = 0.45) => {
    // a fileira: 0,4 m de um algarismo ao outro (o anel e o um são estreitos: menos), subindo da esquerda para a direita (os dois anéis
    // de trinta e seis, um bem mais alto que o outro: nunca dois olhos)
    const larg = (n: number) => (n >= 2 ? 0.4 : 0.27);
    const xs: number[] = [];
    let x = 0;
    d.forEach((n, i) => {
      if (i) x += (larg(d[i - 1]) + larg(n)) / 2;
      xs.push(x);
    });
    const nova: Algarismo[] = d.map((n, i) => {
      const dx = Math.round((xs[i] - x / 2) * PPM);
      const dy = Math.round((-(i - (d.length - 1) / 2) * (d.length > 2 ? 0.17 : 0.09)) * PPM);
      const velho = cabeca[i];
      if (velho && velho.n === n && velho.dx === dx && velho.dy === dy && !batido) return velho;
      const pts = headStrokes(n, i % 2 ? -1 : 1, i).map((r, k) => ({
        r,
        dx,
        dy,
        t0: batido ? now + i * passo + k * (PIP_S * 0.55) : now - 0.45, // (correndo, o ponto já nasce batido)
        dur: batido ? r.s.dur * 0.7 : 0.01,
        t1: NUNCA,
        dis: 0.3,
        pulso: -99,
        queda: NUNCA,
      }));
      return { n, dx, dy, pts };
    });
    const ficam = new Set(nova);
    for (const a of cabeca) if (!ficam.has(a)) for (const p of a.pts) solto.push({ ...p, t1: now, dis: batido ? 0.25 : 0.07 });
    cabeca = nova;
    dura(now + (batido ? d.length * passo + 1.8 : 1.0));
  };
  // (o ponto que despenca larga a cabeça: cai de onde estava, a prumo, mesmo que o corpo se agite)
  const largado = (p: Ponto, t: number): Ponto => {
    const [bx, by] = toPxConta([hx, HEAD_Y + hy]);
    return { ...p, dx: p.dx + Math.round(bx) - HEAD_OFF, dy: p.dy + Math.round(by) - HEAD_OFF, queda: t };
  };
  const cai: ContadorConta['cai'] = (now) => {
    const a = cabeca[cabeca.length - 1];
    if (!a || a.n !== 5) return;
    solto.push(largado(a.pts[2], now));
    a.pts.splice(2, 1);
    a.n = 4;
    dura(now + 2);
  };
  const desaba: ContadorConta['desaba'] = (now) => {
    let k = 0;
    for (const a of cabeca) for (const p of a.pts) solto.push(largado(p, now + k++ * 0.06));
    cabeca = [];
    dura(now + 2.4);
  };
  const rabisco: ContadorConta['rabisco'] = (now) => {
    // o vaivém de quem risca por cima do que errou: dois riscos em zigue-zague ao lado do quadril, cada vez noutro lado, e o dedo que os borra
    const lado = rabN % 2 ? -1 : 1;
    const seed = 40 + rabN++;
    const r = rngOf(seed);
    const zig = (x0: number, y0: number, w: number, h: number, n: number): P2[] =>
      Array.from({ length: n }, (_, i) => [lado * (x0 + (i % 2 ? w : 0) + (r() - 0.5) * 0.07), y0 - (h * i) / (n - 1) + (r() - 0.5) * 0.03] as P2);
    const st: Stroke[] = [
      { pts: zig(0.42, 1.16, 0.42, 0.36, 9), kind: 'r', part: 'hand', dur: 0.42 },
      { pts: zig(0.5, 1.04, 0.3, 0.16, 6), kind: 'r', part: 'hand', dur: 0.26 },
    ];
    rab = { seed, rs: st.map((s, i) => ({ r: raster(s, 40 + seed * 3 + i, 0.05, toPxConta, QW, QH, tooth), t0: now + i * 0.42, dur: s.dur, t1: now + 1.7, dis: 1.6, pulso: -99 })) };
    dura(now + 3.6);
  };
  const lembra: ContadorConta['lembra'] = (now, i) => {
    if (i !== undefined) corpo[i % 14].pulso = now;
    else for (let k = 0; k < 14; k++) corpo[k].pulso = now + k * 0.05;
    dura(now + 2);
  };

  const tone = [0, 0, 0];
  const set = (x: number, y: number, c: number[], k = 1) => {
    if (x < 0 || y < 0 || x >= QW || y >= QH) return;
    const q = (y * QW + x) * 4;
    data[q] = c[0] * k;
    data[q + 1] = c[1] * k;
    data[q + 2] = c[2] * k;
    data[q + 3] = 255;
  };
  const desenha = (q: Na, now: number, ox: number, oy: number, borra = false, velho = 1) => {
    const prog = (now - q.t0) / q.dur;
    if (prog <= 0) return;
    for (const p of q.r.px) {
      if (p.f > prog) continue;
      const morre = q.t1 + p.d * q.dis;
      if (now >= morre) {
        // (o pó: um em cada quatro cai uns centímetros e apaga; no que some num piscar, não)
        const dt = now - morre;
        if (p.dust && dt < 0.7 && q.dis > 0.2) set(ox + p.x + (p.d < 0.5 ? 0 : 1) * Math.round(dt * 2), oy + p.y + Math.round(dt * 13 + dt * dt * 64), DUST, 1 - dt * 0.6);
        continue;
      }
      const age = now - Math.max(q.t0 + p.f * q.dur, now >= q.pulso ? q.pulso : -99);
      const w = sm(0.05, 1.2, age) * velho;
      if (p.wear < 0.12 * w) continue;
      pixTone(p, w, tone);
      set(ox + p.x, oy + p.y, tone);
      // o borrão: o dedo passou por cima e arrastou o giz para o lado
      if (borra) {
        const k = Math.min(1, Math.max(0, (now - q.t0 - q.dur * 0.6) / 0.5));
        if (k > 0 && p.d < 0.75) set(ox + p.x + Math.round(k * p.d * 13), oy + p.y + Math.round(k * p.d * 3), p.d < 0.35 ? DUST : DUST_DIM);
      }
    }
  };
  let ms = 0;
  const paint = (now: number) => {
    const ini = performance.now();
    data.fill(0);
    indo = indo.filter((q) => now < q.t1 + q.dis + 0.75);
    solto = solto.filter((q) => (q.queda < NUNCA ? now < q.queda + 1.6 : now < q.t1 + q.dis + 0.75));
    if (rab) {
      for (const q of rab.rs) desenha(q, now, 0, 0, true);
      if (now > rab.rs[0].t1 + 2.4) rab = null;
    }
    for (const q of indo) desenha(q, now, 0, 0);
    for (const q of corpo) desenha(q, now, 0, 0);
    // a cabeça, um tique atrasada
    const at = now - mudou;
    const f = at < 0.09 ? 0.6 : 1;
    const [bx, by] = toPxConta([hAntes[0] + (hx - hAntes[0]) * f, HEAD_Y + hAntes[1] + (hy - hAntes[1]) * f]);
    const cx = Math.round(bx) - HEAD_OFF;
    const cy = Math.round(by) - HEAD_OFF;
    for (const q of solto) {
      if (q.queda < NUNCA) {
        const dt = now - q.queda;
        const y = Math.round(Math.max(0, dt) ** 2 * 2.4 * PPM);
        const chao = Math.round(QH + QY0 * PPM - 4 - q.dy - q.r.line[0][1]); // (cai até o pé da parede e se desmancha)
        if (y < chao) desenha({ ...q, t1: NUNCA }, now, q.dx, q.dy + y);
        else {
          const bate = Math.sqrt(chao / (2.4 * PPM));
          desenha({ ...q, t1: q.queda + bate, dis: 0.35 }, now, q.dx, q.dy + chao);
        }
      } else desenha(q, now, cx + q.dx, cy + q.dy);
    }
    for (const a of cabeca) for (const p of a.pts) desenha(p, now, cx + a.dx, cy + a.dy, false, 0.3); // (o número é o que ele diz: fica quase fresco)
    tex.needsUpdate = true;
    ms += (performance.now() - ini - ms) * 0.1;
  };
  return { mesh, gesto, numero, cai, desaba, rabisco, lembra, vivo: (now) => now < ate, paint, ms: () => ms };
}
// ══ O CONTADOR QUE CONTA ANDANDO (os passos de outro: cap. 5, s8; docs/cap5/textos.md §8; rooms/licencaCena.ts) ══
// Os mesmos riscos e as mesmas cabeças, na parede de pé. Quem manda é a cena, passo a passo: `passo` leva o desenho `m` metros para o lado (três desenhos,
// como o que anda em «Fique à Vontade»), `numero` põe um ou dois algarismos na cabeça, `some` o desfaz em pó. A folha é pequena e vai com ele.
// O giz é sobre pedra POLIDA: o relevo não quebra o risco (nas paredes de cantaria, use os de cima).
export interface ContadorAnda {
  mesh: THREE.Mesh;
  risca(now: number): number; // faz-se na parede, risco por risco, ainda sem cabeça; devolve quanto demora (s)
  numero(d: number[], now: number): void;
  passo(m: number, dir: 1 | -1, now: number): void; // `dir` = para que lado ele vai (+1 = para a direita de quem olha a parede)
  some(now: number): void;
  paint(now: number): void;
  readonly a: number; // onde ele está, em metros ao longo da parede, a partir de `origin`
}
const ANDA_Q = 3; // (desenhos por passo)
const ANDA_S = 0.13; // (s por desenho: o passo cabe folgado no do Escrivão, 0,7)
export function makeContadorAnda(o: { origin: THREE.Vector3; u: THREE.Vector3; n: THREE.Vector3; esc?: number }): ContadorAnda {
  const K = o.esc ?? 1;
  const data = new Uint8Array(QW * QH * 4);
  const tex = new THREE.DataTexture(data, QW, QH, THREE.RGBAFormat);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pos: number[] = [];
  const v = new THREE.Vector3();
  for (const [x, y] of [[QX0, QY0], [QX1, QY0], [QX1, QY1], [QX0, QY1]]) {
    v.copy(o.origin).addScaledVector(o.n, 0.014).addScaledVector(o.u, x * K);
    pos.push(v.x, v.y + Math.max(0.004, y * K), v.z);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const v0 = 1 + QY0 / (QY1 - QY0);
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, v0, 1, v0, 1, 0, 0, 0], 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.computeVertexNormals();
  const mat = chalkMat(tex);
  mat.color.set(0xe4e6ec);
  mat.emissive.set(0xa8a8a2); // (a sala é escura e o número tem de se ler do outro lado dela)
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;

  interface Desenho {
    rs: RStroke[];
    cab: P2; // (o meio da cabeça)
  }
  const faz = (p: Pose, seed: number): Desenho => ({
    // (o tronco é sempre o mesmo desenho; as pernas e os braços mudam)
    rs: figure({ ...p, headless: true }, 7).map((s, i) => raster(s, s.part === 'torso' ? 700 + i : seed * 31 + i, 0.08 + hash(7, i) * 0.12, toPxConta, QW, QH)),
    cab: [p.dx + p.head.dx, HEAD_Y + (p.by ?? 0) + (p.head.dy ?? 0)],
  });
  const PARADO = faz(STAND, 7);
  const feitos = new Map<string, Desenho>();
  // um dos três desenhos do passo: o pé de apoio fica para trás, o outro passa por cima e vai adiante
  const andando = (apoio: number, q: number, dir: 1 | -1, L: number): Desenho => {
    const chave = `${apoio}${q}${dir}`;
    const ja = feitos.get(chave);
    if (ja) return ja;
    const u = (q + 0.5) / ANDA_Q;
    const pes: P2[] = [[0, 0], [0, 0]];
    pes[apoio] = [dir * (0.5 - u) * L, 0];
    pes[1 - apoio] = [dir * (2 * sm(0, 1, u) - 0.5 - u) * L, 0.1 * Math.sin(Math.PI * u)];
    const by = -0.045 + 0.035 * Math.sin(Math.PI * u);
    const lean = -dir * 0.05 + dir * 0.02 * Math.cos(Math.PI * 2 * u);
    const leg = ([-1, 1] as const).map((sx, i) => {
      const H0 = leanAt(lean, sx * HIP_X, HIP_Y);
      const [al, be] = ik([H0[0], H0[1] + by], [pes[i][0], pes[i][1] + 0.012], dir);
      return [sx * al, sx * be] as [number, number];
    }) as Pose['leg'];
    const arm = ([-1, 1] as const).map((sx, i) => {
      const fw = Math.max(-1.2, Math.min(1.2, (pes[i][0] * dir) / (L * 0.5 + 0.01)));
      const al = -dir * fw * 0.32 + sx * 0.3;
      return [sx * al, sx * (al + sx * 0.25)] as [number, number];
    }) as Pose['arm'];
    const d = faz({ dx: 0, by, lean, arm, leg, head: { dx: -Math.sin(lean) + dir * 0.03, tilt: 0.47 }, n: 0, dir }, 40 + apoio * 3 + q);
    feitos.set(chave, d);
    return d;
  };

  let a = 0;
  let nasce = Infinity; // (a hora em que começou a se riscar)
  let morre = Infinity;
  let anda: { de: number; m: number; dir: 1 | -1; t0: number; apoio: number } | null = null;
  let pe = 0;
  let cab: { n: number; dx: number; dy: number }[] = [];
  let cabT = -99;
  let cabAntes: typeof cab = [];
  const larg = (n: number) => (n >= 2 ? 0.4 : 0.27); // (o um e o anel são estreitos)

  const tone = [0, 0, 0];
  const set = (x: number, y: number, c: number[], k = 1) => {
    if (x < 0 || y < 0 || x >= QW || y >= QH) return;
    const q = (y * QW + x) * 4;
    data[q] = c[0] * k;
    data[q + 1] = c[1] * k;
    data[q + 2] = c[2] * k;
    data[q + 3] = 255;
  };
  const risco = (r: RStroke, t0: number, dur: number, fim: number, dis: number, now: number, ox = 0, oy = 0) => {
    const prog = dur > 0 ? (now - t0) / dur : 1;
    if (prog <= 0) return;
    for (const p of r.px) {
      if (p.f > prog) continue;
      const m = fim + p.d * dis;
      if (now >= m) {
        const dt = now - m;
        if (p.dust && dt < 0.7) set(ox + p.x, oy + p.y + Math.round(dt * 13 + dt * dt * 64), DUST, 1 - dt * 0.6);
        continue;
      }
      const w = sm(0.05, 1.2, now - t0 - p.f * dur);
      if (p.wear < 0.12 * w) continue;
      pixTone(p, w, tone);
      set(ox + p.x, oy + p.y, tone);
    }
  };
  return {
    mesh,
    get a() {
      return a;
    },
    risca(now) {
      nasce = now;
      mesh.visible = true;
      return PARADO.rs.length * 0.035 + 0.12;
    },
    numero(d, now) {
      let x = 0;
      const xs = d.map((n, i) => (x += i ? (larg(d[i - 1]) + larg(n)) / 2 : 0));
      cabAntes = cab;
      cab = d.map((n, i) => ({ n, dx: Math.round((xs[i] - x / 2) * PPM), dy: Math.round(-(i - (d.length - 1) / 2) * 0.09 * PPM) }));
      cabT = now;
    },
    passo(m, dir, now) {
      if (anda) a = anda.de + anda.dir * anda.m;
      anda = { de: a, m, dir, t0: now, apoio: pe }; // (o passo do desenho é em metros dele: m / K)
      pe = 1 - pe;
    },
    some(now) {
      morre = now;
    },
    paint(now) {
      if (now < nasce || now > morre + 2) {
        mesh.visible = false;
        return;
      }
      data.fill(0);
      let D = PARADO;
      if (anda) {
        const q = Math.floor((now - anda.t0) / ANDA_S);
        if (q >= ANDA_Q) {
          a = anda.de + anda.dir * anda.m;
          anda = null;
        } else {
          a = anda.de + (anda.dir * anda.m * (q + 0.5)) / ANDA_Q;
          D = andando(anda.apoio, q, anda.dir, anda.m / K);
        }
      }
      mesh.position.copy(o.u).multiplyScalar(a);
      const novo = now - nasce < PARADO.rs.length * 0.035 + 1.5; // (ainda fresco de se ter riscado)
      D.rs.forEach((r, i) => risco(r, novo && D === PARADO ? nasce + i * 0.035 : now - 3, novo && D === PARADO ? 0.12 : 0, morre, 0.9, now));
      const [bx, by] = toPxConta(D.cab);
      const cx = Math.round(bx) - HEAD_OFF;
      const cy = Math.round(by) - HEAD_OFF;
      if (now - cabT < 0.9) cabAntes.forEach((c, i) => headStrokes(c.n, i % 2 ? -1 : 1, i).forEach((r) => risco(r, -9, 0, cabT, 0.16, now, cx + c.dx, cy + c.dy)));
      cab.forEach((c, i) => headStrokes(c.n, i % 2 ? -1 : 1, i).forEach((r) => risco(r, cabT, 0.05, morre, 0.9, now, cx + c.dx, cy + c.dy)));
      tex.needsUpdate = true;
    },
  };
}
// ══ O CONTADOR QUE NÃO TEM O QUE CONTAR (cap. 5, s13: o Escrivão desce sentado, sem um passo; docs/cap5/puzzles.md §13.2; rooms/c5abismoCena.ts) ══
// Os mesmos riscos, parado de pé na parede, com TRÊS na cabeça. `corta`: um risco passa por cima dos três pontos, os três viram pó, e fica o anel, ZERO.
// `deita`: de cima para baixo, os riscos do corpo são puxados para o lado, todos para a altura da cabeça: ali começa a linha comprida (`linhaDeGiz`), que é a
// sala que leva. O anel vai na ponta dela (`anelDeGiz`). `grosso`: cada risco com um ponto a mais, para se ler a 9 m.
export interface ContadorCorta {
  mesh: THREE.Mesh;
  risca(now: number): void;
  corta(now: number): void;
  deita(now: number): void;
  paint(now: number): void;
  readonly fim: boolean; // já não há nada dele na folha
}
// (visto a 9 m, um ponto da folha é menos que um pixel do jogo: sem as versões menores da textura, o risco se desfazia em pontos soltos)
const deLonge = (tex: THREE.DataTexture) => {
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
};
// (o vazio da folha é giz transparente, e não preto transparente: nas versões menores da textura o preto entrava na conta e o risco escurecia)
const limpa = (d: Uint8Array) => {
  for (let i = 0; i < d.length; i += 4) d.set([FRESH[0], FRESH[1], FRESH[2], 0], i);
  return d;
};
const VEZES = 1.7; // (a cabeça, em vezes a de sempre: os três pontos inteiros, sem o de baixo cair no peito)
const CAB = 1.745; // (a altura do meio da cabeça, no desenho; ela é bem maior que a de sempre: a graça toda é o ZERO, e ele se lê da boca do tobogã)
export const CAB_CORTA = CAB;
export function makeContadorCorta(o: { origin: THREE.Vector3; u: THREE.Vector3; n: THREE.Vector3; esc: number; dir: 1 | -1 }): ContadorCorta {
  const data = limpa(new Uint8Array(QW * QH * 4));
  const vazia = data.slice();
  const tex = new THREE.DataTexture(data, QW, QH, THREE.RGBAFormat);
  deLonge(tex);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([[QX0, QY0], [QX1, QY0], [QX1, QY1], [QX0, QY1]].flatMap(([x, y]) => o.origin.clone().addScaledVector(o.n, 0.014).addScaledVector(o.u, x * o.esc).setY(o.origin.y + Math.max(0.004, y * o.esc)).toArray()), 3));
  const v0 = 1 + QY0 / (QY1 - QY0);
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, v0, 1, v0, 1, 0, 0, 0], 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.computeVertexNormals();
  const mat = chalkMat(tex);
  mat.color.set(0xe4e6ec);
  mat.emissive.set(0xc8c8c4);
  mat.alphaTest = 0.3;
  mat.fog = false;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;
  // dois desenhos: contando (a mão erguida com os TRÊS dedos dos três pontos, o corpo para o lado dela) e, depois do corte, sem o que contar (os braços caídos, abertos).
  // A mesma semente: o risco que não muda de lugar é o MESMO risco; os dos braços se desfazem em pó e se riscam de novo
  const riscos = (p: Pose) => figure({ ...p, headless: true }, 7).map((s, i) => raster(s, 700 + i, 0.08 + hash(7, i) * 0.12, toPxConta, QW, QH));
  const CONTA: Pose = { ...STAND, arm: [[0.42, 0.62], [1.18, 2.2]], leg: [[0.13, 0.05], [0.16, 0.02]], hand: 3 };
  const corpo = riscos(CONTA);
  const nada = riscos({ ...CONTA, arm: [[0.5, 0.95], [0.5, 0.95]], hand: undefined });
  const chave = (r: RStroke) => r.s.pts.map((p) => p.map((v) => v.toFixed(3)).join()).join('|');
  const [doConta, doNada] = [new Set(corpo.map(chave)), new Set(nada.map(chave))];
  const braco = (r: RStroke) => r.s.part === 'arm' || r.s.part === 'hand'; // (só os braços mudam)
  const novos = nada.filter((r) => braco(r) && !doConta.has(chave(r)));
  const [hx, hy] = toPxConta([STAND.head.dx, CAB]);
  const cabeca = (n: number) => headStrokes(n, 1, 0);
  const CORTE = raster({ pts: [[-0.27, CAB - 0.2], [0.01, CAB + 0.01], [0.33, CAB + 0.2]], kind: 'r', part: 'head', dur: 0.2 }, 977, 0.02, toPxConta, QW, QH);
  const PASSO = 0.03;
  let nasce = Infinity;
  let tc = Infinity;
  let td = Infinity;
  let fim = false;
  const tone = [0, 0, 0];
  const poe = (px: number, py: number, c: number[], k: number) => {
    const [x, y] = [Math.round(px), Math.round(py)];
    if (x < 0 || y < 0 || x >= QW || y >= QH) return;
    const q = (y * QW + x) * 4;
    data[q] = c[0] * k;
    data[q + 1] = c[1] * k;
    data[q + 2] = c[2] * k;
    data[q + 3] = 255;
  };
  const set = (x: number, y: number, c: number[], k = 1) => {
    poe(x, y, c, k);
    poe(x + 1, y, c, k);
    poe(x, y + 1, c, k);
    poe(x + 1, y + 1, c, k);
  };
  // um risco: nasce em `t0`, desfaz-se em pó a partir de `t1`; deitado, cada ponto dele corre para a linha da cabeça e sai da folha pela frente
  const risco = (r: RStroke, t0: number, dur: number, t1: number, now: number, ox = 0, oy = 0, K = 1) => {
    const prog = (now - t0) / dur;
    if (prog <= 0) return;
    for (const p of r.px) {
      if (p.f > prog) continue;
      const m = t1 + p.d * 0.28;
      if (now >= m) {
        const dt = now - m;
        if (p.dust && dt < 0.7) set(ox + p.x * K, oy + p.y * K + Math.round(dt * 13 + dt * dt * 64), DUST, 1 - dt * 0.6);
        continue;
      }
      const w = sm(0.05, 1.2, now - t0 - p.f * dur) * 0.4; // (fica quase fresco: a sala é escura)
      if (p.wear < 0.12 * w) continue;
      pixTone(p, w, tone);
      let [x, y] = [ox + p.x * K, oy + p.y * K];
      if (now > td) {
        const k = (now - td - 0.2 * (Math.abs(y - hy) / QH) - 0.04 * p.d) / 0.3;
        if (k >= 1) continue;
        if (k > 0) {
          y = Math.round(hy + (y - hy) * (1 - k) ** 2);
          x = Math.round(x + o.dir * k * k * 0.95 * PPM);
        }
      }
      set(x, y, tone);
    }
  };
  return {
    mesh,
    get fim() {
      return fim;
    },
    risca(now) {
      nasce = now;
      mesh.visible = true;
    },
    corta(now) {
      tc = now;
    },
    deita(now) {
      td = Math.min(td, now);
    },
    paint(now) {
      if (fim || now < nasce) return;
      if (now > td + 0.75) {
        fim = true;
        mesh.visible = false;
        return;
      }
      data.set(vazia);
      corpo.forEach((r, i) => risco(r, nasce + i * PASSO, 0.1, !braco(r) || doNada.has(chave(r)) ? Infinity : tc + 0.62, now));
      if (now > tc) novos.forEach((r, i) => risco(r, tc + 0.95 + i * 0.05, 0.12, Infinity, now));
      const ini = nasce + corpo.length * PASSO;
      const [cx, cy] = [Math.round(hx) - HEAD_OFF * VEZES, Math.round(hy) - HEAD_OFF * VEZES];
      cabeca(3).forEach((r, i) => risco(r, Math.min(ini + i * 0.06, tc - 0.05), 0.08, tc + 0.36, now, cx, cy, VEZES));
      risco(CORTE, tc, 0.2, tc + 0.4, now);
      if (now < td) cabeca(0).forEach((r) => risco(r, tc + 0.42, 0.32, Infinity, now, cx, cy, VEZES)); // (deitado, o anel é o da ponta da linha)
      tex.needsUpdate = true;
    },
  };
}
// o ANEL sozinho (do mesmo tamanho do da cabeça, na escala `esc`), de frente para +z: o meio dele no meio da placa
export function anelDeGiz(esc: number) {
  const N = HEAD_OFF * 2;
  const data = limpa(new Uint8Array(N * N * 4));
  for (const r of headStrokes(0, 1, 0))
    for (const p of r.px)
      for (const [x, y] of [[p.x, p.y], [p.x + 1, p.y], [p.x, p.y + 1], [p.x + 1, p.y + 1]]) if (x < N && y < N && p.wear > 0.05) data.set([...FRESH.map((v) => v * (0.86 + 0.14 * p.wear)), 255], (y * N + x) * 4);
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  deLonge(tex);
  const mat = chalkMat(tex);
  mat.color.set(0xe4e6ec);
  mat.emissive.set(0xc8c8c4);
  mat.alphaTest = 0.3;
  mat.fog = false;
  mat.side = THREE.DoubleSide;
  return new THREE.Mesh(new THREE.PlaneGeometry((VEZES * N * esc) / PPM, (VEZES * N * esc) / PPM), mat);
}
// a LINHA comprida: `L` metros por `A` de alto (o desenho inteiro; a sala a mostra aos poucos). Os riscos do corpo entram espalhados e se juntam num só. O grão
// está no alfa: subindo o `alphaTest`, ela se desfaz ponto a ponto, em pó
export function linhaDeGiz(L: number, A: number, esc: number) {
  const m = PPM / esc;
  const [W, H] = [Math.round(L * m), Math.round(A * m)];
  const data = limpa(new Uint8Array(W * H * 4));
  const fios = [-0.42, -0.2, 0.14, 0.32].map((d, i) => ({ d, ate: 1.6 + ((i * 2) % 5) * 0.8 + hash(i, 3) * 0.5, s: i * 9.7 }));
  const tras = (x: number, y: number, g: number, k: number) => {
    const [a, b] = [Math.round(x), Math.round(y)];
    if (a < 0 || b < 0 || a >= W || b >= H || hash(a * 1.3 + g, b * 7.1) > k) return;
    const c = 0.84 + 0.16 * hash(a, b * 3);
    data.set([FRESH[0] * c, FRESH[1] * c, FRESH[2] * c, 130 + Math.floor(hash(a * 5.1, b * 2.7) * 125)], (b * W + a) * 4);
  };
  for (let x = 0; x < W; x++) {
    const u = x / m;
    const y0 = H / 2 + (Math.sin(u * 2.1) * 0.05 + Math.sin(u * 5.3) * 0.025) * m;
    // (o giz aperta e alivia, e às vezes pula)
    const aperta = 0.72 + 0.28 * Math.sin(u * 3.7 + Math.sin(u * 1.3) * 2);
    const R = 2 + 1.5 * aperta;
    for (let q = -R; q <= R; q++) tras(x, y0 + q, 1, (Math.abs(q) > R - 1.2 ? 0.55 : 0.98) * (hash(Math.floor(x / 5), 5) < 0.07 ? 0.12 : 1));
    for (const f of fios) {
      const k = u / f.ate;
      if (k >= 1.25) continue;
      const y = y0 + f.d * m * Math.max(0, 1 - k) ** 1.7 * (A / 2 / 0.62) * 0.92;
      for (let q = -1; q <= 1; q++) tras(x, y + q, f.s, q ? 0.5 : 0.9);
    }
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  deLonge(tex);
  const mat = chalkMat(tex);
  mat.color.set(0xe4e6ec);
  mat.emissive.set(0xecece8);
  mat.alphaTest = 0.3;
  mat.fog = false;
  mat.side = THREE.DoubleSide;
  return mat;
}
// o relevo da pedra a partir dos MAPAS DE RELEVO da sala (o `bumpMap` dos materiais dela: a mesma pedra em que a folha está colada). `uv(a, w)`
// diz em que textura e em que ponto dela (em ladrilhos: 1 = a textura inteira) cai cada ponto da folha
export function toothFromBumps(wall: THREE.Texture, floor: THREE.Texture, uv: (a: number, w: number) => [number, number]): (a: number, w: number) => number {
  const read = (t: THREE.Texture) => {
    const cv = t.image as HTMLCanvasElement;
    return { w: cv.width, h: cv.height, d: cv.getContext('2d')!.getImageData(0, 0, cv.width, cv.height).data };
  };
  const Wt = read(wall);
  const Ft = read(floor);
  const fr = (v: number) => v - Math.floor(v);
  return (a, w) => {
    const T = w >= 0 ? Wt : Ft;
    const [u, v] = uv(a, w);
    const tx = Math.min(T.w - 1, Math.floor(fr(u) * T.w));
    const ty = Math.min(T.h - 1, Math.floor((1 - fr(v)) * T.h));
    return T.d[(ty * T.w + tx) * 4] / 255;
  };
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
  const W = walkFrames(stoneTooth(XL, ZC));
  const solto = makeSolto(new THREE.Vector3(-1.5, 0, ZC + 0.3), new THREE.Vector3(0, 0, -1));
  solto.obj.visible = false;
  room.group.add(solto.obj);
  let lastT = -1;
  let ms = 0;
  const base = room.update.bind(room);
  room.update = (dt, t) => {
    base(dt, t);
    const G = globalThis as Record<string, unknown>;
    const C = G.__contador as { t?: number } | undefined;
    // (o giz anda a 24 desenhos por segundo, como a animação feita à mão: repinta e sobe a textura no máximo isso)
    const st = Math.floor((C?.t != null ? C.t : t % W.loop) * 24) / 24;
    const so = !!G.__contadorSolto;
    solto.obj.visible = so;
    sheet.mesh.visible = !so;
    if (so) solto.tick(C?.t != null ? C.t : t);
    if (st === lastT) return;
    lastT = st;
    const t0 = performance.now();
    paintWalk(sheet, W, st);
    ms += (performance.now() - t0 - ms) * 0.1;
    if (import.meta.env.DEV) G.__contadorMs = ms;
  };
  if (import.meta.env.DEV) {
    const G = globalThis as Record<string, unknown>;
    G.__contadorLoop = W.loop;
    G.__contadorPerto = W.perto;
    G.__contadorSheet = () => {
      const cv = document.createElement('canvas');
      cv.width = WCW;
      cv.height = WCH;
      cv.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(sheet.data), WCW, WCH), 0, 0);
      return cv;
    };
    G.__estilo = () => ({
      // (de pé, à altura do olho, de frente para a parede, olhando um pouco para baixo: o chão diante dela e a parede no mesmo quadro)
      anda: { p: [0.55, 1.62, ZC], t: [XL, 0.45, ZC], fov: 58 },
      // (de perto: ele parado, de pé na parede, a 2 m, o braço erguido e o 5 na cabeça)
      perto: { p: [XL + 1.95, 1.0, ZC - 2.2 + 0.45], t: [XL, 0.9, ZC - 2.2 + 0.05], fov: 56 },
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
