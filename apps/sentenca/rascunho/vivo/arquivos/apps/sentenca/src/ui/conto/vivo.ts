// O MURAL VIVO (teste, pedido do Pedro, 22/12: «fazer com que eles tenham vida»): um quadro do mural que se MEXE. A moldura fica parada na parede;
// dentro dela, o desenho é refeito a giz 12 vezes por segundo (o traço treme de um passo para o outro, como na animação à mão). O «zoom» não é da
// câmera: o plano seguinte é outro desenho, maior, na mesma moldura (a ideia do Pedro). Aqui moram o pintor (as formas cheias, que cobrem o que está
// atrás; os traços grossos; o giz mais velho ao longe) e o BONECO articulado (a `figura`), que anda, aponta, corre e se encolhe por ângulos.
// As cenas são funções do tempo: ui/conto/estrelaviva.ts.
import type { Corpo } from './gente';
import type { Relevo } from './relevo';
import { bayer, chaikin, hash, rnd } from '../../scene/chalkdraw';

export const VIVO_FPS = 12;
export type P2 = [number, number];
// uma forma cheia: `k` = quanto de giz (0 = só apaga o que está atrás; 1 = cheio); `t` = o tom (0..3 claro, -1 pó, 4 velho, 5 meio velho, 6 luz de vela, 7 luz fria da estrela, 8 brasa, 9 branco do clarão)
export interface VCheio {
  f: number[][];
  k: number;
  x?: boolean; // sombra: tira grãos do que já está lá (quanto maior `k`, mais escuro)
  v?: boolean; // véu: só os grãos, sem apagar o que está atrás (poeira, fumaça, nuvem fina)
  t?: number;
}
export interface VTraco {
  p: number[][];
  e?: number; // a espessura (unidades; sem ela, 2 px)
  fino?: boolean; // 1 px
  c?: boolean; // curva
  apaga?: boolean; // risca no escuro (o desenho por cima de uma forma cheia)
  t?: number;
  reto?: boolean; // sem o tremor da mão
}
export interface VPonto {
  dot: [number, number, number];
  t?: number;
}
// um corpo em 3D já iluminado (relevo.ts): o pintor só põe o grão do giz
export interface VRelevo {
  rel: Relevo;
  gr?: boolean; // de longe: o mesmo grão das figuras, em vez dos degraus lisos
  t?: number;
}
// (a 3ª história do Contador) O PÓ: uma mancha sem contorno, por uma conta em cada ponto: [quanto cobre o que está atrás 0..1, quanto de giz tem 0..1]. Feita de 4 em
// 4 pixels e alisada
export interface VNevoa {
  nev: (x: number, y: number) => [number, number];
  t?: number;
}
// (a 3ª história) um desenho pixel a pixel (o reflexo dos glifos na água): recebe o pixel e a escala da tela, devolve o tom (-9 = nada)
export interface VQuadro { bx: number; by: number; sc: number; W: number; H: number }
// (`folha`: quem já tem o quadro inteiro pintado dá-o de uma vez, em vez de pixel a pixel)
export type VPix = ((X: number, Y: number, q: VQuadro) => number) & { folha?: (q: VQuadro) => Int8Array };
export type VItem = VCheio | VTraco | VPonto | VRelevo;
export interface VGrupo {
  i: VItem[];
  ferve?: number; // de quantos em quantos passos o traço treme (1 = a cada passo; 0 = nunca)
  t?: number; // o tom mais claro do grupo (4 = velho, longe)
  treme?: number; // o tamanho do tremor da mão (unidades; padrão 0,16)
  dx?: number;
  dy?: number;
  lava?: number; // > 0: segundos desde que a água começou a levar este desenho (só ele: o que está atrás fica)
  esc?: [number, number, number]; // escala em volta de um ponto: [k, x, y]
  nev?: VNevoa[]; // (a 3ª história do Contador) o pó, por cima dos traços deste grupo
  pix?: VPix; // (idem) e o desenho pixel a pixel
}
// um balão de papel com glifos (só na tela cheia, telaviva.ts): as palavras, o meio dele, a boca de quem fala (tudo em unidades do desenho)
export interface VBalao {
  w: string[];
  x: number;
  y: number;
  tx: number;
  ty: number;
  s?: number; // o tamanho (1 = o normal)
  k?: number; // 0..1: nascendo
  n?: number; // quantos glifos já foram ditos
  frio?: boolean; // papel frio (os de longe)
  livre?: boolean; // pode sair da tela (o que voa); os outros ficam sempre inteiros dentro dela
  fio?: number[][]; // (a 3ª história do Contador) o rabicho é uma tira que segue estes pontos, da beira do balão à ponta (solta, ou na boca de alguém)
  some?: (x: number, y: number) => number; // (idem) 0..1: quanto dele o pó esconde neste ponto do desenho
}
export interface VCena {
  g: VGrupo[];
  luz?: number; // o clarão no painel, 0..1
  escuro?: number; // 0..1: a noite some no preto (a queda)
  dia?: number; // 0..1: o mesmo papel, de dia: um pouco mais claro e mais quente (os filmes do Contador: telaviva.ts)
  b?: VBalao[];
}
export type Vivo = (t: number, passo: number) => VCena;

// (o grão do giz de cada pixel, calculado uma vez por tamanho de tela: o tom do traço, −9 = falha; o do cheio; e o limiar do cheio)
interface Grao { W: number; H: number; tr: Int8Array; ch: Int8Array; li: Float32Array; ld: Float32Array; po: Uint8Array }
let GRAO: Grao | null = null;
// (os murais dos créditos, ui/final/mural.ts, pintam cada pessoa numa folha pequena: guardam-se `n` tamanhos; nos filmes, um só)
let GRAOS: Grao[] = [];
let quantosGraos = 1;
export const guardaGraos = (n: number) => { quantosGraos = n; if (n < 2) { GRAOS = []; GRAO = null; } };
const grao = (W: number, H: number) => {
  if (GRAO && GRAO.W === W && GRAO.H === H) return GRAO;
  const ja = GRAOS.find((q) => q.W === W && q.H === H);
  if (ja) return (GRAO = ja);
  const n = W * H;
  const G = { W, H, tr: new Int8Array(n), ch: new Int8Array(n), li: new Float32Array(n), ld: new Float32Array(n), po: new Uint8Array(n) };
  for (let y = 0, i = 0; y < H; y++)
    for (let x = 0; x < W; x++, i++) {
      const h = hash(x * 7 + 3, y * 13 + 1);
      G.tr[i] = h < 0.14 ? -9 : h < 0.3 ? 0 : h < 0.55 ? 1 : h < 0.88 ? 2 : 3;
      const h1 = hash(x * 3 + 1, y * 5 + 2);
      G.ch[i] = h1 < 0.3 ? 0 : h1 < 0.7 ? 1 : 2;
      G.li[i] = bayer(x, y) * 0.6 + h1 * 0.4;
      G.ld[i] = bayer(x, y) * 0.8 + h1 * 0.2;
      const h2 = hash(x * 31, y * 17);
      G.po[i] = h2 < 0.0125 ? 1 : h2 < 0.05 ? 2 : 0;
    }
  if (quantosGraos > 1) GRAOS = [...GRAOS.slice(1 - quantosGraos), G];
  return (GRAO = G);
};

// os degraus do relevo: [quanto de luz, o tom]
const DEG: [number, number][] = [[0, -2], [0.24, 4], [0.45, 5], [0.7, 0], [0.82, 1], [0.92, 2], [1.02, 3], [1.14, 9]];

// ── A TINTA QUE ESCORRE ── a água leva o desenho como leva tinta fresca: em regatos de larguras diferentes, uns antes dos outros, cada linha do desenho
// se estica para baixo (o escuro dos olhos também), clareia, vai virando giz velho e some, de cima para baixo. Nada de colunas apagadas de uma vez.
const NADA = -9;
let FOLHA: Int8Array | null = null;
const onda1 = (x: number, larg: number, s: number) => {
  const a = Math.floor(x / larg);
  const u = x / larg - a;
  const w = u * u * (3 - 2 * u);
  return hash(a * 13 + s, s * 7 + 1) * (1 - w) + hash((a + 1) * 13 + s, s * 7 + 1) * w;
};
const DESBOTA = [-2, 4, 5, 0, 1, 2, 3, 9]; // (do sumido ao branco)
function escorre(fundo: Int8Array, f: Int8Array, W: number, H: number, u: number) {
  const { ld } = grao(W, H);
  const e = H / 360;
  // (onde o desenho começa, em cada coluna)
  for (let x = 0; x < W; x++) {
    let topo = 0;
    while (topo < H && f[topo * W + x] === NADA) topo++;
    const X = x / e;
    const largo = onda1(X, 26, 3);
    const medio = onda1(X, 9, 11);
    const fio = onda1(X, 2.6, 29);
    const m = 0.5 * largo + 0.33 * medio + 0.17 * fio; // (os regatos: os três tamanhos juntos)
    const b = u - 0.55 * (1 - m) - 0.1 * (1 - medio);
    // quanto a coluna já esticou, e até onde o de cima já foi levado
    const est = b <= 0 ? 0 : (0.04 * b + 0.2 * b * b) * (0.62 + 0.7 * m * m);
    const some = topo + H * (-0.3 + 0.07 * medio + 0.05 * fio + Math.max(0, u - 0.1 - 0.35 * (1 - m)) ** 1.35 * (0.36 + 0.2 * m));
    const lado = Math.min(5, est * 3.2) * e;
    for (let y = 0; y < H; y++) {
      const q = y * W + x;
      // (de que altura veio o giz que está aqui agora: quanto mais embaixo, mais ele já desceu)
      const h = (y - topo) / H;
      const src = topo + (h * H) / (1 + est * (0.35 + 1.1 * Math.max(0, h)));
      const sx = Math.round(x + lado * Math.sin((y / e) * 0.045 + largo * 9) * (medio - 0.5));
      if (src < 0 || sx < 0 || sx >= W) continue;
      const v = f[Math.floor(src) * W + sx];
      if (v === NADA) continue;
      // o quanto ele já clareou: a água o leva de cima para baixo, com a beira desfiada pelos regatos
      const d = (y - some) / (H * (0.34 + 0.16 * fio));
      const p = Math.min(1, Math.max(0, d)) * (1 - 0.4 * Math.max(0, Math.min(1, (u - 0.3) / 1.8)));
      if (p >= 0.995) {
        fundo[q] = v;
        continue;
      }
      // (o escuro também é tinta: some no mesmo passo)
      if (v === -2) {
        if (ld[q] < p * 1.05) fundo[q] = -2;
        continue;
      }
      const g = DESBOTA.indexOf(v);
      const n = (g < 0 ? 3 : g) * p + ld[q] - 0.5;
      const t = DESBOTA[Math.max(0, Math.min(7, Math.round(n)))];
      if (t === -2 ? ld[q] < p * 0.8 : true) fundo[q] = t;
    }
    // a gota na ponta do regato: a água acumulada, clara, que desce na frente e deixa um fio
    if (b > 0.12 && b < 2.1 && fio > 0.8 && x % 3 === 0) {
      const y0 = topo + H * (0.1 + 0.9 * ((b * (0.34 + 0.5 * m) + medio * 0.6) % 1));
      for (let k = -9; k <= 1; k++) {
        const y = Math.round(y0 + k * e * 1.6);
        if (y < 0 || y >= H) continue;
        const q = y * W + x;
        if (f[q] !== NADA || k > -4) fundo[q] = k > -2 ? 9 : k > -5 ? 2 : 5;
      }
    }
  }
}

export function pintaVivo(tone: Int8Array, W: number, H: number, cena: VCena, q: { bx: number; by: number; sc: number; cheia?: boolean }, passo: number, vazio = -2) {
  const { bx, by, sc } = q;
  tone.fill(vazio);
  // (o desenho não passa por cima da moldura)
  // (`cheia`: sem moldura, a tela inteira)
  const X0 = q.cheia ? 0 : Math.max(0, Math.round(bx + 3.8 * sc));
  const X1 = q.cheia ? W : Math.min(W, Math.round(bx + 116.2 * sc));
  const Y0 = q.cheia ? 0 : Math.max(0, Math.round(by + 3.3 * sc));
  const Y1 = q.cheia ? H : Math.min(H, Math.round(by + 46.7 * sc));
  const { tr, ch, li, ld, po } = grao(W, H);
  let gi = 0;
  const fundo = tone;
  for (const gr of cena.g) {
    gi++;
    // (o desenho que se desfaz é pintado à parte, e depois escorre por cima do que já está na tela)
    const la = (gr.lava ?? 0) > 0;
    if (la) {
      if (!FOLHA || FOLHA.length !== W * H) FOLHA = new Int8Array(W * H);
      FOLHA.fill(NADA);
    }
    tone = la ? FOLHA! : fundo;
    const fv = gr.ferve ?? 1;
    const r = rnd(gi * 7919 + (fv ? Math.floor(passo / fv) % 4 : 0) * 104729 + 17);
    const J = gr.treme ?? 0.16;
    const E = gr.esc;
    const px = (x: number, y: number, j: number): number[] => {
      if (E) {
        x = E[1] + (x - E[1]) * E[0];
        y = E[2] + (y - E[2]) * E[0];
      }
      return [bx + (x + (gr.dx ?? 0) + (r() - 0.5) * j) * sc, by + (y + (gr.dy ?? 0) + (r() - 0.5) * j) * sc];
    };
    const tom = (k: number, t?: number) => {
      const m = t ?? gr.t;
      return m === undefined ? k : m > 3 || m === -1 ? m : Math.min(k, m);
    };
    const poe = (x: number, y: number, v: number) => {
      if (x < X0 || y < Y0 || x >= X1 || y >= Y1) return;
      tone[y * W + x] = v;
    };
    for (let ii = 0; ii < gr.i.length; ii++) {
      const it = gr.i[ii];
      if ('f' in it) {
        // (apagar e logo depois encher a mesma forma: o cheio já apaga)
        const nx = gr.i[ii + 1];
        if (it.k === 0 && nx && 'f' in nx && nx.f === it.f && nx.k > 0 && !nx.v && !nx.x) continue;
        const pts = it.f.map(([x, y]) => px(x, y, 0));
        const TF = [tom(0, it.t), tom(1, it.t), tom(2, it.t)];
        let a = 1e9;
        let b = -1e9;
        let c = 1e9;
        let d = -1e9;
        for (const p of pts) {
          a = Math.min(a, p[1]);
          b = Math.max(b, p[1]);
          c = Math.min(c, p[0]);
          d = Math.max(d, p[0]);
        }
        if (d < X0 - 1 || c > X1 + 1) continue; // (cai toda fora da tela, para um dos lados)
        for (let y = Math.max(Y0, Math.floor(a)); y <= Math.min(Y1 - 1, Math.ceil(b)); y++) {
          const xs: number[] = [];
          const yy = y + 0.5;
          for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const [xi, yi] = pts[i];
            const [xj, yj] = pts[j];
            if (yi > yy !== yj > yy) xs.push(xi + ((yy - yi) / (yj - yi)) * (xj - xi));
          }
          if (xs.length !== 2) xs.sort((m, n) => m - n);
          else if (xs[0] > xs[1]) [xs[0], xs[1]] = [xs[1], xs[0]];
          for (let i = 0; i + 1 < xs.length; i += 2) {
            // (o giz deitado: cheio de grão, nunca chapado)
            const x0 = Math.max(X0, Math.round(xs[i]));
            const f = Math.min(X1, Math.round(xs[i + 1])) + y * W;
            const k = it.k;
            let j = y * W + x0;
            if (it.x) {
              for (; j < f; j++) if (li[j] < k) tone[j] = -2;
            } else if (it.v) {
              if (k > 0) for (; j < f; j++) if (li[j] < k) tone[j] = TF[ch[j]];
            } else if (k > 0) for (; j < f; j++) tone[j] = li[j] < k ? TF[ch[j]] : -2;
            else if (f > j) tone.fill(-2, j, f);
          }
        }
        continue;
      }
      if ('rel' in it) {
        const R = it.rel;
        const e = E ? E[0] : 1;
        const [ax, ay] = px(R.x, R.y, 0);
        const m = R.r / (sc * e);
        const TF = [tom(0, it.t), tom(1, it.t), tom(2, it.t)];
        for (let y = Math.max(Y0, Math.floor(ay)); y < Math.min(Y1, ay + R.H / m); y++) {
          const v = Math.floor((y + 0.5 - ay) * m);
          if (v < 0 || v >= R.H) continue;
          for (let x = Math.max(X0, Math.floor(ax)); x < Math.min(X1, ax + R.W / m); x++) {
            const u = Math.floor((x + 0.5 - ax) * m);
            if (u < 0 || u >= R.W) continue;
            const q = v * R.W + u;
            const k = R.k[q];
            if (k < 0) continue;
            const j = y * W + x;
            if (it.gr) {
              tone[j] = li[j] < k * 0.97 ? TF[ch[j]] : -2;
              continue;
            }
            // (do escuro ao branco em degraus de giz, cada um misturado com o seguinte: a sombra é lisa, sem buracos pretos no claro)
            const g = tr[j] === -9 && li[j] > 0.8 ? k - 0.22 : k; // (e umas falhas do giz)
            let a = 0;
            while (a < DEG.length - 2 && g > DEG[a + 1][0]) a++;
            const m2 = (g - DEG[a][0]) / (DEG[a + 1][0] - DEG[a][0]);
            const v2 = DEG[ld[j] < m2 ? a + 1 : a][1];
            tone[j] = v2 >= 0 && v2 < 4 && it.t !== undefined ? TF[ch[j]] : v2;
          }
        }
        continue;
      }
      if ('dot' in it) {
        const [cx, cy] = px(it.dot[0], it.dot[1], 0);
        const R = Math.max(0.7, it.dot[2] * (E ? E[0] : 1) * sc);
        for (let yy = Math.floor(cy - R); yy <= Math.ceil(cy + R); yy++)
          for (let xx = Math.floor(cx - R); xx <= Math.ceil(cx + R); xx++)
            if ((xx - cx) ** 2 + (yy - cy) ** 2 <= R * R + 0.35 && hash(xx * 5 + 1, yy * 9 + 2) > 0.06) poe(xx, yy, tom(2, it.t));
        continue;
      }
      const j = it.reto ? 0 : J;
      let pts = it.p.map(([x, y]) => px(x, y, j));
      if (it.c && pts.length > 2) pts = chaikin(pts);
      const size = it.fino ? 1 : it.e ? Math.max(1, Math.round(it.e * (E ? E[0] : 1) * sc)) : 2;
      const TT = it.apaga ? [-2, -2, -2, -2] : [tom(0, it.t), tom(1, it.t), tom(2, it.t), tom(3, it.t)];
      const TP = it.apaga ? -9 : tom(-1, it.t);
      let L = 0;
      for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      let acc = 0;
      const st = size > 4 ? 1 : 0.5;
      let ax = -1e9;
      let ay = 0;
      let as = 0;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1];
        const [x1, y1] = pts[i];
        const l = Math.hypot(x1 - x0, y1 - y0);
        // (só o pedaço que cai na tela: de perto, uma parede inteira passa por fora dela)
        let u0 = 0;
        let u1 = 1;
        for (const [a, b, lo, hi] of [[x0, x1, X0 - size - 1, X1 + size], [y0, y1, Y0 - size - 1, Y1 + size]]) {
          if (Math.abs(b - a) < 1e-9) {
            if (a < lo || a > hi) u1 = -1;
            continue;
          }
          const p = (lo - a) / (b - a);
          const q = (hi - a) / (b - a);
          u0 = Math.max(u0, Math.min(p, q));
          u1 = Math.min(u1, Math.max(p, q));
        }
        if (u1 < u0) {
          acc += l;
          continue;
        }
        for (let d = Math.ceil((u0 * l) / st) * st; d <= u1 * l + 1e-6; d += st) {
          const u = d / (l || 1);
          const f = (acc + d) / (L || 1);
          const s = size > 1 && size < 4 && (f < 0.05 || f > 0.95) ? size - 1 : size;
          const xa = Math.round(x0 + (x1 - x0) * u - s / 2);
          const ya = Math.round(y0 + (y1 - y0) * u - s / 2);
          if (xa === ax && ya === ay && s === as) continue; // (o mesmo ponto do passo anterior: já está pintado)
          ax = xa;
          ay = ya;
          as = s;
          for (let yy = Math.max(Y0, ya); yy < ya + s && yy < Y1; yy++)
            for (let xx = Math.max(X0, xa); xx < xa + s && xx < X1; xx++) {
              const j = yy * W + xx;
              const k = tr[j];
              if (k > -9) tone[j] = TT[k];
            }
          // (um grão de pó solto, ao lado do traço)
          if (TP > -9 && xa >= X0 + 2 && ya >= Y0 + 1 && xa < X1 - s - 2 && ya < Y1 - s - 1 && po[ya * W + xa]) tone[(po[ya * W + xa] === 1 ? ya + s : ya - 1) * W + xa + s + 1] = TP;
        }
        acc += l;
      }
    }
    // (só na 3ª história: o pó e o reflexo, por cima do que o grupo já tem)
    for (const it of gr.nev ?? []) {
      const P = 4;
      const nw = Math.ceil((X1 - X0) / P) + 1;
      const nh = Math.ceil((Y1 - Y0) / P) + 1;
      const A = new Float32Array(nw * nh);
      const B = new Float32Array(nw * nh);
      for (let b = 0; b < nh; b++) for (let a = 0; a < nw; a++) {
        const [m, n] = it.nev((X0 + a * P - bx) / sc - (gr.dx ?? 0), (Y0 + b * P - by) / sc - (gr.dy ?? 0));
        A[b * nw + a] = m;
        B[b * nw + a] = n;
      }
      const TF = [tom(0, it.t), tom(1, it.t), tom(2, it.t)];
      for (let y = Y0; y < Y1; y++) {
        const b = Math.floor((y - Y0) / P) * nw;
        const v = ((y - Y0) % P) / P;
        for (let a = 0; a < nw - 1; a++) {
          const q = b + a;
          const c0 = A[q] * (1 - v) + A[q + nw] * v;
          const c1 = A[q + 1] * (1 - v) + A[q + nw + 1] * v;
          if (c0 <= 0 && c1 <= 0) continue;
          const g0 = B[q] * (1 - v) + B[q + nw] * v;
          const g1 = B[q + 1] * (1 - v) + B[q + nw + 1] * v;
          for (let k = 0, j = y * W + X0 + a * P; k < P && X0 + a * P + k < X1; k++, j++) {
            const u = k / P;
            if (ld[j] < c0 + (c1 - c0) * u) tone[j] = ld[j] * 0.94 + 0.06 * li[j] < g0 + (g1 - g0) * u ? TF[ch[j]] : -2;
          }
        }
      }
    }
    if (gr.pix) {
      const Q = { bx, by, sc, W, H };
      const F = gr.pix.folha?.(Q);
      if (F) {
        for (let y = Y0; y < Y1; y++) for (let j = y * W + X0, f = y * W + X1; j < f; j++) if (F[j] !== NADA) tone[j] = F[j];
      } else
      for (let y = Y0; y < Y1; y++)
        for (let x = X0; x < X1; x++) {
          const v = gr.pix(x, y, Q);
          if (v !== NADA) tone[y * W + x] = v;
        }
    }
    if (la) escorre(fundo, FOLHA!, W, H, gr.lava!);
  }
}

// (a 4ª história) o que não se mexe pinta-se UMA vez, numa folha à parte, e depois só se copia (com o que apaga e o que é transparente): a cidade de fundo, a gente parada
const FOLHAS = new Map<string, { W: number; H: number; D: Int8Array }>();
export const congela = (chave: string, g: () => VGrupo[]): VPix => {
  let D: Int8Array | null = null;
  return (X, Y, Q) => {
    if (!D) {
      let f = FOLHAS.get(chave);
      if (!f || f.W !== Q.W || f.H !== Q.H) {
        f = { W: Q.W, H: Q.H, D: new Int8Array(Q.W * Q.H) };
        pintaVivo(f.D, Q.W, Q.H, { g: g() }, { bx: Q.bx, by: Q.by, sc: Q.sc, cheia: true }, 0, NADA);
        FOLHAS.set(chave, f);
      }
      D = f.D;
    }
    return D[Y * Q.W + X];
  };
};

// (idem) uma camada que se mexe devagar (a gente ao fundo): repinta-se só quando `n` muda; o resto do tempo, copia-se. Cada camada guarda só a última folha
const CAMADAS = new Map<string, { n: number; W: number; H: number; D: Int8Array }>();
export const camada = (chave: string, n: number, g: () => VGrupo[]): VPix => {
  let D: Int8Array | null = null;
  const pix: VPix = (X, Y, Q) => {
    if (!D) {
      let f = CAMADAS.get(chave);
      if (!f || f.n !== n || f.W !== Q.W || f.H !== Q.H) {
        f = { n, W: Q.W, H: Q.H, D: f && f.W === Q.W && f.H === Q.H ? f.D : new Int8Array(Q.W * Q.H) };
        pintaVivo(f.D, Q.W, Q.H, { g: g() }, { bx: Q.bx, by: Q.by, sc: Q.sc, cheia: true }, n, NADA);
        CAMADAS.set(chave, f);
      }
      D = f.D;
    }
    return D[Y * Q.W + X];
  };
  pix.folha = (Q) => (pix(0, 0, Q), D!);
  return pix;
};

// o desenho sendo RISCADO: só a parte `u` (0..1) dele, na ordem (do fundo para a frente), pelo comprimento dos traços
export function riscando(c: VCena, u: number): VCena {
  if (u >= 1) return c;
  const peso = (i: VItem) => ('p' in i ? 1.5 + i.p.reduce((a, q, k) => a + (k ? Math.hypot(q[0] - i.p[k - 1][0], q[1] - i.p[k - 1][1]) : 0), 0) : 'f' in i ? 0.6 : 1.2);
  let resta = c.g.reduce((a, g) => a + g.i.reduce((b, i) => b + Math.min(40, peso(i)), 0), 0) * Math.max(0, u);
  const g: VGrupo[] = [];
  for (const x of c.g) {
    const i: VItem[] = [];
    for (const it of x.i) {
      if (resta <= 0) break;
      const w = Math.min(40, peso(it));
      if (w > resta && 'p' in it) {
        const n = Math.max(2, Math.ceil((it.p.length * resta) / w));
        const a = it.p.slice(0, n);
        if (it.p.length === 2) a[1] = [mix(a[0][0], a[1][0], resta / w), mix(a[0][1], a[1][1], resta / w)];
        i.push({ ...it, p: a });
      } else i.push(it);
      resta -= w;
    }
    g.push({ ...x, i });
    if (resta <= 0) break;
  }
  return { ...c, g };
}

// o relógio do plano de agora (a tela o acerta a cada quadro): a respiração, o piscar e o balanço de quem está parado saem daqui (gente.ts)
export const HORA = { t: 0 };

// ── as contas do movimento ──
export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
export const suave = (u: number) => ((u = cl(u)), u * u * (3 - 2 * u));
export const de = (t: number, a: number, b: number) => suave((t - a) / (b - a)); // de a até b, 0 → 1 suave
export const salta = (t: number, a: number, b: number) => {
  // (chega passando um pouco do ponto e volta: a antecipação e o repique da animação à mão)
  const u = cl((t - a) / (b - a));
  return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;
};
export const roda = (cx: number, cy: number, r: number, n = 14, ry = r): number[][] => Array.from({ length: n + 1 }, (_, i) => [cx + Math.sin((i / n) * Math.PI * 2) * r, cy - Math.cos((i / n) * Math.PI * 2) * ry]);

// ── O BONECO ── os ângulos são do mundo: 0 = para baixo, positivo = para a direita, 180 = para cima
export interface Pose {
  le: [number, number]; // a perna esquerda (a coxa e a canela)
  ld: [number, number];
  be: [number, number]; // o braço esquerdo
  bd: [number, number];
  inc?: number; // a inclinação do corpo (graus, + = para a direita)
  cab?: number; // a da cabeça, por cima da do corpo
}
export const EM_PE: Pose = { le: [-6, -3], ld: [6, 3], be: [-14, -6], bd: [14, 6] };
export const mistura = (a: Pose, b: Pose, u: number): Pose => {
  const d = (p: [number, number], q: [number, number]): [number, number] => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
  return { le: d(a.le, b.le), ld: d(a.ld, b.ld), be: d(a.be, b.be), bd: d(a.bd, b.bd), inc: mix(a.inc ?? 0, b.inc ?? 0, u), cab: mix(a.cab ?? 0, b.cab ?? 0, u) };
};
// o passo: `f` = a fase (radianos), `dir` = para onde anda, `corre` 0..1
export const andando = (f: number, dir: number, corre = 0): Pose => {
  const A = mix(24, 44, corre);
  const perna = (ph: number): [number, number] => {
    const c = A * Math.sin(ph);
    return [dir * c, dir * (c - mix(34, 78, corre) * Math.max(0, Math.cos(ph)) - 4)];
  };
  const braco = (ph: number): [number, number] => {
    const c = -A * 0.85 * Math.sin(ph);
    return [dir * c, dir * (c + mix(14, 70, corre))];
  };
  return { le: perna(f), ld: perna(f + Math.PI), be: braco(f), bd: braco(f + Math.PI), inc: dir * mix(3, 15, corre), cab: 0 };
};
export interface Roupa {
  saia?: number; // o comprimento do pano abaixo do quadril (fração da altura; 0,06 = túnica curta; 0,24 = comprida)
  cabelo?: 'coque' | 'solto' | 'curto' | 'pano' | 'tranca';
  coqueAlto?: boolean; // o coque no alto da cabeça também de lado e de costas (a criança da 3ª história do Contador)
  manta?: boolean; // uma manta listrada nos ombros (o da manta, na 3ª história)
  pasmo?: number; // 0..1: a boca aberta, as sobrancelhas no alto
  listras?: number; // riscos no pano
  jarro?: boolean; // um jarro na cabeça
  crianca?: boolean;
  vento?: number; // para onde o pano e o cabelo voam (−1..1), já com a ondulação
  cheio?: number; // quanto o pano é cheio de giz
  pegaE?: number[]; // a mão esquerda vai até este ponto (unidades do desenho; o 3º número, 1 ou -1, é o lado do cotovelo)
  pegaD?: number[];
  chora?: number; // 0..1: os olhos se fecham
  cochicha?: number; // 0..1: a mão em concha ao lado da boca (de lado, `rosto` 1 ou −1)
  faixa?: boolean; // uma faixa de pano na testa, com dentes, e duas pontas soltas atrás (só o menino dos filmes do Contador)
  dedoE?: boolean; // esta mão APONTA: o indicador esticado, os outros dobrados
  dedoD?: boolean;
  semMaoE?: boolean; // o braço para no pulso (a mão é desenhada por quem chama)
  cabeca?: number; // a cabeça maior (1 = a de sempre): a criança vista de perto
  cotE?: number[]; // (com `pegaE`) o cotovelo fica exatamente aqui: o braço encurtado, visto de frente
  cotD?: number[];
  maoE?: ((d: number) => number[][])[]; // a mão feita por quem chama, na mesma massa do braço ([] = sem mão: está atrás de alguma coisa)
  maoD?: ((d: number) => number[][])[];
  ri?: number; // 0..1: ri (a boca aberta, os olhos apertados)
  pisca1?: -1 | 1; // de frente: só este olho fechado
  aberta?: boolean; // de perto: as mãos espalmadas, os dedos separados
  sobe?: number; // −1..1, de frente: a cabeça se ergue (1 = olha para o alto, −1 = para baixo, para as mãos de alguém); sem isto, a de sempre (a 4ª história do Contador)
  cotovelo?: boolean; // o cotovelo redondo, quando o braço se dobra muito; (idem)
  trancaAtras?: boolean; // de frente e de perto: a trança sai de trás do pescoço, e não da face; (idem)
  mantaCaida?: boolean; // de lado e de perto: a manta cai redonda do ombro de trás, sem quina; (idem)
  yaw?: number; // para onde a CABEÇA olha, em graus (0 = para nós, 90 = a direita, −90 = a esquerda, 180 = de costas): roda com continuidade; manda no lugar de `vira`; (idem)
  olhar?: [number, number]; // de frente: as meninas dos olhos vão para o lado e para baixo (−1..1), com o branco à vista; (idem)
  pontas?: number; // 0..1: na ponta dos pés; (idem)
  dentes?: boolean; // de frente, com `ri`: o sorriso de orelha a orelha, os dentes todos; (idem)
  semPiscar?: boolean; // (idem)
  vira?: -1 | 0 | 1 | 2; // só a cabeça olha para este lado; o corpo fica como `rosto` diz (olhar por cima do ombro); (idem)
  soBracos?: boolean; // só os braços (o corpo está atrás de uma mesa, e as mãos por cima dela); (idem)
  ombros?: number; // os ombros mais juntos (0,5 = o corpo de lado a valer); (a 5ª história do Contador)
  coleta?: (c: Corpo) => void; // entrega as partes do corpo a quem as quer vestir por cima (o manto), em vez de só as desenhar; (idem)
  barba?: boolean; // a barba curta, escura (o vizinho, na 2ª história do Contador)
  serio?: boolean; // de frente: a boca reta e apertada, as sobrancelhas baixas (concentrado, preocupado)
  rosto?: -1 | 0 | 1 | 2; // de perto: para onde olha (−1 esquerda, 0 para nós, 1 direita, 2 de costas); sem isto, a cabeça cheia (de longe)
}
// (o desenho do corpo mora em gente.ts)
export { figura } from './gente';
