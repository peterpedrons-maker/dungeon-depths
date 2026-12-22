// O MURAL VIVO (teste, pedido do Pedro, 22/12: «fazer com que eles tenham vida»): um quadro do mural que se MEXE. A moldura fica parada na parede;
// dentro dela, o desenho é refeito a giz 12 vezes por segundo (o traço treme de um passo para o outro, como na animação à mão). O «zoom» não é da
// câmera: o plano seguinte é outro desenho, maior, na mesma moldura (a ideia do Pedro). Aqui moram o pintor (as formas cheias, que cobrem o que está
// atrás; os traços grossos; o giz mais velho ao longe) e o BONECO articulado (a `figura`), que anda, aponta, corre e se encolhe por ângulos.
// As cenas são funções do tempo: ui/conto/estrelaviva.ts.
import { bayer, chaikin, chalkDot, hash, rnd, type Plot } from '../../scene/chalkdraw';

export const VIVO_FPS = 12;
export type P2 = [number, number];
// uma forma cheia: `k` = quanto de giz (0 = só apaga o que está atrás; 1 = cheio); `t` = o tom (0..3 claro, -1 pó, 4 velho, 5 meio velho, 6 luz de vela)
export interface VCheio {
  f: number[][];
  k: number;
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
export interface VCena {
  g: VGrupo[];
  luz?: number; // o clarão no painel, 0..1
}
export type Vivo = (t: number, passo: number) => VCena;

export function pintaVivo(tone: Int8Array, W: number, H: number, cena: VCena, q: { bx: number; by: number; sc: number; cheia?: boolean }, passo: number) {
  const { bx, by, sc } = q;
  tone.fill(-2);
  // (o desenho não passa por cima da moldura)
  // (`cheia`: sem moldura, a tela inteira)
  const X0 = q.cheia ? 0 : Math.max(0, Math.round(bx + 3.8 * sc));
  const X1 = q.cheia ? W : Math.min(W, Math.round(bx + 116.2 * sc));
  const Y0 = q.cheia ? 0 : Math.max(0, Math.round(by + 3.3 * sc));
  const Y1 = q.cheia ? H : Math.min(H, Math.round(by + 46.7 * sc));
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
            for (let x = Math.max(X0, Math.round(xs[i])); x < Math.min(X1, Math.round(xs[i + 1])); x++) {
              // (o giz deitado: cheio de grão, nunca chapado)
              const h = hash(x * 3 + 1, y * 5 + 2);
              const cheio = it.k > 0 && bayer(x, y) * 0.6 + h * 0.4 < it.k;
              poe(x, y, cheio ? tom(h < 0.3 ? 0 : h < 0.7 ? 1 : 2, it.t) : -2);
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
      const plot: Plot = (x, y, k) => (it.apaga ? k >= 0 && poe(x, y, -2) : k >= 0 && poe(x, y, tom(k, it.t)));
      let L = 0;
      for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      let acc = 0;
      const st = size > 4 ? 1 : 0.5;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1];
        const [x1, y1] = pts[i];
        const l = Math.hypot(x1 - x0, y1 - y0);
        for (let d = 0; d <= l; d += st) {
          const u = d / (l || 1);
          const f = (acc + d) / (L || 1);
          const s = size > 1 && size < 4 && (f < 0.05 || f > 0.95) ? size - 1 : size;
          chalkDot(plot, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, s);
        }
        acc += l;
      }
    }
  }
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
  rosto?: -1 | 0 | 1; // de perto: para onde olha (−1 esquerda, 0 para nós, 1 direita); sem isto, a cabeça cheia (de costas)
}
export function figura(x: number, gy: number, h: number, p: Pose, o: Roupa = {}): VItem[] {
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
  out.push(braco(oE, p.be), braco(oD, p.bd));
  out.push({ p: [w(gira([0, -tr], inc)), [hx, hy]], e: E });
  out.push({ f: roda(hx, hy, R * 1.22, 12), k: 0 });
  if (h > 14 && o.rosto !== undefined) {
    // (de perto: o rosto é só um claro mais fraco, sem traço nenhum; o cabelo, cheio, cai para o lado de onde ele não olha)
    const l = o.rosto;
    const a = pe * G;
    const at = (px: number, py: number): number[] => [hx + (px * Math.cos(a) - py * Math.sin(a)) * R, hy + (px * Math.sin(a) + py * Math.cos(a)) * R];
    out.push({ f: roda(hx, hy, R, 18), k: 0.4, t: 0 }, { p: roda(hx, hy, R, 18), e: E * 0.4 });
    const cab = l === 0 ? [[-1.08, 0.35], [-1.1, -0.35], [-0.75, -0.95], [0, -1.18], [0.75, -0.95], [1.1, -0.35], [1.08, 0.35], [0.82, -0.12], [0.3, -0.42], [-0.35, -0.38], [-0.82, -0.12]] : [[0.72 * l, -0.62], [0.25 * l, -1.12], [-0.45 * l, -1.1], [-1.05 * l, -0.5], [-1.12 * l, 0.25], [-0.75 * l, 0.85], [-0.42 * l, 0.55], [-0.3 * l, -0.05], [0.15 * l, -0.42]];
    out.push({ f: cab.map(([m, n]) => at(m, n)), k: 1 });
    if (l) out.push({ f: [at(0.92 * l, -0.12), at(1.2 * l, 0.14), at(0.9 * l, 0.26)], k: 0.55, t: 0 });
  } else out.push({ f: roda(hx, hy, R, 12), k: 1 });
  if (o.cabelo === 'coque') out.push({ f: roda(hx - R * 0.5 * Math.sign(inc + pe || 1), hy - R * 1.05, R * 0.5, 8), k: 1 });
  if (o.cabelo === 'pano') out.push({ p: [[hx - R, hy - R * 0.2], [hx + R, hy - R * 0.2]], e: Math.max(0.28, E * 0.6), apaga: true }, { p: [[hx - R * 0.8 * Math.sign(v || 1), hy], [hx + v * R * 2.4, hy + R * 0.6]], e: E * 0.7 });
  if (o.jarro) {
    const y = hy - R * 1.02;
    const j = [[-0.035, 0], [-0.075, -0.06], [-0.05, -0.12], [-0.028, -0.135], [-0.045, -0.155], [0.045, -0.155], [0.028, -0.135], [0.05, -0.12], [0.075, -0.06], [0.035, 0]].map(([a, b]) => [hx + a * h, y + b * h]);
    out.push({ f: j, k: 0 }, { f: j, k: 0.35 }, { p: [...j, j[0]], e: E * 0.6 }, { p: [[hx - 0.07 * h, y - 0.075 * h], [hx + 0.07 * h, y - 0.075 * h]], fino: true });
  }
  return out;
}
