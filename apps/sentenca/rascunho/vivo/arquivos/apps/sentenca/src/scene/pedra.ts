// A PEDRA ESCULPIDA (DESIGN.md §266; pedido do Pedro, 22/12: «melhore o visual das texturas, de tudo»). A parede, o piso e a pedra lavrada do kit
// (todo o capítulo 1 e os corredores de ligação de todos) deixam de ser um desenho plano: primeiro se ESCULPE cada pedra (um mapa de altura: a quina
// gasta, a lasca, o corte da ferramenta, a junta comida), e a cor nasce da forma (a quina clareia de tanto encostarem, a cava guarda sujeira). O dobro
// de pixels de antes (107 por metro, os mesmos da cantaria dos capítulos 2 a 4). A disposição das pedras é a de sempre (§188), no mesmo lugar.
// A luz não é pintada: quem a dá é o relevo (patina.ts). No celular, a mesma pintura reduzida à metade.
export type RGB = [number, number, number];
export interface Pintura {
  w: number;
  h: number;
  d: Uint8ClampedArray; // a cor (RGBA)
  a: Float32Array; // a altura, 0..1
}
interface Tema { stone: RGB[]; mortar: RGB; floor: RGB[]; floorGap: RGB }

const E = 2; // (pixels por pixel do desenho antigo, de 256 por 4,8 m)
const N0 = 256;
const N = N0 * E;
const M = N - 1;
const MM = N * N - 1;
export const MEIO = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
export const VELHO = typeof location !== 'undefined' && location.search.includes('pxv'); // TEMP

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// campos de ruído que se repetem no ladrilho, feitos uma vez e usados por todas as pinturas (cada uma num pedaço)
const campo = (cel: number, seed: number) => {
  const r = rng(seed);
  const g = Float32Array.from({ length: cel * cel }, r);
  const o = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    const fy = (y / N) * cel;
    const j = Math.floor(fy);
    const v = fy - j;
    const sv = v * v * (3 - 2 * v);
    const j1 = (j + 1) % cel;
    for (let x = 0; x < N; x++) {
      const fx = (x / N) * cel;
      const i = Math.floor(fx);
      const u = fx - i;
      const su = u * u * (3 - 2 * u);
      const i1 = (i + 1) % cel;
      const a = g[j * cel + i] * (1 - su) + g[j * cel + i1] * su;
      const b = g[j1 * cel + i] * (1 - su) + g[j1 * cel + i1] * su;
      o[y * N + x] = a * (1 - sv) + b * sv;
    }
  }
  return o;
};
let CAMPOS: Float32Array[] | null = null;
export const campos = () => (CAMPOS ??= [campo(128, 901), campo(52, 902), campo(20, 903), campo(8, 904)]);

const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const DEG = 0.052; // (o degrau de tom, com o pontilhado: a mão do pixel art continua)
export const mist = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export class Tela implements Pintura {
  d: Uint8ClampedArray;
  a: Float32Array;
  constructor(public w = N, public h = N) {
    this.d = new Uint8ClampedArray(w * h * 4);
    this.a = new Float32Array(w * h);
  }
  i(x: number, y: number) {
    if (x < 0 || x >= this.w) x = ((x % this.w) + this.w) % this.w; // (só dá a volta quem sai: esta conta é a mais repetida do carregamento)
    if (y < 0 || y >= this.h) y = ((y % this.h) + this.h) % this.h;
    return y * this.w + x;
  }
  cor(x: number, y: number, c: RGB, k: number) {
    const o = this.i(x, y) * 4;
    this.d[o] = c[0] * k;
    this.d[o + 1] = c[1] * k;
    this.d[o + 2] = c[2] * k;
    this.d[o + 3] = 255;
  }
  tom(x: number, y: number, k: number) {
    const o = this.i(x, y) * 4;
    this.d[o] *= k;
    this.d[o + 1] *= k;
    this.d[o + 2] *= k;
  }
  tinge(x: number, y: number, c: RGB, t: number) {
    const o = this.i(x, y) * 4;
    this.d[o] += (c[0] - this.d[o]) * t;
    this.d[o + 1] += (c[1] - this.d[o + 1]) * t;
    this.d[o + 2] += (c[2] - this.d[o + 2]) * t;
  }
  mexe(x: number, y: number, dv: number) {
    const i = this.i(x, y);
    this.a[i] = cl(this.a[i] + dv);
  }
  // (o celular recebe a metade: a média de cada quatro pixels)
  fim(): Pintura {
    if (!MEIO) return this;
    const n = this.w / 2;
    const m = this.h / 2;
    const d = new Uint8ClampedArray(n * m * 4);
    const a = new Float32Array(n * m);
    for (let y = 0; y < m; y++)
      for (let x = 0; x < n; x++) {
        const q = [this.i(x * 2, y * 2), this.i(x * 2 + 1, y * 2), this.i(x * 2, y * 2 + 1), this.i(x * 2 + 1, y * 2 + 1)];
        const o = y * n + x;
        for (let c = 0; c < 3; c++) d[o * 4 + c] = (this.d[q[0] * 4 + c] + this.d[q[1] * 4 + c] + this.d[q[2] * 4 + c] + this.d[q[3] * 4 + c]) / 4;
        d[o * 4 + 3] = 255;
        a[o] = (this.a[q[0]] + this.a[q[1]] + this.a[q[2]] + this.a[q[3]]) / 4;
      }
    return { w: n, h: m, d, a };
  }
}

// (os campos de ruído não dão a volta no ladrilho pequeno: um bloco que cruza a costura continua inteiro)
export const c0 = (x: number, y: number) => (y & M) * N + (x & M);
interface Bloco { x: number; y: number; w: number; h: number }
// uma rachadura: anda, treme, afina no fim, às vezes se divide; funda e escura, com um lado que lascou
export function racha(p: Tela, r: () => number, x: number, y: number, a: number, len: number, larg: number, fundo = 0.45) {
  for (let i = 0; i < len; i++) {
    const w = larg * (1 - i / len) ** 0.6;
    const n = Math.max(1, Math.round(w));
    for (let k = 0; k < n; k++) {
      const px = Math.round(x + k * Math.abs(Math.sin(a)));
      const py = Math.round(y + k * Math.abs(Math.cos(a)));
      p.tom(px, py, 0.46);
      p.mexe(px, py, -fundo);
    }
    if (r() < 0.3) p.mexe(Math.round(x) - 1, Math.round(y), -fundo * 0.4), p.tom(Math.round(x) - 1, Math.round(y), 0.85);
    a += (r() - 0.5) * 0.7;
    x += Math.cos(a);
    y += Math.sin(a);
    if (len > 24 && r() < 0.011) racha(p, r, x, y, a + (r() < 0.5 ? 0.8 : -0.8), Math.floor((len - i) * 0.5), Math.max(1, larg - 1), fundo);
  }
}

const px2 = (b: Bloco): Bloco => ({ x: b.x * E, y: b.y * E, w: b.w * E, h: b.h * E });
interface Modo {
  junta: number; // meia junta (px)
  raio: [number, number]; // o arredondado dos cantos (px)
  quina: [number, number]; // a largura do gasto da quina (px)
  salta: number; // quanto uma pedra pode sair mais que a outra
  base: number;
  claro: number;
  lasca: number;
  jeitos: [number, number, number]; // lisa, picada, riscada (partes)
  torta: number;
  semX?: boolean; // sem juntas em pé (o tambor de uma coluna)
  k?: number; // a escala dos detalhes (pedra miúda: 0,5)
}
// ESCULPE uma pedra: a forma primeiro (altura), a cor depois (da forma)
function pedra(p: Tela, r: () => number, b: Bloco, cor: RGB, k0: number, o: Modo, off: number, extra?: (lx: number, ly: number, e: number) => [number, number]) {
  const [f1, f2, f3, f4] = campos();
  const { w, h, x: X, y: Y } = b;
  const esc = o.k ?? 1;
  const raio = Math.min(o.raio[0] + r() * (o.raio[1] - o.raio[0]), Math.min(w, h) / 2 - 2);
  const quina = (o.quina[0] + r() * (o.quina[1] - o.quina[0])) * esc;
  const salta = o.base + (r() - 0.5) * o.salta;
  const tx = (r() - 0.5) * o.torta;
  const ty = (r() - 0.5) * o.torta;
  const soma = o.jeitos[0] + o.jeitos[1] + o.jeitos[2];
  const sj = r() * soma;
  const jeito = sj < o.jeitos[0] ? 0 : sj < o.jeitos[0] + o.jeitos[1] ? 1 : 2;
  const ang = (r() < 0.5 ? 1 : -1) * (0.5 + r() * 0.6);
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const passo = 5 + r() * 4;
  const aspera = 0.5 + r() * 0.9;
  const lascas = Array.from({ length: Math.floor(r() * 3.4 * o.lasca) }, () => {
    const lado = o.semX ? 2 + Math.floor(r() * 2) : Math.floor(r() * 4);
    const u = o.semX ? 0.15 + r() * 0.7 : r();
    return { x: lado === 0 ? 1 : lado === 1 ? w - 2 : u * w, y: lado === 2 ? 1 : lado === 3 ? h - 2 : u * h, r: (5 + r() ** 2 * 15) * esc };
  });
  const hx = w / 2;
  const hy = h / 2;
  const D = p.d;
  const A = p.a;
  const temLascas = lascas.length > 0;
  for (let ly = 0; ly < h; ly++) {
    const py = Y + ly;
    const qy = Math.abs(ly + 0.5 - hy) - (hy - raio);
    const dy0 = qy > 0 ? qy : 0;
    const jy = ((py + off * 3) & M) * N;
    const li = p.i(0, py);
    const dgr = (py & 3) * 4;
    for (let lx = 0; lx < w; lx++) {
      let px = X + lx;
      if (px >= p.w || px < 0) px = ((px % p.w) + p.w) % p.w;
      const i = li + px;
      const fx = o.semX ? Math.abs(lx - hx) : lx; // (o tambor dá a volta: o ruído se espelha e a emenda some)
      const j = jy + ((X + fx + off) & M);
      const n1 = f1[j];
      const n2 = f2[j];
      const n3 = f3[j];
      // a distância até a beira (cantos redondos), com a beira torta de pedra cortada à mão
      const qx = o.semX ? -1e3 : Math.abs(lx + 0.5 - hx) - (hx - raio);
      const dx0 = qx > 0 ? qx : 0;
      const mq = qx > qy ? qx : qy;
      const fora = (dx0 > 0 && dy0 > 0 ? Math.sqrt(dx0 * dx0 + dy0 * dy0) : dx0 + dy0) + (mq < 0 ? mq : 0) - raio;
      const e = -fora - o.junta + ((n1 - 0.5) * 2.4 + (n2 - 0.5) * 3.4) * esc;
      if (e < 0) continue;
      let lasc = 0;
      if (temLascas && e < 26)
        for (const c of lascas) {
          const ax = lx - c.x;
          const ay = (ly - c.y) * 1.25;
          const dd = Math.sqrt(ax * ax + ay * ay) + (n1 - 0.5) * 7;
          if (dd < c.r) lasc = Math.max(lasc, 1 - dd / c.r);
        }
      const q = e >= quina ? 1 : e / quina;
      let a = 0.3 + (salta - 0.3) * (q < 1 ? Math.sqrt(q) : 1) + ((o.semX ? 0 : tx) * (lx / w - 0.5) + ty * (ly / h - 0.5)) * q;
      a += ((n3 - 0.5) * 0.16 + (n2 - 0.5) * 0.09 + (n1 - 0.5) * 0.05) * aspera * q;
      let k = k0 + (0.5 - ly / h) * 0.08 + (f4[j] - 0.5) * 0.1 + (n3 - 0.5) * 0.15 + (n2 - 0.5) * 0.06 * aspera + (f1[(j * 7 + 4099) & MM] - 0.5) * 0.03;
      if (e > 2) {
        if (jeito === 1) {
          // o ponteiro: covinhas em carreira torta
          const u = fx * ca + ly * sa;
          const v = -fx * sa + ly * ca;
          const cu = (((u % passo) + passo) % passo) - passo / 2;
          const cv = (((v % passo) + passo) % passo) - passo / 2;
          const g = Math.sqrt(cu * cu + cv * cv) - 1.5 - n1 * 0.8;
          if (g < 0 && n2 > 0.36) {
            a -= 0.13;
            k -= 0.085;
          }
        } else if (jeito === 2) {
          // a talhadeira: sulcos paralelos, que falham
          const v = -fx * sa + ly * ca + (n2 - 0.5) * 4;
          const cv = ((v % passo) + passo) % passo;
          if (n3 > 0.3) {
            if (cv < 1.5) {
              a -= 0.1;
              k -= 0.06;
            } else if (cv < 2.7) {
              a += 0.03;
              k += 0.03;
            }
          }
        } else if (n1 > 0.86) {
          // a lisa: poros
          a -= 0.12;
          k -= 0.09;
        }
      }
      if (lasc > 0) {
        a -= 0.12 + lasc * 0.3;
        k += 0.05 - lasc * 0.05 + (n1 - 0.5) * 0.12;
      } else if (e < 3.2 && n2 > 0.34) k += 0.09 * (1 - e / 3.2); // a quina gasta clareia
      // (a leitura de longe: a quina de cima clara, a de baixo e a da direita na sombra, como o pincel sempre fez; de perto quem manda é o relevo)
      const alto = ly - o.junta;
      const baixo = h - 1 - o.junta - ly;
      const lq = 5.5 * esc;
      if (e < lq) {
        if (alto < lq && baixo > lq) k += 0.17 * (1 - Math.max(0, alto) / lq);
        else if (baixo < lq) k -= 0.2 * (1 - Math.max(0, baixo) / lq);
        if (!o.semX && w - 1 - o.junta - lx < 3.5 * esc) k -= 0.1;
      }
      if (extra) {
        const [da, dk] = extra(lx, ly, e);
        a += da;
        k += dk;
      }
      A[i] = a < 0 ? 0 : a > 1 ? 1 : a;
      const kk = Math.max(0, Math.floor((k * o.claro) / DEG + (BAY[dgr + (px & 3)] + 0.5) / 16) * DEG);
      const i4 = i * 4;
      D[i4] = cor[0] * kk;
      D[i4 + 1] = cor[1] * kk;
      D[i4 + 2] = cor[2] * kk;
      D[i4 + 3] = 255;
    }
  }
}

// a argamassa: areia, onde falta (funda) e onde sobrou (cheia, quase na face)
function argamassa(p: Tela, r: () => number, c: RGB, cheia: RGB, off: number, terra = 0) {
  const [f1, f2, f3] = campos();
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) {
      const i = y * p.w + x;
      const j = c0(x + off, y + off * 3);
      const n = f3[j] * 0.6 + f2[j] * 0.4;
      const s = r();
      const falta = cl((n - 0.56) * 7);
      const sobra = cl((0.42 - n) * 7);
      p.a[i] = cl(0.14 + terra * 0.1 + sobra * 0.2 - falta * 0.14 + (f1[j] - 0.5) * 0.12 + (s < 0.05 ? 0.12 : 0));
      p.cor(x, y, mist(c, cheia, sobra * 0.5 + (s < 0.05 ? 0.25 : 0)), (0.86 + sobra * 0.22 - falta * 0.4) * (0.88 + s * 0.26));
    }
}

const daMedia = (cs: RGB[]): RGB => cs.reduce((s, c) => [s[0] + c[0] / cs.length, s[1] + c[1] / cs.length, s[2] + c[2] / cs.length] as RGB, [0, 0, 0] as RGB);
// cada pedra veio de um lugar: o tom varia; uma em cada dez é de outra pedreira (mais quente ou mais fria)
const deOnde = (r: () => number, cs: RGB[]): RGB => {
  const b = cs[Math.floor(r() * cs.length)];
  const f = r() < 0.12 ? (r() < 0.5 ? [1.05, 1.0, 0.94] : [0.95, 1.0, 1.04]) : [1, 1, 1];
  return [b[0] * f[0] * (1 + (r() - 0.5) * 0.045), b[1] * f[1] * (1 + (r() - 0.5) * 0.03), b[2] * f[2] * (1 + (r() - 0.5) * 0.045)];
};

export function pintaParede(seed: number, th: Tema, wet: number, musgo: boolean): Pintura {
  const r = rng(seed); // (a disposição das pedras: a mesma conta do §188)
  const q = rng(seed ^ 0x5bd1);
  const p = new Tela();
  const off = Math.floor(q() * N);
  const media = daMedia(th.stone);
  const cal: RGB = wet > 0.5 ? mist(media, [168, 178, 164], 0.55) : mist(media, [150, 144, 136], 0.35);
  const verde: RGB = wet > 0.9 ? [58, 82, 58] : [66, 104, 62];
  argamassa(p, q, th.mortar, mist(th.mortar, cal, 0.45), off);
  // AS FIADAS: 0,26 a 0,41 m
  const rows: number[] = [];
  for (let s = 0; s < N0; ) {
    let h = [14, 15, 16, 16, 17, 17, 18, 19, 20, 22][Math.floor(r() * 10)];
    if (N0 - s - h < 14) h = N0 - s;
    rows.push(h);
    s += h;
  }
  const rowY: number[] = [];
  rows.reduce((s, h) => (rowY.push(s), s + h), 0);
  const occ = new Uint8Array(rows.length * N0);
  const joints: number[][] = rows.map(() => []);
  const blocos: Bloco[] = [];
  for (let ri = 0; ri < rows.length; ri++) {
    const start = Math.floor(r() * N0);
    const above = joints[(ri - 1 + rows.length) % rows.length];
    const near = (jx: number) => above.some((a) => Math.min(Math.abs(a - jx), N0 - Math.abs(a - jx)) < 5);
    let x = 0;
    while (x < N0) {
      const ax = (start + x) % N0;
      if (occ[ri * N0 + ax]) {
        x++;
        continue;
      }
      let run = 0;
      while (x + run < N0 && !occ[ri * N0 + ((start + x + run) % N0)]) run++;
      const roll = r();
      let w = roll < 0.12 ? 14 + Math.floor(r() * 8) : roll < 0.8 ? 24 + Math.floor(r() * 18) : 42 + Math.floor(r() * 16);
      if (w < run && near((ax + w) % N0)) w += 7;
      if (run - w < 12) w = run;
      const tall = ri + 1 < rows.length && w < run && w >= 18 && w <= 40 && r() < 0.07;
      blocos.push({ x: ax, y: rowY[ri], w, h: tall ? rows[ri] + rows[ri + 1] : rows[ri] });
      if (tall) {
        for (let k = 0; k < w; k++) occ[(ri + 1) * N0 + ((ax + k) % N0)] = 1;
        joints[ri + 1].push(ax, (ax + w) % N0);
      }
      joints[ri].push((ax + w) % N0);
      x += w;
    }
  }
  const modo: Modo = { junta: 2.3, raio: [3, 10], quina: [3, 7.5], salta: 0.46, base: 0.76, claro: 1, lasca: 1, jeitos: [0.42, 0.22, 0.36], torta: 0.22 };
  // (a pedra que caiu: um buraco escuro com o entulho dela no fundo; no máximo uma por ladrilho, nem sempre)
  const caiu = q() < 0.55 ? Math.floor(q() * blocos.length) : -1;
  const [f1, f2, f3] = campos();
  blocos.forEach((b, n) => {
    const roll = q();
    const k0 = roll < 0.12 ? 0.76 : roll > 0.9 ? 1.16 : 0.88 + q() * 0.2;
    const cor = deOnde(q, th.stone);
    if (n === caiu && b.w < 34 && b.h < 24) {
      pedra(p, q, px2(b), mist(cor, th.mortar, 0.45), 0.5, { ...modo, base: 0.02, salta: 0.02, quina: [2, 3], jeitos: [0, 1, 0], lasca: 0 }, off, (lx, ly) => [ly > b.h * E - 9 ? 0.2 : 0, -0.12 + (ly / (b.h * E)) * 0.2 - (lx < 6 ? 0.1 : 0)]);
      return;
    }
    pedra(p, q, px2(b), cor, k0, modo, off);
    const X = b.x * E;
    const Y = b.y * E;
    const w = b.w * E;
    const h = b.h * E;
    if (q() < 0.17) racha(p, q, X + 6 + q() * (w - 12), Y + 4, 1.2 + q() * 0.8, 10 + q() * h * 1.1, 1 + q() * 1.4);
    // a ÁGUA que desce da junta e mancha a face (escura, com a beira de cal)
    if (q() < 0.06 + wet * 0.34) {
      let x = X + 5 + q() * Math.max(1, w - 10);
      const len = Math.min(h * 1.6, 8 + q() * h * (0.6 + wet));
      const g = 1.5 + q() * 3.5;
      for (let y = 0; y < len; y++) {
        const lw = g * (1 - (y / len) * 0.7);
        for (let d = -lw; d <= lw; d++) p.tom(Math.round(x + d), Y + y + 3, 0.72 + (y / len) * 0.24);
        if (wet > 0.5) p.tinge(Math.round(x + lw + 1), Y + y + 3, cal, 0.2 * (1 - y / len));
        x += (q() - 0.5) * 0.8;
      }
    }
    // SALITRE na junta de baixo (só na pedra molhada), MUSGO em almofada no alto das pedras
    if (q() < wet * 0.3) {
      const a = q() * w;
      const c = 8 + q() * Math.min(34, w);
      for (let k = 0; k < c; k++) for (let y = 0; y < 2 + f2[p.i(X + k, Y)] * 4; y++) p.tinge(Math.round(X + ((a + k) % w)), Y + h - 1 - y, cal, 0.55 - y * 0.08);
    }
    if ((musgo || wet > 0.9) && q() < (musgo ? 0.5 : 0.16))
      for (let x = 3; x < w - 3; x++) {
        const alto = (f2[p.i(X + x + off, Y)] - 0.38) * 16;
        for (let y = 0; y < alto; y++) {
          const c = f1[p.i(X + x, Y + y)];
          p.cor(X + x, Y + 1 + y, verde, 0.62 + c * 0.55 - (y / alto) * 0.15);
          p.a[p.i(X + x, Y + 1 + y)] = cl(0.72 + c * 0.24);
        }
      }
    // LÍQUEN: manchas secas e redondas, raras, da cor da pedra puxada para o ocre velho
    if (wet < 0.5 && q() < 0.09) {
      const cx = X + q() * w;
      const cy = Y + q() * h;
      const R = 5 + q() * 9;
      const c = mist(media, [128, 120, 88], 0.55);
      for (let y = -R; y <= R; y++)
        for (let x = -R; x <= R; x++) {
          const i = p.i(Math.round(cx + x), Math.round(cy + y));
          if (Math.hypot(x, y) + (f1[i] - 0.5) * 9 < R && p.a[i] > 0.4 && f1[i] > 0.36) p.tinge(Math.round(cx + x), Math.round(cy + y), c, 0.42);
        }
    }
  });
  // A RACHADURA grande da parede, que desce de pedra em pedra
  if (q() < 0.75) racha(p, q, q() * N, q() * N, 1.3 + (q() - 0.5) * 0.8, 120 + q() * 170, 2.6, 0.5);
  // a sujeira larga: a cava dos lugares por onde ninguém passa a mão
  for (let i = 0; i < N * N; i++) {
    const s = 1 + (f3[(i * 1 + off) & (N * N - 1)] - 0.5) * 0.1;
    p.d[i * 4] *= s;
    p.d[i * 4 + 1] *= s;
    p.d[i * 4 + 2] *= s;
  }
  return p.fim();
}

export function pintaPiso(seed: number, th: Tema, wet: number): Pintura {
  const r = rng(seed);
  const q = rng(seed ^ 0x77e1);
  const p = new Tela();
  const off = Math.floor(q() * N);
  const terra = mist(th.floorGap, th.floor[0], 0.5);
  argamassa(p, q, th.floorGap, terra, off, 1);
  const [f1, f2] = campos();
  // o cascalho das juntas: pedrinhas presas na terra
  for (let k = 0; k < 520; k++) {
    const x = q() * N;
    const y = q() * N;
    const R = 1.2 + q() * 2.2;
    const c = deOnde(q, th.floor);
    for (let b = -3; b <= 3; b++)
      for (let a = -3; a <= 3; a++) {
        const d = Math.hypot(a, b);
        if (d > R) continue;
        p.cor(Math.round(x + a), Math.round(y + b), c, 0.85 - (d / R) * 0.25);
        p.a[p.i(Math.round(x + a), Math.round(y + b))] = 0.34 + (1 - d / R) * 0.2;
      }
  }
  const rows: number[] = [];
  for (let s = 0; s < N0; ) {
    let h = 26 + Math.floor(r() * 15);
    if (N0 - s - h < 26) h = N0 - s;
    rows.push(h);
    s += h;
  }
  const modo: Modo = { junta: 2.2, raio: [4, 12], quina: [3.5, 8], salta: 0.14, base: 0.8, claro: 1, lasca: 1.1, jeitos: [0.55, 0.12, 0.33], torta: 0.2 };
  let y0 = 0;
  let prev: number[] = [];
  for (const rh of rows) {
    const start = Math.floor(r() * N0);
    const cur: number[] = [];
    let x = 0;
    while (x < N0) {
      let w = 28 + Math.floor(r() * 40);
      const jx = (start + x + w) % N0;
      if (prev.some((a) => Math.min(Math.abs(a - jx), N0 - Math.abs(a - jx)) < 6)) w += 9;
      if (N0 - x - w < 24) w = N0 - x;
      const bx = (start + x) % N0;
      cur.push((bx + w) % N0);
      const roll = q();
      const funda = roll < 0.08;
      const k0 = funda ? 0.72 : roll > 0.91 ? 1.15 : 0.87 + q() * 0.19;
      const gasta = q() < 0.65;
      const W = w * E;
      const H = rh * E;
      // a laje PARTIDA: uma linha torta a divide, e um pedaço cedeu
      const parte = q() < 0.16;
      const ang = q() * Math.PI;
      const nx = Math.cos(ang);
      const ny = Math.sin(ang);
      const de = (q() - 0.5) * 12;
      const cede = 0.06 + q() * 0.12;
      pedra(p, q, px2({ x: bx, y: y0, w, h: rh }), deOnde(q, th.floor), k0, { ...modo, base: funda ? 0.5 : 0.8 }, off, (lx, ly) => {
        let da = 0;
        let dk = 0;
        if (gasta) {
          const m = cl(1 - ((lx - W / 2) / (W / 2)) ** 2 - ((ly - H / 2) / (H / 2)) ** 2);
          da -= m * 0.1; // (o meio pisado: raso como um prato, liso, mais claro)
          dk += m * 0.08;
        }
        if (parte) {
          const i = p.i(bx * E + lx + off, y0 * E + ly);
          const d = (lx - W / 2) * nx + (ly - H / 2) * ny - de + (f2[i] - 0.5) * 16 + (f1[i] - 0.5) * 4;
          if (Math.abs(d) < 1.4) {
            da -= 0.5;
            dk -= 0.45;
          } else if (d > 0) da -= cede;
          if (Math.abs(d) < 4) da -= 0.06;
        }
        return [da, dk];
      });
      if (q() < 0.2) racha(p, q, bx * E + 8 + q() * (W - 16), y0 * E + 4, q() * 3, 14 + q() * 50, 1.6, 0.4);
      if (wet > 0.9 && q() < 0.2)
        for (let k = 0; k < W; k++) {
          const alto = (f2[p.i(bx * E + k + off, y0 * E)] - 0.45) * 12;
          for (let y = 0; y < alto; y++) {
            p.cor(bx * E + k, y0 * E + y, [52, 74, 52], 0.6 + f1[p.i(bx * E + k, y0 * E + y)] * 0.5);
            p.a[p.i(bx * E + k, y0 * E + y)] = 0.6;
          }
        }
      x += w;
    }
    prev = cur;
    y0 += rh;
  }
  return p.fim();
}

// a PEDRA LAVRADA (degraus, capas de mureta, cornijas): lajes grandes, lisas, claras, com o corte fino da serra e veios. 4,8 m por ladrilho
export function pintaLavrada(seed: number, th: Tema): Pintura {
  const q = rng(seed);
  const p = new Tela();
  const off = Math.floor(q() * N);
  argamassa(p, q, th.mortar, mist(th.mortar, daMedia(th.stone), 0.4), off);
  const modo: Modo = { junta: 1.1, raio: [1.5, 4], quina: [2.5, 5], salta: 0.1, base: 0.82, claro: 1.24, lasca: 0.6, jeitos: [0.6, 0, 0.4], torta: 0.08 };
  for (let ri = 0; ri < 8; ri++) {
    let x = Math.floor(q() * 40);
    const fim = x + N0;
    while (x < fim) {
      let w = 52 + Math.floor(q() * 34);
      if (fim - x - w < 40) w = fim - x;
      pedra(p, q, px2({ x: x % N0, y: ri * 32, w, h: 32 }), deOnde(q, th.stone), 0.96 + q() * 0.1, modo, off);
      // um veio fino e claro
      let vx = (x + q() * w) * E;
      for (let y = 6; y < 58; y++) {
        if (q() < 0.75) p.tom(Math.round(vx), ri * 64 + y, 1.13);
        vx += (q() - 0.35) * 1.6;
      }
      x += w;
    }
  }
  return p.fim();
}

// ── A CANTARIA DOS CAPÍTULOS 2 A 4 (arch.ts `masonry`, `flagstones`) ── a mesma escultura, no ladrilho de 2,4 m (256 px): fiadas e blocos do
// tamanho que cada sala pede; a pedra molhada escorre e cria sal e musgo
export interface Cantaria {
  w: number;
  h: number;
  linhas: number[]; // a altura de cada fiada (px)
  blocos: number[][]; // o comprimento dos blocos de cada fiada
  inicio: number[]; // onde cada fiada começa
  tint: number;
  seed: number;
  rachas: number;
  escorre: number;
  wet: number;
  semX: boolean;
}
export function pintaCantaria(o: Cantaria, th: Tema): Pintura {
  const q = rng(o.seed ^ 0x3c6e);
  const p = new Tela(o.w, o.h); // (as medidas já vêm no dobro: 107 px por metro, como o capítulo 1)
  const off = Math.floor(q() * N);
  const [f1, f2] = campos();
  const media = daMedia(th.stone);
  const cal: RGB = mist(media, [168, 178, 164], 0.5);
  argamassa(p, q, th.mortar, mist(th.mortar, cal, 0.3), off);
  let y0 = 0;
  o.linhas.forEach((h, n) => {
    const k = cl(h / 56, 0.5, 1);
    const modo: Modo = { junta: o.semX ? 1.7 : 1.3 + 0.8 * k, raio: [3 * k, 13 * k], quina: [4, 11], salta: o.semX ? 0.12 : 0.36, base: 0.78, claro: o.tint, lasca: 1, jeitos: [0.46, 0.2, 0.34], torta: 0.18, semX: o.semX, k };
    let x0 = o.inicio[n];
    for (const w of o.blocos[n]) {
      const roll = q();
      pedra(p, q, { x: x0, y: y0, w, h }, deOnde(q, th.stone), roll < 0.12 ? 0.78 : roll > 0.9 ? 1.14 : 0.9 + q() * 0.18, modo, off);
      if (q() < o.rachas * 0.8) racha(p, q, x0 + 4 + q() * Math.max(1, w - 8), y0 + 2, 1.2 + q() * 0.8, 10 + q() * h * 1.3, 1.2 + q() * 1.6);
      if (q() < 0.04 + o.wet * 0.3) {
        let x = x0 + 3 + q() * Math.max(1, w - 6);
        const len = Math.min(h * 1.5, 5 + q() * h * (0.5 + o.wet * 0.7));
        const g = 1.5 + q() * 4;
        for (let y = 0; y < len; y++) {
          const lw = g * (1 - (y / len) * 0.7);
          for (let d = -lw; d <= lw; d++) p.tom(Math.round(x + d), y0 + y + 2, 0.74 + (y / len) * 0.22);
          if (o.wet > 0.5) p.tinge(Math.round(x + lw + 1), y0 + y + 2, cal, 0.2 * (1 - y / len));
          x += (q() - 0.5) * 0.7;
        }
      }
      if (q() < o.wet * 0.26) {
        const a = q() * w;
        const c = 9 + q() * Math.min(44, w);
        for (let i = 0; i < c; i++) for (let y = 0; y < 1 + f2[c0(x0 + i, y0)] * 6; y++) p.tinge(Math.round(x0 + ((a + i) % w)), y0 + h - 1 - y, cal, 0.5 - y * 0.06);
      }
      if (o.wet > 0.9 && q() < 0.13)
        for (let x = 2; x < w - 2; x++) {
          const alto = (f2[c0(x0 + x + off, y0)] - 0.42) * 22;
          for (let y = 0; y < alto; y++) {
            const c = f1[c0(x0 + x, y0 + y)];
            p.cor(x0 + x, y0 + 1 + y, [58, 84, 56], 0.62 + c * 0.55);
            p.a[p.i(x0 + x, y0 + 1 + y)] = cl(0.72 + c * 0.24);
          }
        }
      x0 += w;
    }
    y0 += h;
  });
  // os ESCORRIDOS longos: cada um nasce num ponto, desce um trecho, clareia e some
  for (let n = 0; n < o.escorre; n++) {
    let x = q() * o.w;
    const y1 = Math.floor(q() * o.h);
    const len = o.h * (0.3 + q() * 0.6);
    const g = 1.4 + q() * 3.4;
    const k = 0.62 + q() * 0.16;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const lw = g * (1 - t * 0.5) + (Math.sin((y1 + i) * 0.11 + n) > 0.6 ? 0.8 : 0);
      for (let d = -lw; d <= lw; d++) p.tom(Math.round(x + d), y1 + i, k + (1 - k) * t * t);
      if (q() < 0.4 * (1 - t)) p.tom(Math.round(x + lw + 1), y1 + i, 1.12);
      x += (q() - 0.5) * 0.9;
    }
  }
  return p.fim();
}
export function pintaLajes(rects: [number, number, number, number][], ox: number, oy: number, size: number, seed: number, th: Tema, wet: number): Pintura {
  const q = rng(seed ^ 0x19d7);
  const p = new Tela(size, size);
  const off = Math.floor(q() * N);
  const [f1, f2] = campos();
  const terra = mist(th.floorGap, th.floor[0], 0.42);
  argamassa(p, q, th.floorGap, terra, off, 1);
  for (let k = 0; k < (size * size) / 900; k++) {
    const x = q() * size;
    const y = q() * size;
    const R = 1.4 + q() * 2.6;
    const c = deOnde(q, th.floor);
    for (let b = -3; b <= 3; b++)
      for (let a = -3; a <= 3; a++) {
        const d = Math.hypot(a, b);
        if (d > R) continue;
        p.cor(Math.round(x + a), Math.round(y + b), c, 0.82 - (d / R) * 0.25);
        p.a[p.i(Math.round(x + a), Math.round(y + b))] = 0.32 + (1 - d / R) * 0.2;
      }
  }
  for (const [rx, ry, w, h] of rects) {
    const roll = q();
    const funda = roll < 0.08;
    const gasta = q() < 0.6;
    const parte = q() < 0.16;
    const ang = q() * Math.PI;
    const nx = Math.cos(ang);
    const ny = Math.sin(ang);
    const de = (q() - 0.5) * 30;
    const cede = 0.06 + q() * 0.12;
    const X = ox + rx;
    const Y = oy + ry;
    const modo: Modo = { junta: 2.8, raio: [5, 16], quina: [6, 15], salta: 0.14, base: funda ? 0.5 : 0.8, claro: 1, lasca: 1.1, jeitos: [0.55, 0.12, 0.33], torta: 0.2 };
    pedra(p, q, { x: X, y: Y, w, h }, deOnde(q, th.floor), funda ? 0.72 : roll > 0.91 ? 1.14 : 0.85 + q() * 0.22, modo, off, (lx, ly) => {
      let da = 0;
      let dk = 0;
      if (gasta) {
        const m = cl(1 - ((lx - w / 2) / (w / 2)) ** 2 - ((ly - h / 2) / (h / 2)) ** 2);
        da -= m * 0.1;
        dk += m * 0.08;
      }
      if (parte) {
        const i = c0(X + lx + off, Y + ly);
        const d = (lx - w / 2) * nx + (ly - h / 2) * ny - de + (f2[i] - 0.5) * 24 + (f1[i] - 0.5) * 6;
        if (Math.abs(d) < 1.8) {
          da -= 0.5;
          dk -= 0.42;
        } else if (d > 0) da -= cede;
      }
      return [da, dk];
    });
    if (q() < 0.22) racha(p, q, X + 6 + q() * Math.max(1, w - 12), Y + 4, q() * 3, 20 + q() * 70, 2, 0.4);
    if (wet > 0.9 && q() < 0.14)
      for (let k = 0; k < w; k++) {
        const alto = (f2[c0(X + k + off, Y)] - 0.48) * 20;
        for (let y = 0; y < alto; y++) {
          p.cor(X + k, Y + y, [52, 74, 52], 0.6 + f1[c0(X + k, Y + y)] * 0.5);
          p.a[p.i(X + k, Y + y)] = 0.58;
        }
      }
  }
  return p.fim();
}

// A ALTURA NOS CANAIS da textura de relevo: no vermelho, a altura; no verde, a altura borrada em volta (uma caixa de 12 pixels em duas passadas, dando a
// volta no ladrilho). A diferença entre as duas é o relevo que se lê na sombra (patina.ts, §267). (Uma textura cinza qualquer tem os dois iguais: não muda nada)
export function alturaCanais(a: ArrayLike<number>, w: number, h: number): Uint8ClampedArray {
  const R = Math.max(2, Math.round((MEIO ? 6 : 12) * Math.min(1, w / 192)));
  const D = 2 * R + 1;
  const t = new Float32Array(w * h);
  const o = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    const l = y * w;
    let s = 0;
    for (let k = -R; k <= R; k++) s += a[l + ((k % w) + w) % w];
    for (let x = 0; x < w; x++) {
      t[l + x] = s / D;
      s += a[l + ((x + R + 1) % w)] - a[l + ((x - R + w) % w)];
    }
  }
  // (as colunas todas juntas, linha a linha: a mesma conta, na ordem em que a memória está; §317)
  const S = new Float64Array(w);
  for (let k = -R; k <= R; k++) {
    const l = (((k % h) + h) % h) * w;
    for (let x = 0; x < w; x++) S[x] += t[l + x];
  }
  for (let y = 0; y < h; y++) {
    const l = y * w;
    const l1 = ((y + R + 1) % h) * w;
    const l0 = ((y - R + h) % h) * w;
    for (let x = 0; x < w; x++) {
      const i = (l + x) * 4;
      const v = a[l + x];
      o[i] = Math.round((v < 0 ? 0 : v > 1 ? 1 : v) * 255);
      o[i + 1] = Math.round((S[x] / D) * 255);
      o[i + 2] = o[i];
      o[i + 3] = 255;
      S[x] += t[l1 + x] - t[l0 + x];
    }
  }
  return o;
}
