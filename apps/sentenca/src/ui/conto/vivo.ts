// O MURAL VIVO (teste, pedido do Pedro, 22/12: «fazer com que eles tenham vida»): um quadro do mural que se MEXE. A moldura fica parada na parede;
// dentro dela, o desenho é refeito a giz 12 vezes por segundo (o traço treme de um passo para o outro, como na animação à mão). O «zoom» não é da
// câmera: o plano seguinte é outro desenho, maior, na mesma moldura (a ideia do Pedro). Aqui moram o pintor (as formas cheias, que cobrem o que está
// atrás; os traços grossos; o giz mais velho ao longe) e o BONECO articulado (a `figura`), que anda, aponta, corre e se encolhe por ângulos.
// As cenas são funções do tempo: ui/conto/estrelaviva.ts.
import { bayer, chaikin, hash, rnd } from '../../scene/chalkdraw';

export const VIVO_FPS = 12;
export type P2 = [number, number];
// uma forma cheia: `k` = quanto de giz (0 = só apaga o que está atrás; 1 = cheio); `t` = o tom (0..3 claro, -1 pó, 4 velho, 5 meio velho, 6 luz de vela, 7 luz fria da estrela, 8 brasa, 9 branco do clarão)
export interface VCheio {
  f: number[][];
  k: number;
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
export type VItem = VCheio | VTraco | VPonto;
export interface VGrupo {
  i: VItem[];
  ferve?: number; // de quantos em quantos passos o traço treme (1 = a cada passo; 0 = nunca)
  t?: number; // o tom mais claro do grupo (4 = velho, longe)
  treme?: number; // o tamanho do tremor da mão (unidades; padrão 0,16)
  dx?: number;
  dy?: number;
  esc?: [number, number, number]; // escala em volta de um ponto: [k, x, y]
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
}
export interface VCena {
  g: VGrupo[];
  luz?: number; // o clarão no painel, 0..1
  escuro?: number; // 0..1: a noite some no preto (a queda)
  b?: VBalao[];
}
export type Vivo = (t: number, passo: number) => VCena;

// (o grão do giz de cada pixel, calculado uma vez por tamanho de tela: o tom do traço, −9 = falha; o do cheio; e o limiar do cheio)
let GRAO: { W: number; H: number; tr: Int8Array; ch: Int8Array; li: Float32Array; po: Uint8Array } | null = null;
const grao = (W: number, H: number) => {
  if (GRAO && GRAO.W === W && GRAO.H === H) return GRAO;
  const n = W * H;
  const G = { W, H, tr: new Int8Array(n), ch: new Int8Array(n), li: new Float32Array(n), po: new Uint8Array(n) };
  for (let y = 0, i = 0; y < H; y++)
    for (let x = 0; x < W; x++, i++) {
      const h = hash(x * 7 + 3, y * 13 + 1);
      G.tr[i] = h < 0.14 ? -9 : h < 0.3 ? 0 : h < 0.55 ? 1 : h < 0.88 ? 2 : 3;
      const h1 = hash(x * 3 + 1, y * 5 + 2);
      G.ch[i] = h1 < 0.3 ? 0 : h1 < 0.7 ? 1 : 2;
      G.li[i] = bayer(x, y) * 0.6 + h1 * 0.4;
      const h2 = hash(x * 31, y * 17);
      G.po[i] = h2 < 0.0125 ? 1 : h2 < 0.05 ? 2 : 0;
    }
  return (GRAO = G);
};

export function pintaVivo(tone: Int8Array, W: number, H: number, cena: VCena, q: { bx: number; by: number; sc: number; cheia?: boolean }, passo: number) {
  const { bx, by, sc } = q;
  tone.fill(-2);
  // (o desenho não passa por cima da moldura)
  // (`cheia`: sem moldura, a tela inteira)
  const X0 = q.cheia ? 0 : Math.max(0, Math.round(bx + 3.8 * sc));
  const X1 = q.cheia ? W : Math.min(W, Math.round(bx + 116.2 * sc));
  const Y0 = q.cheia ? 0 : Math.max(0, Math.round(by + 3.3 * sc));
  const Y1 = q.cheia ? H : Math.min(H, Math.round(by + 46.7 * sc));
  const { tr, ch, li, po } = grao(W, H);
  let gi = 0;
  for (const gr of cena.g) {
    gi++;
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
    for (const it of gr.i) {
      if ('f' in it) {
        const pts = it.f.map(([x, y]) => px(x, y, 0));
        const TF = [tom(0, it.t), tom(1, it.t), tom(2, it.t)];
        let a = 1e9;
        let b = -1e9;
        for (const p of pts) {
          a = Math.min(a, p[1]);
          b = Math.max(b, p[1]);
        }
        for (let y = Math.max(Y0, Math.floor(a)); y <= Math.min(Y1 - 1, Math.ceil(b)); y++) {
          const xs: number[] = [];
          const yy = y + 0.5;
          for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const [xi, yi] = pts[i];
            const [xj, yj] = pts[j];
            if (yi > yy !== yj > yy) xs.push(xi + ((yy - yi) / (yj - yi)) * (xj - xi));
          }
          xs.sort((m, n) => m - n);
          for (let i = 0; i + 1 < xs.length; i += 2)
{
              // (o giz deitado: cheio de grão, nunca chapado)
              const f = Math.min(X1, Math.round(xs[i + 1]));
              for (let x = Math.max(X0, Math.round(xs[i])), j = y * W + x; x < f; x++, j++) if (it.k > 0 && li[j] < it.k) tone[j] = TF[ch[j]]; else if (!it.v) tone[j] = -2;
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
  }
}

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
const G = Math.PI / 180;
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
  cabelo?: 'coque' | 'solto' | 'curto' | 'pano';
  listras?: number; // riscos no pano
  jarro?: boolean; // um jarro na cabeça
  crianca?: boolean;
  vento?: number; // para onde o pano e o cabelo voam (−1..1), já com a ondulação
  cheio?: number; // quanto o pano é cheio de giz
  rosto?: -1 | 0 | 1 | 2; // de perto: para onde olha (−1 esquerda, 0 para nós, 1 direita, 2 de costas); sem isto, a cabeça cheia (de longe)
}
export function figura(x: number, gy: number, h: number, p: Pose, o: Roupa = {}, maos?: number[][]): VItem[] {
  const di = (a: number, l: number): P2 => [Math.sin(a * G) * l, Math.cos(a * G) * l];
  const so = (a: number[], b: number[]): P2 => [a[0] + b[0], a[1] + b[1]];
  const k = o.crianca ? 0.86 : 1;
  const c1 = 0.235 * h * k;
  const c2 = 0.225 * h * k;
  const R = (o.crianca ? 0.125 : 0.088) * h;
  const E = 0.036 * h;
  const perna = (q: [number, number], lado: number) => {
    const a: P2 = [lado * 0.035 * h, 0];
    const j = so(a, di(q[0], c1));
    return [a, j, so(j, di(q[1], c2))];
  };
  const L = perna(p.le, -1);
  const D = perna(p.ld, 1);
  const alt = Math.max(L[2][1], D[2][1]); // (o pé mais baixo encosta no chão: o corpo sobe e desce sozinho)
  const w = (q: number[]): P2 => [x + q[0], gy - alt + q[1]];
  const inc = p.inc ?? 0;
  const gira = (q: number[], a: number): P2 => [q[0] * Math.cos(a * G) - q[1] * Math.sin(a * G), q[0] * Math.sin(a * G) + q[1] * Math.cos(a * G)];
  const tr = (0.315 * h) * (o.crianca ? 0.9 : 1);
  const sh = 0.115 * h;
  const oE = gira([-sh, -tr], inc);
  const oD = gira([sh, -tr], inc);
  const pe = p.cab ?? 0;
  const cb = so(gira([0, -tr - 0.035 * h], inc), gira([0, -R * 1.05], inc + pe));
  const v = o.vento ?? 0;
  const s = o.saia ?? 0.06;
  // o pano: os ombros, a cintura, a barra (que acompanha as pernas e o vento)
  const lag = v * 0.1 * h;
  const abre = 0.075 * h + s * 0.32 * h;
  const mx = (L[1][0] + D[1][0]) * 0.25;
  const bE: P2 = [Math.min(-abre, L[1][0] * 0.9 * Math.min(1, s * 5)) + mx + lag, s * h];
  const bD: P2 = [Math.max(abre, D[1][0] * 0.9 * Math.min(1, s * 5)) + mx + lag, s * h];
  const cE = gira([-0.055 * h, -tr * 0.36], inc);
  const cD = gira([0.055 * h, -tr * 0.36], inc);
  const pano = [oE, oD, cD, bD, [(bE[0] + bD[0]) / 2 + lag * 0.3, s * h + 0.015 * h], bE, cE].map(w);
  const braco = (o0: P2, q: [number, number]): VItem => {
    const j = so(o0, di(q[0], 0.19 * h));
    return { p: [o0, j, so(j, di(q[1], 0.185 * h))].map(w), e: E };
  };
  const pernaI = (q: number[][], q2: number): VItem => ({ p: [...q, so(q[2], [Math.sign(q2 || 1) * 0.045 * h, 0])].map(w), e: E * 1.1 });
  const out: VItem[] = [];
  const pes = inc > 2 ? 1 : inc < -2 ? -1 : 0;
  out.push(pernaI(L, pes || -1), pernaI(D, pes || 1));
  // o cabelo solto vai atrás
  const [hx, hy] = w(cb);
  if (o.cabelo === 'solto') for (let i = -1; i <= 1; i++) out.push({ p: [[hx + i * R * 0.5, hy - R * 0.4], [hx + i * R * 0.7 + v * R * 1.1, hy + R * 0.9], [hx + i * R * 0.7 + v * R * 2.6, hy + R * (2 - Math.abs(v) * 0.7)]], c: true, e: E * 0.8 });
  out.push({ f: pano, k: 0 }, { f: pano, k: o.cheio ?? 0.62 });
  out.push({ p: [...pano, pano[0]], e: E * 0.55 });
  for (let i = 1; i <= (o.listras ?? 0); i++) {
    const u = 0.5 + (i / ((o.listras ?? 0) + 1)) * 0.5;
    const a = [mix(cE[0], bE[0], u), mix(cE[1], bE[1], u)];
    const b = [mix(cD[0], bD[0], u), mix(cD[1], bD[1], u)];
    out.push({ p: [a, b].map(w), e: Math.max(0.28, E * 0.5), apaga: true });
  }
  const bs = [braco(oE, p.be), braco(oD, p.bd)] as VTraco[];
  if (maos) maos.push(bs[0].p[2], bs[1].p[2]); // (onde as mãos estão: quem segura uma corda)
  out.push(...bs);
  out.push({ p: [w(gira([0, -tr], inc)), [hx, hy]], e: E });
  out.push({ f: roda(hx, hy, R * 1.22, 12), k: 0 });
  if (h > 14 && o.rosto === 2) {
    const cc = roda(hx, hy, R * 1.08, 18, R * 1.14);
    out.push({ f: cc, k: 0.16, t: 0 }, { p: cc, e: E * 0.42 });
    for (const m of [-0.75, -0.3, 0.2, 0.7]) out.push({ p: [[hx + m * 0.3 * R, hy - 1.05 * R], [hx + m * 1.1 * R, hy - 0.1 * R], [hx + m * R, hy + 0.85 * R]], c: true, fino: true });
  } else if (h > 14 && o.rosto !== undefined) {
    // (de perto: o rosto é claro e o cabelo é escuro, riscado de fios; só dois risquinhos de olho, sem expressão nenhuma. Nunca o contrário: o rosto
    // escuro dentro de um claro lia como capuz, e ninguém aqui usa capuz)
    const l = o.rosto as -1 | 0 | 1;
    const a = pe * G;
    const at = (px: number, py: number): number[] => [hx + (px * Math.cos(a) - py * Math.sin(a)) * R, hy + (px * Math.sin(a) + py * Math.cos(a)) * R];
    out.push({ f: roda(hx, hy, R, 18), k: 0.9 });
    if (l) out.push({ f: [at(0.9 * l, -0.16), at(1.22 * l, 0.16), at(0.86 * l, 0.3)], k: 0.9 });
    const cab = l === 0 ? [[-1.1, 0.5], [-1.14, -0.35], [-0.8, -0.98], [0, -1.22], [0.8, -0.98], [1.14, -0.35], [1.1, 0.5], [0.86, 0.1], [0.72, -0.34], [0.1, -0.5], [-0.62, -0.36], [-0.86, 0.1]] : [[0.86 * l, -0.5], [0.5 * l, -1.02], [-0.2 * l, -1.2], [-0.9 * l, -0.86], [-1.18 * l, -0.1], [-1.0 * l, 0.62], [-0.62 * l, 0.92], [-0.4 * l, 0.5], [-0.28 * l, -0.05], [0.1 * l, -0.4]];
    const cp = cab.map(([m, n]) => at(m, n));
    out.push({ f: cp, k: 0 }, { f: cp, k: 0.16, t: 0 }, { p: [...cp, cp[0]], e: E * 0.42 });
    const fios = l === 0 ? [[[-0.1, -1.15], [-0.6, -0.7], [-0.95, 0.1]], [[0.1, -1.15], [0.6, -0.7], [0.95, 0.1]], [[0, -1.15], [-0.25, -0.75], [-0.6, -0.45]], [[0, -1.15], [0.3, -0.8], [0.6, -0.5]]] : [[[0.3 * l, -1.02], [-0.45 * l, -0.8], [-0.95 * l, 0]], [[0.45 * l, -0.85], [-0.2 * l, -0.6], [-0.7 * l, 0.4]], [[-0.3 * l, -1.1], [-0.85 * l, -0.55], [-1.0 * l, 0.3]]];
    for (const f of fios) out.push({ p: f.map(([m, n]) => at(m, n)), c: true, fino: true });
    for (const m of l === 0 ? [-0.34, 0.34] : [0.52 * l]) out.push({ p: [at(m, 0.02), at(m, 0.22)], e: Math.max(0.35, R * 0.11), apaga: true });
  } else out.push({ f: roda(hx, hy, R, 12), k: 1 });
  if (o.cabelo === 'coque') {
    const lc = o.rosto && o.rosto !== 2 ? -o.rosto : -Math.sign(inc + pe || 1);
    const cq = roda(hx + R * (o.rosto === 0 || o.rosto === 2 ? 0 : 0.62) * lc, hy - R * (o.rosto === 0 || o.rosto === 2 ? 1.4 : 1.12), R * 0.48, 10);
    if (h > 14 && o.rosto !== undefined) out.push({ f: cq, k: 0 }, { f: cq, k: 0.16, t: 0 }, { p: cq, e: E * 0.42 });
    else out.push({ f: cq, k: 1 });
  }
  if (o.cabelo === 'pano') out.push({ p: [[hx - R, hy - R * 0.2], [hx + R, hy - R * 0.2]], e: Math.max(0.28, E * 0.6), apaga: true }, { p: [[hx - R * 0.8 * Math.sign(v || 1), hy], [hx + v * R * 2.4, hy + R * 0.6]], e: E * 0.7 });
  if (o.jarro) {
    const y = hy - R * 1.02;
    const j = [[-0.035, 0], [-0.075, -0.06], [-0.05, -0.12], [-0.028, -0.135], [-0.045, -0.155], [0.045, -0.155], [0.028, -0.135], [0.05, -0.12], [0.075, -0.06], [0.035, 0]].map(([a, b]) => [hx + a * h, y + b * h]);
    out.push({ f: j, k: 0 }, { f: j, k: 0.35 }, { p: [...j, j[0]], e: E * 0.6 }, { p: [[hx - 0.07 * h, y - 0.075 * h], [hx + 0.07 * h, y - 0.075 * h]], fino: true });
  }
  return out;
}
