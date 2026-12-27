// OS ÍCONES DAS CONQUISTAS DA STEAM (docs/CONQUISTAS.md, S01 a S39): um por conquista, 256 x 256, em duas versões: `Snn.png` (ganha, em cor) e
// `Snn_apagada.png` (por ganhar: a mesma figura talhada em pedra cinza, sem ouro nem luz). Pixel art numa grade de 64 x 64 (o tamanho em que
// a Steam mostra), ampliada 4 vezes sem borrar.
// Um arquivo só, só com o Node (sem navegador, sem dependência): o motor do desenho, a família (rampas, moldura, fundos, o dado), os 39 ícones
// e, no fim, a gravação e as folhas.
//
// Rodar (em apps/sentenca/):  node tools/conquistas_icones.mjs            todos + as folhas (uns 12 s)
//                             node tools/conquistas_icones.mjs S04 S17    só esses (as folhas não mudam)
// Grava em loja/conquistas/ (fora de public/: não vai no jogo). As folhas de conferência: folha.png (número e nome, os dois estados) e
// folha_64.png (só o tamanho real). Os nomes da folha saem da tabela de docs/CONQUISTAS.md.
//
// REGRAS: a família é a face do dado (pedra escura, filete e cravos de ouro) com UMA figura no meio; a luz vem sempre do alto, à esquerda;
// nenhuma letra, nenhum número, nenhum nome de face; nada que conte a história (a forma da Casa, o Juiz, os finais); os glifos são os do
// léxico (src/story/lexicon.json), lidos dali, nunca copiados à mão.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32 as crcNode, deflateSync } from 'node:zlib';

// ═══════════════════════════════════════════════ O MOTOR DO DESENHO ═══════════════════════════════════════════════
// Há dois jeitos de desenhar, que se misturam:
//  · as coisas com VOLUME são esculpidas em volumes simples (funções de distância) e vistas por uma câmera sem perspectiva; cada pixel fica com UM
//    material (o que mais aparece nele) e UM tom da rampa curta desse material, com a sombra e o contorno do jogo;
//  · o que é TRAÇO (glifo, giz, tinta, chama, o rosto do dado) é posto pixel a pixel por cima.
const G = 64; // a grade do desenho
const IN0 = 7; // o vão da moldura: de 7 a 56
const IN1 = 56;

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const mix = (a, b, t) => a + (b - a) * t;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
const hash = (x, y = 0, z = 0) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
function ruido(x, y, z = 0) {
  const [i, j, k] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const s = (t) => t * t * (3 - 2 * t);
  const [u, v, w] = [s(x - i), s(y - j), s(z - k)];
  const p = (a, b, c) => hash(i + a, j + b, k + c);
  const f = (c) => mix(mix(p(0, 0, c), p(1, 0, c), u), mix(p(0, 1, c), p(1, 1, c), u), v);
  return mix(f(0), f(1), w);
}
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── o papel ──
class Arte {
  constructor() {
    this.c = new Uint8ClampedArray(G * G * 3);
    this.livre = false; // true = desenha também por cima da moldura
  }
  dentro(x, y) {
    return this.livre ? x >= 0 && y >= 0 && x < G && y < G : x >= IN0 && y >= IN0 && x <= IN1 && y <= IN1;
  }
  px(x, y, cor, a = 1) {
    x = Math.round(x);
    y = Math.round(y);
    if (!this.dentro(x, y) || !cor) return;
    if (typeof cor === 'function' && !(cor = cor(x, y))) return;
    const r = typeof cor === 'string' ? hex(cor) : cor;
    const o = (y * G + x) * 3;
    for (let i = 0; i < 3; i++) this.c[o + i] = a === 1 ? r[i] : mix(this.c[o + i], r[i], a);
  }
  get(x, y) {
    const o = (clamp(y, 0, G - 1) * G + clamp(x, 0, G - 1)) * 3;
    return [this.c[o], this.c[o + 1], this.c[o + 2]];
  }
  rect(x, y, w, h, cor, a = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, cor, a);
  }
  // cada pixel do vão pela função (x, y) -> cor ou nada
  cada(f) {
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) if (this.dentro(x, y)) { const c = f(x, y); if (c) this.px(x, y, c); }
  }
  linha(x0, y0, x1, y1, cor, w = 1, a = 1) {
    [x0, y0, x1, y1] = [x0, y0, x1, y1].map(Math.round);
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    const vert = -dy > dx;
    for (;;) {
      for (let k = 0; k < w; k++) this.px(x0 + (vert ? k - ((w - 1) >> 1) : 0), y0 + (vert ? 0 : k - ((w - 1) >> 1)), cor, a);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  tracos(pts, cor, w = 1) {
    for (let i = 1; i < pts.length; i++) this.linha(...pts[i - 1], ...pts[i], cor, w);
  }
  disco(cx, cy, r, cor, a = 1) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.3) this.px(x, y, cor, a);
  }
  poli(pts, cor) {
    this.cada((x, y) => (dentroPoli(pts, x + 0.01, y + 0.01) ? (typeof cor === 'function' ? cor(x, y) : cor) : null));
  }
  sprite(x, y, rows, pal) {
    rows.forEach((l, j) => [...l].forEach((ch, i) => pal[ch] && this.px(x + i, y + j, pal[ch])));
  }
  // uma luz: clareia o que já está no papel na direção da cor, em degraus pontilhados (como o clarão das chamas do jogo)
  luz(cx, cy, r, cor, forca = 0.6, degraus = 5, achata = 1) {
    const L = hex(cor);
    this.cada((x, y) => {
      const d = Math.hypot(x - cx, (y - cy) * achata) / r;
      if (d >= 1) return null;
      const q = Math.floor((1 - d) ** 1.5 * degraus + bayer(x, y) * 0.9) / degraus;
      if (q <= 0) return null;
      const o = this.get(x, y);
      const k = q * forca;
      return o.map((v, i) => Math.min(255, v + (L[i] - v * 0.35) * k * (0.35 + (v / 255) * 0.9)));
    });
  }
}
function dentroPoli(p, x, y) {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
}
function suave(p, n = 2, fecha = true) {
  for (let k = 0; k < n; k++) {
    const o = [];
    const m = p.length;
    if (!fecha) o.push(p[0]);
    for (let i = 0; i < (fecha ? m : m - 1); i++) {
      const [a, b] = [p[i], p[(i + 1) % m]];
      o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    if (!fecha) o.push(p[m - 1]);
    p = o;
  }
  return p;
}

// ── os volumes (1 unidade = 1 pixel; x para a direita, y para CIMA, z para quem olha) ──
const esfera = (r) => (x, y, z) => Math.hypot(x, y, z) - r;
const elipse = (a, b, c) => (x, y, z) => { const k = Math.hypot(x / a, y / b, z / c); return k < 1e-6 ? -Math.min(a, b, c) : (k - 1) * Math.min(a, b, c) * 0.9; };
const caixa = (a, b, c, r = 0) => (x, y, z) => {
  const [p, q, s] = [Math.abs(x) - a + r, Math.abs(y) - b + r, Math.abs(z) - c + r];
  return Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(s, 0)) + Math.min(Math.max(p, q, s), 0) - r;
};
// (cilindro de pé; r0 embaixo, r1 em cima)
const cone = (r0, r1, h, rd = 0) => (x, y, z) => {
  const t = clamp((y + h) / (2 * h));
  const k = 2 * h / Math.hypot(2 * h, r0 - r1);
  const p = (Math.hypot(x, z) - mix(r0, r1, t)) * k + rd;
  const q = Math.abs(y) - h + rd;
  return Math.hypot(Math.max(p, 0), Math.max(q, 0)) + Math.min(Math.max(p, q), 0) - rd;
};
const cilindro = (r, h, rd = 0) => cone(r, r, h, rd);
const toro = (R, r) => (x, y, z) => Math.hypot(Math.hypot(x, z) - R, y) - r; // deitado
const capsula = (a, b, r) => (x, y, z) => {
  const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const h = clamp(((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz));
  return Math.hypot(x - a[0] - dx * h, y - a[1] - dy * h, z - a[2] - dz * h) - r;
};
// sólido de volta: perfil [[raio, altura], …] de baixo para cima, com a parede de grossura g
const casca = (perfil, g) => (x, y, z) => {
  const r = Math.hypot(x, z);
  let d = 1e9;
  for (let i = 1; i < perfil.length; i++) {
    const [ax, ay] = perfil[i - 1];
    const [bx, by] = perfil[i];
    const [ex, ey] = [bx - ax, by - ay];
    const h = clamp(((r - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey));
    d = Math.min(d, Math.hypot(r - ax - ex * h, y - ay - ey * h));
  }
  return d - g;
};
// sólido convexo: planos [nx, ny, nz, d]
const facetas = (pl) => {
  const P = pl.map(([a, b, c, d]) => { const l = Math.hypot(a, b, c); return [a / l, b / l, c / l, d]; });
  return (x, y, z) => { let m = -1e9; for (const [a, b, c, d] of P) { const v = a * x + b * y + c * z - d; if (v > m) m = v; } return m; };
};
const em = (f, x0, y0, z0) => (x, y, z) => f(x - x0, y - y0, z - z0);
const rot = (a) => [Math.cos(a), Math.sin(a)];
const giraX = (f, a) => { const [c, s] = rot(a); return (x, y, z) => f(x, y * c + z * s, z * c - y * s); };
const giraY = (f, a) => { const [c, s] = rot(a); return (x, y, z) => f(x * c - z * s, y, z * c + x * s); };
const giraZ = (f, a) => { const [c, s] = rot(a); return (x, y, z) => f(x * c + y * s, y * c - x * s, z); };
const uniao = (...f) => (x, y, z) => { let m = 1e9; for (const g of f) m = Math.min(m, g(x, y, z)); return m; };
const menos = (f, g) => (x, y, z) => Math.max(f(x, y, z), -g(x, y, z));
const comum = (f, g) => (x, y, z) => Math.max(f(x, y, z), g(x, y, z));
const aspero = (f, amp, esc = 3, s = 0) => (x, y, z) => { const d = f(x, y, z); return d > amp * 3 ? d - amp : d + (ruido(x / esc + s, y / esc, z / esc) - 0.5) * 2 * amp; };

// A pedra lapidada das gemas (a coroa com a mesa e a ponta, oito facetas), de pé, com raio R
function gemaGeo(R, alto = 1) {
  const p = [[0, 1, 0, R * 0.42 * alto]];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const [c, s] = rot(a);
    p.push([c, 0.95 / alto, s, R * 0.725]);
    p.push([c, -0.78 / alto, s, R * 0.79]);
  }
  return facetas(p);
}
// a gema do nicho: o octaedro comprido
const octa = (R, H) => { const p = []; for (let i = 0; i < 4; i++) for (const s of [1, -1]) { const [c, q] = rot((i / 4) * Math.PI * 2 + 0.35); p.push([c / R, s / H, q / R, 1 / Math.hypot(1 / R, 1 / H)]); } return facetas(p); };
// o cristal bruto do capítulo 4: prisma de seis faces com a ponta torta
function cristal(r, h, s = 0) {
  const p = [[0, -1, 0, 0]];
  for (let i = 0; i < 6; i++) {
    const [c, q] = rot((i / 6) * Math.PI * 2 + s);
    p.push([c, 0.02, q, r * (0.85 + 0.3 * hash(i, s))]);
    p.push([c, 0.75 + hash(i, s, 4) * 0.5, q, h * (0.62 + 0.07 * hash(i, s, 7))]);
  }
  return facetas(p);
}

// ── ver os volumes ──
// objs: [{ f, m, b? }] (b = [x, y, z, r], a esfera que o contém, para não gastar). mats: { nome: { r: rampa, t?: (x, y, z, n) => ± tom, e?: brilho próprio, s?: reflexo, d?: pontilhado, lapida?: pedra lapidada } }
const SOL = (() => { const v = [-0.52, 0.72, 0.62]; const l = Math.hypot(...v); return v.map((k) => k / l); })();
function volumes(art, objs, mats, o = {}) {
  const { yaw = 0, pitch = 0, cx = 32, cy = 32, k = 1, amb = 0.24, chave = 0.86, luzes = [], sombra = true, contorno = '#07060c', ss = 3, corte = null, tinta = null } = o;
  const [cw, sw] = rot(yaw);
  const [cp, sp] = rot(pitch);
  // eixos da câmera no mundo
  const X = [cw, 0, -sw];
  const F = [sw * cp, sp, cw * cp]; // para quem olha
  const Y = [-sw * sp, cp, -cw * sp];
  const sol = SOL.map((_, i) => SOL[0] * X[i] + SOL[1] * Y[i] + SOL[2] * F[i]); // (a luz presa à tela: igual em todos os ícones)
  let quem = 0;
  const mapa = (x, y, z) => {
    let m = 1e9;
    for (let i = 0; i < objs.length; i++) {
      const b = objs[i].b;
      if (b) { const l = Math.hypot(x - b[0], y - b[1], z - b[2]) - b[3]; if (l > m || l > 6) { if (l + 1 < m) { m = l + 1; quem = i; } continue; } }
      const d = objs[i].f(x, y, z);
      if (d < m) { m = d; quem = i; }
    }
    return m;
  };
  const marcha = (p, d, t0, t1, eps) => {
    let t = t0;
    for (let i = 0; i < 90 && t < t1; i++) {
      const v = mapa(p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t);
      if (v < eps) return t;
      t += v * 0.85;
    }
    return -1;
  };
  const id = new Int16Array(G * G).fill(-1);
  const fundo = new Float32Array(G * G).fill(-1e9);
  const tom = new Float32Array(G * G);
  const cor = new Array(G * G);
  const N = ss * ss;
  for (let y = 0; y < G; y++)
    for (let x = 0; x < G; x++) {
      if (!art.dentro(x, y) || (corte && !corte(x, y))) continue;
      const hits = new Map();
      for (let q = 0; q < N; q++) {
        const u = (x + ((q % ss) + 0.5) / ss - 0.5 - cx + 0.001) / k;
        const v = -(y + (Math.floor(q / ss) + 0.5) / ss - 0.5 - cy) / k;
        const p = [0, 1, 2].map((i) => X[i] * u + Y[i] * v + F[i] * 90);
        const d = F.map((f) => -f);
        const t = marcha(p, d, 0, 190, 0.02);
        if (t < 0) continue;
        const h = [0, 1, 2].map((i) => p[i] + d[i] * t);
        mapa(...h);
        const ob = quem;
        const e = 0.06;
        const n = [mapa(h[0] + e, h[1], h[2]) - mapa(h[0] - e, h[1], h[2]), mapa(h[0], h[1] + e, h[2]) - mapa(h[0], h[1] - e, h[2]), mapa(h[0], h[1], h[2] + e) - mapa(h[0], h[1], h[2] - e)];
        const l = Math.hypot(...n) || 1;
        for (let i = 0; i < 3; i++) n[i] /= l;
        const M = mats[objs[ob].m];
        const nl = Math.max(0, n[0] * sol[0] + n[1] * sol[1] + n[2] * sol[2]);
        let s = 1;
        const ini = [0, 1, 2].map((i) => h[i] + n[i] * 0.35);
        if (sombra && nl > 0 && marcha(ini, sol, 0.2, 70, 0.02) >= 0) s = 0.16;
        // o canto escuro (a oclusão)
        const a1 = clamp(mapa(h[0] + n[0] * 1.2, h[1] + n[1] * 1.2, h[2] + n[2] * 1.2) / 1.2);
        const a2 = clamp(mapa(h[0] + n[0] * 3.2, h[1] + n[1] * 3.2, h[2] + n[2] * 3.2) / 3.2);
        const ao = 0.35 + 0.35 * a1 + 0.3 * a2;
        const nf = n[0] * F[0] + n[1] * F[1] + n[2] * F[2];
        let br = (amb * (0.75 + 0.25 * (n[0] * Y[0] + n[1] * Y[1] + n[2] * Y[2])) + chave * nl * s) * ao;
        if (M.s) { const hv = [0, 1, 2].map((i) => sol[i] + F[i]); const hl = Math.hypot(...hv); br += M.s * s * Math.max(0, (n[0] * hv[0] + n[1] * hv[1] + n[2] * hv[2]) / hl) ** (M.g ?? 24); }
        // a pedra lapidada: cada faceta tem o seu tom (a luz que entra e volta), sem sombra por cima
        if (M.lapida) br = 0.1 + 0.5 * nl + 0.34 * hash(Math.round(n[0] * 6) + 3, Math.round(n[1] * 6), Math.round(n[2] * 6)) + (nl > 0.93 ? 0.22 : 0);
        const cl = [0, 0, 0];
        for (const L of luzes) {
          const w = [0, 1, 2].map((i) => L.p[i] - h[i]);
          const dl = Math.hypot(...w);
          const f = Math.max(0, 1 - dl / L.r) * L.i * (0.25 + 0.75 * Math.max(0, (w[0] * n[0] + w[1] * n[1] + w[2] * n[2]) / dl));
          const c = L.rgb ?? (L.rgb = hex(L.c));
          for (let i = 0; i < 3; i++) cl[i] += (c[i] / 255) * f;
        }
        if (M.t) br += M.t(...h, n);
        br += M.e ?? 0;
        const z = h[0] * F[0] + h[1] * F[1] + h[2] * F[2];
        const g = hits.get(ob) ?? { n: 0, b: 0, z: -1e9, c: [0, 0, 0], nf: 0 };
        g.n++;
        g.b += br;
        g.nf += nf;
        g.z = Math.max(g.z, z);
        for (let i = 0; i < 3; i++) g.c[i] += cl[i];
        hits.set(ob, g);
      }
      let best = null;
      let tot = 0;
      for (const [ob, g] of hits) { tot += g.n; if (!best || g.n > best.n) best = { ob, ...g }; }
      if (!best || tot * 2 < N) continue;
      const o2 = y * G + x;
      id[o2] = best.ob;
      fundo[o2] = best.z;
      tom[o2] = best.b / best.n;
      cor[o2] = best.c.map((c) => c / best.n);
    }
  // cada pixel: um material, um tom; a quina que está atrás de outra coisa fica um degrau e meio mais escura (o contorno de dentro)
  for (let y = 0; y < G; y++)
    for (let x = 0; x < G; x++) {
      const o2 = y * G + x;
      const viz = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      if (id[o2] < 0) {
        if (contorno && viz.some(([a, b]) => x + a >= 0 && x + a < G && y + b >= 0 && y + b < G && id[o2 + a + b * G] >= 0)) art.px(x, y, contorno);
        continue;
      }
      const M = mats[objs[id[o2]].m];
      const R = M.rgb ?? (M.rgb = M.r.map(hex));
      let i = tom[o2] * R.length;
      let borda = false;
      for (const [a, b] of viz) { const p = o2 + a + b * G; if (id[p] >= 0 && fundo[p] - fundo[o2] > (objs[id[p]].q ?? 2.2)) borda = true; }
      if (borda) i -= 1.6;
      if (M.d) i += (bayer(x, y) - 0.5) * M.d;
      const c = R[clamp(Math.floor(i), 0, R.length - 1)].slice();
      const w = cor[o2];
      if (w && w[0] + w[1] + w[2] > 0.02) {
        for (let j = 0; j < 3; j++) {
          const q = Math.floor(w[j] * 6 + bayer(x, y) * 0.8) / 6; // (a luz das chamas, em degraus)
          c[j] = Math.min(255, c[j] + (borda ? 0.4 : 1) * q * (34 + c[j] * 1.15));
        }
      }
      art.px(x, y, tinta ? tinta(c, x, y) : c);
    }
  return { id, fundo };
}

// ── os glifos (as medidas do ui/Glyph.tsx: a moldura fica a 56/34 de uma casa do meio) ──
// s = passo entre as casas; h = meia moldura; w = grossura das ligações; p = ponto ('+' de 3 px, 'o' de 2x2…); cor pode ser (x, y, parte) => cor
function glifo(art, g, cx, cy, o = {}) {
  const { s = 6, w = 1, wf = w, r = s >= 9 ? 2 : s >= 5 ? 1.45 : 1, cor = '#f4efe2', moldura = null, sulco = null, h = Math.round(s * 1.65) } = o;
  const pt = (i) => [cx + ((i % 3) - 1) * s, cy + (Math.floor(i / 3) - 1) * s];
  const marca = new Set();
  const molda = new Set();
  const T = { livre: true, px: (x, y) => marca.add(Math.round(x) + Math.round(y) * G) };
  T.linha = Arte.prototype.linha;
  T.disco = Arte.prototype.disco;
  const M = { px: (x, y) => molda.add(Math.round(x) + Math.round(y) * G), linha: Arte.prototype.linha };
  const [x0, x1, y0, y1] = [cx - h, cx + h, cy - h, cy + h];
  const lado = { t: [x0, y0, x1, y0], b: [x0, y1, x1, y1], l: [x0, y0, x0, y1], r: [x1, y0, x1, y1] };
  for (const l of { full: 'tblr', U: 'lrb', N: 'ltr', R: 'tlb', L: 'trb', V: 'lr' }[g.F] ?? '') M.linha(...lado[l], 0, wf);
  for (const [a, b] of g.l) T.linha(...pt(a), ...pt(b), 0, w);
  for (const i of g.p) T.disco(...pt(i), g.big.includes(i) ? r + 1 : r, 0);
  for (const i of g.ring) { const [x, y] = pt(i); const R = Math.max(1.5, r + 0.6); for (let j = -4; j <= 4; j++) for (let k = -4; k <= 4; k++) { const d = Math.hypot(j, k); if (d <= R + 0.5 && d > R - 0.6) T.px(x + j, y + k); } }
  const pinta = (set, c) => { for (const q of set) { const x = q % G; const y = (q - x) / G; const k = typeof c === 'function' ? c(x, y) : c; if (k) art.px(x, y, k); } };
  if (sulco) for (const q of [...marca, ...molda]) { const x = q % G; const y = (q - x) / G; if (!marca.has(q + 1 + G) && !molda.has(q + 1 + G)) art.px(x + 1, y + 1, sulco); }
  pinta(molda, moldura ?? cor);
  pinta(marca, cor);
  return { marca, molda, h };
}

// ── o PNG ──
const tab = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = crcNode ?? ((b) => { let c = 0xffffffff; for (const v of b) c = tab[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; });
function bloco(tipo, dado) {
  const b = Buffer.alloc(12 + dado.length);
  b.writeUInt32BE(dado.length, 0);
  b.write(tipo, 4, 'latin1');
  dado.copy(b, 8);
  b.writeUInt32BE(crc(b.subarray(4, 8 + dado.length)), 8 + dado.length);
  return b;
}
function png(w, h, rgb) {
  const l = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) Buffer.from(rgb.buffer, rgb.byteOffset + y * w * 3, w * 3).copy(l, y * (w * 3 + 1) + 1);
  const cab = Buffer.alloc(13);
  cab.writeUInt32BE(w, 0);
  cab.writeUInt32BE(h, 4);
  cab.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', cab), bloco('IDAT', deflateSync(l, { level: 9 })), bloco('IEND', Buffer.alloc(0))]);
}
function amplia(src, w, h, k) {
  const d = new Uint8ClampedArray(w * h * k * k * 3);
  for (let y = 0; y < h * k; y++) for (let x = 0; x < w * k; x++) { const a = (y * w * k + x) * 3; const b = (Math.floor(y / k) * w + Math.floor(x / k)) * 3; d[a] = src[b]; d[a + 1] = src[b + 1]; d[a + 2] = src[b + 2]; }
  return d;
}

// ═══════════════════════════════════════════════ A FAMÍLIA ═══════════════════════════════════════════════

const RAIZ = '/home/user/dungeon-depths/apps/sentenca';
const SAIDA = join(RAIZ, 'loja/conquistas');
const LEX = Object.fromEntries(JSON.parse(readFileSync(join(RAIZ, 'src/story/lexicon.json'), 'utf8')).map((w) => [w.id, w]));
const gl = (id) => { const g = LEX[id]?.g; if (!g) throw new Error(`sem glifo próprio no léxico: ${id}`); return g; };

// ── as rampas (do escuro ao claro; as cores das paletas do jogo) ──
const R = {
  pedra: ['#0d0b14', '#1a1626', '#2a2438', '#3d3650', '#565069', '#78728a', '#a09bac', '#c9c5cf'],
  morna: ['#120d0e', '#231a1a', '#382b28', '#544238', '#75604e', '#9a8268', '#bfa888', '#e0cda8'],
  fria: ['#0a0d18', '#141a2c', '#212b45', '#344363', '#4d6085', '#7288ab', '#a0b4cc', '#d2e0ea'],
  ouro: ['#24140a', '#4a2f12', '#7a5420', '#a87a28', '#d4ac4e', '#f0d880', '#fff6c8'],
  ferro: ['#0b0e14', '#1a2230', '#2a3446', '#3e4c62', '#5c6c86', '#8698b4', '#c2cfe0'],
  couro: ['#1c0906', '#3a130c', '#5c2014', '#7e3320', '#a04a2c', '#c4703f', '#e09a60'],
  papel: ['#3a2a20', '#66503a', '#947650', '#c0a070', '#dcc494', '#efdfb6', '#fbf3d8'],
  giz: ['#5d5a63', '#8d8a90', '#b8b4b2', '#d8d4c8', '#f0ebdc', '#fffdf4'],
  gema: ['#04202e', '#0a4258', '#14708a', '#25a0b8', '#4fd0e2', '#96f0f8', '#e2fdff', '#ffffff'],
  cobre: ['#07150e', '#0e2a1b', '#17442c', '#2a744d', '#4fb880', '#8fe2b4', '#dcffe9'],
  violeta: ['#0b0917', '#171230', '#271f4c', '#3c3270', '#5a4f98', '#857cc0', '#bdb6e6', '#efecff'],
  cinza: ['#111013', '#232126', '#3a373e', '#57535a', '#7c777c', '#a8a29f', '#d3cec6', '#f5f2ea'],
  lacre: ['#24060c', '#4a0c18', '#7a1626', '#a82436', '#d4404c', '#f27468', '#ffc0a8'],
  cera: ['#5a3a24', '#8c6440', '#bf9664', '#e0c088', '#f4e0b0', '#fff6da'],
};
const FOGO = ['#8a2412', '#d6481c', '#ff7a2a', '#ffb02e', '#ffe07a', '#fff8dc'];
const TINTA = '#07060c';
const OURO = '#f0d880';
const GIZ = '#f4efe2';

// ── a moldura da família: a face do dado (pedra escura, o filete de ouro, os quatro cravos, as marcas nos lados) ──
function moldura(a) {
  a.livre = true;
  const P = ['#0a0810', '#17131f', '#231d30', '#332b45', '#4b4160', '#6d6286'];
  for (let y = 0; y < G; y++)
    for (let x = 0; x < G; x++) {
      const d = Math.min(x, y, G - 1 - x, G - 1 - y);
      if (d > 6) continue;
      const cima = y === d;
      const esq = x === d && !cima;
      const dir = G - 1 - x === d && !cima;
      let c;
      if (d === 0) c = P[0];
      else if (d === 1) c = cima ? P[5] : esq ? P[4] : dir ? P[1] : P[1];
      else if (d <= 3) c = P[(cima ? 4 : esq ? 3 : dir ? 2 : 2) - (ruido(x / 2.3, y / 2.3, 5) > 0.6 ? 1 : 0)];
      else if (d === 4) c = cima ? '#f0c860' : esq ? '#d4ac4e' : dir ? '#a87a28' : '#8a6020';
      else if (d === 5) c = P[1];
      else c = P[0];
      a.px(x, y, c);
    }
  // as marcas do filete e os cravos
  for (const s of [20, 43]) for (const [x, y] of [[s, 2], [s, 3], [s, 60], [s, 61], [2, s], [3, s], [60, s], [61, s]]) a.px(x, y, x > 50 || y > 50 ? '#7a5420' : '#c89a40');
  for (const [cx, cy] of [[4, 4], [59, 4], [4, 59], [59, 59]])
    a.sprite(cx - 3, cy - 3, ['...k...', '..kmk..', '.klhmk.', 'kmhhmdk', '.kmmdk.', '..kdk..', '...k...'], { k: '#0a0810', m: '#d4ac4e', h: '#fff0b0', l: '#f0d880', d: '#8a6020' });
  a.livre = false;
}
// a mesma figura, por ganhar: pedra cinza, sem ouro nem luz (o claro e o escuro se redistribuem, para a silhueta não sumir)
function apagada(a) {
  const b = new Arte();
  b.livre = true;
  const T = ['#0e0d13', '#1a1820', '#27242f', '#37333f', '#4a4652', '#645f6b', '#827d87', '#a5a0a8'].map(hex);
  const lum = (x, y) => { const [r, g, bl] = a.get(x, y); return 0.34 * r + 0.5 * g + 0.16 * bl; };
  const L = [];
  for (let y = IN0; y <= IN1; y++) for (let x = IN0; x <= IN1; x++) L.push(lum(x, y));
  L.sort((p, q) => p - q);
  const lo = L[Math.floor(L.length * 0.04)];
  const hi = L[Math.floor(L.length * 0.975)];
  for (let y = 0; y < G; y++)
    for (let x = 0; x < G; x++) {
      const d = Math.min(x, y, G - 1 - x, G - 1 - y);
      const dentro = d >= IN0;
      const t = dentro ? clamp((lum(x, y) - lo) / Math.max(30, hi - lo)) ** 0.82 : clamp(lum(x, y) / 235) * 0.62;
      b.px(x, y, T[Math.min(7, Math.floor(t * 8))]);
    }
  return b;
}

// ── os fundos: uma parede lisa e escura, em blocos, com a luz caindo do alto à esquerda ──
function parede(a, rampa, o = {}) {
  const { lx = 24, ly = 20, claro = 2.9, r = 46, junta = 13, blocos = true, base = 0.35 } = o;
  a.cada((x, y) => {
    const f = Math.floor((y - 1) / junta);
    const bx = x + (f % 2 ? 9 : 0);
    const n = Math.floor(bx / 19);
    const v = base + claro * Math.max(0, 1 - Math.hypot(x - lx, y - ly) / r) + (blocos ? (hash(n, f, 3) - 0.5) * 0.5 : 0) + (ruido(x / 3, y / 3, 9) - 0.5) * 0.7;
    let i = Math.floor(v + (bayer(x, y) - 0.5) * 0.7);
    if (blocos && ((y - 1) % junta === 0 || bx % 19 === 0)) i -= 1;
    return rampa[clamp(i, 0, rampa.length - 1)];
  });
}
const chao = (a, y0, rampa, i0 = 2.4) => a.cada((x, y) => (y >= y0 ? rampa[clamp(Math.floor(i0 - (y === y0 ? -1 : 0) - Math.abs(x - 28) / 20 + (ruido(x / 5, y / 1.6, 2) - 0.5) * 1.2 - (y - y0) / 14), 0, rampa.length - 1)] : null));
// a sombra de contato
const pousa = (a, cx, cy, rx, ry = rx * 0.3) => a.cada((x, y) => { const d = Math.hypot((x - cx) / rx, (y - cy) / ry); return d < 1 && 1 - d > bayer(x, y) * 0.5 ? a.get(x, y).map((v) => v * 0.35) : null; });
const manchas = (k = 0.16, e = 3) => (x, y, z) => (ruido(x / e, y / e, z / e) - 0.5) * k;

// ── a chama do jogo: as três línguas, do vermelho ao branco ──
function chama(a, cx, base, w, h, o = {}) {
  const { lado = 1, cores = FOGO, dobra = 0 } = o;
  const P = [[-0.24, 0], [-0.46, 0.14], [-0.5, 0.34], [-0.38, 0.52], [-0.4, 0.72], [-0.22, 0.56], [-0.12, 0.76], [0.02, 1.04], [0.12, 0.78], [0.14, 0.6], [0.32, 0.72], [0.32, 0.5], [0.48, 0.32], [0.46, 0.12], [0.24, 0]];
  const K = [[1, 1], [0.86, 0.86], [0.68, 0.68], [0.5, 0.5], [0.33, 0.34], [0.17, 0.19]];
  K.forEach(([kw, kh], i) => a.poli(suave(P.map(([u, v]) => [cx + lado * u * w * kw + dobra * v * v * kh, base - v * h * kh - i * 0.5]), 1), cores[i]));
}
const fagulhas = (a, l) => l.forEach(([x, y, c = 2]) => a.px(x, y, FOGO[c]));
const brilho = (a, x, y, n, cor = '#ffffff', fim = '#96f0f8') => { a.px(x, y, cor); for (let k = 1; k <= n; k++) for (const [i, j] of [[k, 0], [-k, 0], [0, k], [0, -k]]) a.px(x + i, y + j, k === n ? fim : cor); };

// ── o rosto do dado em 23 x 16 (o traço de dietex.ts/dierosto.ts, reduzido à mão) ──
const ROSTO = {
  contente: ['....####.......####....', '..##....#.....#....##..', '.......................', '...#####...#...#####...', '..#.hww.#..#..#.hww.#..', '.#..wkw..#.#.#..wkw..#.', '..#.www.#..#..#.www.#..', '...#####...#...#####...', '...........#...........', '...........#...........', '..........###..........', '.......................', '....#.............##...', '....##...........##....', '......###########......', '.......................'],
  sustinho: ['.###.......###.', '#...#.....#...#', '..###..#..###..', '.#ww.#.#.#ww.#.', '.#wkw#.#.#wkw#.', '.#ww.#.#.#ww.#.', '..###.###.###..', '.....#####.....', '.....#ooo#.....', '.....#ooo#.....', '.....#####.....'],
  susto: ['...####.........####...', '.##....#.......#....##.', '.......................', '...#####.......#####...', '..#.....#..#..#.....#..', '.#..www..#.#.#..www..#.', '.#..wkw..#.#.#..wkw..#.', '.#..www..#.#.#..www..#.', '..#.....#..#..#.....#..', '...#####...#...#####...', '..........###..........', '.........#####.........', '........#ooooo#........', '........#ooooo#........', '........#ooooo#........', '.........#####.........'],
  teima: ['.##.................##.', '..###.............###..', '....###.........###....', '......###.....###......', '........#.....#........', '.########..#..########.', '.#..hww.#..#..#.hww..#.', '..#.wkw.#..#..#.wkw.#..', '...#####...#...#####...', '...........#...........', '..........###..........', '.......................', '.......#########.......', '.....##.........##.....', '....#.............#....', '.......................'],
  nao: ['..............#####....', '.............#.....##..', '..#######..........#...', '.#.....................', '...............#####...', '...#####...#..#...ww#..', '.##...wwd..#.#....wwd#.', '.#....ww.#.#.#......#..', '..#######..#..######...', '...........#...........', '...........#...........', '..........###..........', '.......................', '........########.......', '.......#........#......', '.......................'],
};
// o dado de frente, com o lado e o tampo à vista (a pose das figuras das faces, DESIGN.md §318); (x, y) = o canto da face da frente
function dado(a, x, y, rosto, o = {}) {
  const { N = 29, p = 6, corpo = ['#120f1a', '#1c1728', '#262036', '#3a3250', '#574c74', '#8478a4'], ouro = ['#5e4018', '#a87a28', '#e0b450', '#ffe89a'], olho = '#ffffff' } = o;
  const [k0, k1, k2, k3, k4, k5] = corpo;
  for (let i = 1; i <= p; i++)
    for (let j = 0; j < N; j++) {
      a.px(x + j + i, y - i, i === p || j === 0 ? k5 : ruido(j / 3, i / 2, 7) > 0.62 ? k3 : k4); // o tampo
      a.px(x + N - 1 + i, y + j - i + 1, i === p ? k0 : ruido(j / 3, i / 2, 8) > 0.6 ? k0 : k1); // o lado
    }
  // o filete do tampo e o do lado
  for (let j = 4; j < N - 3; j++) (a.px(x + j + 3, y - 3, ouro[2]), a.px(x + N + 2, y + j - 2, ouro[0]));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) a.px(x + i, y + j, ruido(i / 4, j / 4, 3) > 0.62 ? k2 : k1);
  for (let i = 0; i < N; i++) (a.px(x + i, y, k4), a.px(x, y + i, k3), a.px(x + i, y + N - 1, k0), a.px(x + N - 1, y + i, k0));
  for (let i = 2; i < N - 2; i++) (a.px(x + i, y + 2, ouro[2]), a.px(x + 2, y + i, ouro[2]), a.px(x + i, y + N - 3, ouro[1]), a.px(x + N - 3, y + i, ouro[1]));
  const cr = ['.l.', 'lhm', '.m.'];
  for (const [i, j] of [[2, 2], [N - 3, 2], [2, N - 3], [N - 3, N - 3]]) a.sprite(x + i - 1, y + j - 1, cr, { l: ouro[2], h: ouro[3], m: ouro[1] });
  const f = ROSTO[rosto];
  const fx = x + ((N - f[0].length) >> 1);
  const fy = y + Math.round((N - f.length) / 2);
  for (let j = 0; j < f.length; j++) for (let i = 0; i < f[j].length; i++) { const c = f[j][i]; if (c === '#') a.px(fx + i, fy + j + 1, k0); }
  a.sprite(fx, fy, f, { '#': j3(ouro), w: olho, h: olho, k: k1, o: k0, d: olho });
  // o contorno
  const c = TINTA;
  for (let i = 0; i < N; i++) (a.px(x - 1, y + i, c), a.px(x + i, y + N, c), a.px(x + p + i, y - p - 1, c), a.px(x + N + p, y - p + i, c));
  for (let i = 0; i <= p; i++) (a.px(x + i - 1, y - i, c), a.px(x + N - 1 + i, y + N - i, c));
}
// o dado na luz: a pedra um tanto mais clara e o ouro mais aceso (os ícones em que ele é a figura toda)
const VIVO = ['#120f1a', '#2a2140', '#3a2f58', '#5a4c80', '#8472ac', '#b8a8dc'];
const CLARO = ['#8a6020', '#e0b450', '#ffd870', '#fff4b8'];
const j3 = (o) => (x, y) => o[3];
Arte.prototype.sprite = function (x, y, rows, pal) {
  rows.forEach((l, j) => [...l].forEach((ch, i) => { const c = pal[ch]; if (c) this.px(x + i, y + j, typeof c === 'function' ? c(x + i, y + j) : c); }));
};

// uma laje lavrada de frente, com o chanfro, as quinas gastas e a grossura embaixo; devolve a função "está dentro?"
function laje(a, x, y, w, h, rampa, o = {}) {
  const { redonda = 0, lascas = [], tom = 3.4, seed = 1 } = o;
  const den = (i, j) => {
    if (i < x || j < y || i >= x + w || j >= y + h) return false;
    const cx = x + (w - 1) / 2;
    if (redonda && j < y + redonda && ((i - cx) / (w / 2)) ** 2 + ((j - y - redonda) / redonda) ** 2 > 1) return false;
    return !lascas.some(([lx, ly, r]) => Math.hypot(i - lx, j - ly) + (hash(i, j, seed) - 0.5) * 1.2 < r);
  };
  a.cada((i, j) => {
    if (!den(i, j)) return den(i - 1, j - 1) || den(i, j - 1) || den(i - 1, j) || den(i + 1, j) || den(i, j + 1) ? TINTA : null;
    let v = tom + (ruido(i / 4, j / 4, seed) - 0.5) * 1.5 + (ruido(i / 1.5, j / 1.5, seed + 4) - 0.5) * 0.7 - (j - y) / h * 0.9;
    if (!den(i - 1, j) || !den(i, j - 1)) v = tom + 2.3;
    else if (!den(i - 2, j) || !den(i, j - 2)) v = tom + 1.2;
    else if (!den(i + 1, j) || !den(i, j + 1)) v = tom - 2.3;
    else if (!den(i + 2, j) || !den(i, j + 2)) v = tom - 1.2;
    return rampa[clamp(Math.floor(v), 0, rampa.length - 1)];
  });
  return den;
}
// o traço a giz feito à mão: falha e afina
const gizado = (seed, c1 = '#fffaf0', c2 = '#c9c4b8', c3 = '#8d899a') => (x, y) => { const h = hash(x, y, seed); return h > 0.42 ? c1 : h > 0.1 ? c2 : c3; };
const mats = (o) => o;

// ── A FACE DO DADO COM AS GEMAS (S12 a S17, pedido do Pedro): a gema lapidada em cima, vista de frente, encaixada na pedra ──
// (dx, dy) = a distância ao meio da gema, r = o raio dela; devolve a cor, ou nada fora do encaixe: a mesa partida em duas pelo reflexo, a coroa de
// oito facetas (cada uma com o seu tom), o aro de latão e, em volta, o rebaixo na pedra (escuro do lado da luz, claro do outro)
function joia(dx, dy, r) {
  const an = Math.atan2(dy, dx);
  const k = Math.round(an / (Math.PI / 4)); // a faceta
  const oct = Math.hypot(dx, dy) * Math.cos(an - (k * Math.PI) / 4); // (o contorno de oito lados)
  const luz = Math.cos((k * Math.PI) / 4 + Math.PI * 0.75); // 1 = virada para a luz, no alto à esquerda
  const g = R.gema;
  if (oct <= r * 0.5) {
    const t = dx + dy;
    if (t < -r * 0.28) return g[6];
    if (t < r * 0.06) return g[5];
    return t > r * 0.42 ? g[5] : g[4];
  }
  if (oct <= r) return g[luz > 0.9 ? 7 : luz > 0.5 ? 5 : luz > -0.2 ? (k % 2 ? 4 : 3) : luz > -0.8 ? 2 : 3];
  if (oct <= r + 1.05) return luz > 0.5 ? R.ouro[5] : luz > -0.5 ? R.ouro[3] : R.ouro[2];
  if (oct <= r + 2.05) return luz > 0 ? '#05040a' : null;
  return null;
}
// a mesma gema, grande (S12): a coroa tem dois andares de facetas e a mesa, três tons
function joiona(dx, dy, r) {
  const an = Math.atan2(dy, dx);
  const k = Math.round(an / (Math.PI / 4));
  const oct = Math.hypot(dx, dy) * Math.cos(an - (k * Math.PI) / 4);
  const luz = (a) => Math.cos(a + Math.PI * 0.75);
  const g = R.gema;
  if (oct <= r * 0.52) { const t = (dx + dy) / r; return oct > r * 0.52 - 1 && luz((k * Math.PI) / 4) < 0.3 ? g[6] : t < -0.34 ? g[5] : t < -0.08 ? g[7] : t < 0.04 ? g[5] : t < 0.16 ? g[6] : t < 0.44 ? g[5] : g[4]; }
  if (oct <= r) {
    // (as facetas de dentro são triângulos com a base na mesa; as de fora, os pares entre eles)
    const lado = Math.abs(an - (k * Math.PI) / 4) / (Math.PI / 8); // 0 = o meio da faceta, 1 = a quina
    const u = (oct / r - 0.52) / 0.48;
    const l = u < 1 - lado ? luz((k * Math.PI) / 4) : luz(an + (an > (k * Math.PI) / 4 ? 0.35 : -0.35)) - 0.22;
    return g[l > 0.8 ? 6 : l > 0.2 ? 5 : l > -0.2 ? 4 : l > -0.75 ? 3 : 2];
  }
  const l = luz((k * Math.PI) / 4);
  if (oct <= r + 2.2) return oct <= r + 1.1 ? (l > 0 ? R.ouro[3] : R.ouro[4]) : l > 0.5 ? R.ouro[6] : l > -0.5 ? R.ouro[4] : R.ouro[2];
  if (oct <= r + 3.2) return l > 0 ? '#05040a' : null;
  return null;
}
// a face de frente, enchendo a moldura: a pedra escura chanfrada, as cantoneiras de latão com o cravo, e os pontos [coluna, linha] de -1 a 1
function face(a, rampa, pontos, o = {}) {
  const { seed = 1, lx = 14, ly = 12, veio = 0, grande = 0 } = o;
  a.cada((x, y) => {
    const d = Math.min(x - IN0, y - IN0, IN1 - x, IN1 - y);
    const claro = Math.min(x - IN0, y - IN0) <= Math.min(IN1 - x, IN1 - y);
    let v = 3.3 - Math.hypot(x - lx, y - ly) / 27 + (ruido(x / 5, y / 5, seed) - 0.5) * 1.3 + (ruido(x / 1.6, y / 1.6, seed + 3) - 0.5) * 0.5;
    if (veio && Math.abs(ruido(x / 9, y / 13, seed + 8) - 0.5) < veio) v += 0.8;
    if (d < 2) v = (claro ? 5.4 : 0.9) - d * 0.7;
    else if (d === 2) v += claro ? -1.3 : 0.9;
    return rampa[clamp(Math.floor(v), 0, rampa.length - 1)];
  });
  const P = pontos.map(([i, j]) => [31.5 + i * 12, 31.5 + j * 12]);
  if (grande) (a.luz(31.5, 31.5, 31, '#4fd0e2', 0.8, 6), a.luz(36, 36, 22, '#96f0f8', 0.4, 4), a.cada((i, j) => joiona(i - 31.5, j - 31.5, grande)), brilho(a, 23, 23, 2));
  else {
  // a luz que sai de cada gema para a pedra: mais forte do lado oposto ao da luz, por onde ela atravessa
  for (const [x, y] of P) (a.luz(x + 1.5, y + 1.5, 13, '#4fd0e2', 0.75, 5), a.luz(x + 5, y + 5, 7, '#96f0f8', 0.5, 3));
  for (const [x, y] of P) a.cada((i, j) => joia(i - x, j - y, 6));
  for (const [x, y] of P) (a.px(x - 1.5, y - 2.5, '#ffffff'), a.px(x - 2.5, y - 1.5, '#ffffff'), a.px(x - 2.5, y - 2.5, '#ffffff'));
  }
  // as cantoneiras
  const L = ['mhhhhhhhhk', 'hllllllllk', 'hlmmmmmmdk', 'hlmdkkkkk.', 'hlmkhk....', 'hlmkkk....', 'hlmk......', 'hlmk......', 'hldk......', 'kkkk......'];
  const pal = { h: R.ouro[5], l: R.ouro[4], m: R.ouro[3], d: R.ouro[2], k: '#0a0810' };
  const esc = { h: R.ouro[3], l: R.ouro[3], m: R.ouro[2], d: R.ouro[1], k: '#0a0810' };
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) L.forEach((l, j) => [...l].forEach((ch, i) => { if (ch === '.' || (i > 3 && j > 2)) return; a.px(sx > 0 ? IN0 + i : IN1 - i, sy > 0 ? IN0 + j : IN1 - j, (sx + sy > 0 || (sx > 0 && i < 4) || (sy > 0 && j < 3) ? pal : esc)[ch]); }));
}

// ═══════════════════════════════════════════════ OS TRINTA E NOVE ═══════════════════════════════════════════════
const ICONES = {
  // ── o eco de perto: o vulto em volume (cabeça, nariz, queixo, pescoço, ombros), feito de pontos de luz; a palavra acesa dá-lhe de ouro ──
  // f = {cx, cy: o meio da cabeça; k: px por unidade; yaw: 0 = de frente, + vira-se para a direita; pitch; fala: boca aberta; mao: [[x,y,z]...] o braço; claro}
  _eco(a, f, L) {
    const { cx, cy, k, yaw = 0, pitch = 0, fala = 0, mao = null, claro = 1, seed = 1, ouro = 1, corpo = 0 } = f;
    const sm = (p, q, r) => { const h = Math.max(r - Math.abs(p - q), 0) / r; return Math.min(p, q) - h * h * r * 0.25; };
    const elp = (x, y, z, A, B, C) => { const q = Math.hypot(x / A, y / B, z / C); return q < 1e-4 ? -Math.min(A, B, C) : (q - 1) * Math.min(A, B, C); };
    const cap = (x, y, z, p, q, r, r2 = r) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; const t = clamp(((x - p[0]) * d[0] + (y - p[1]) * d[1] + (z - p[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)); return Math.hypot(x - p[0] - d[0] * t, y - p[1] - d[1] * t, z - p[2] - d[2] * t) - mix(r, r2, t); };
    const cab = (x, y, z) => {
      let d = elp(x, y - 0.18, z + 0.12, 0.8, 0.86, 0.98);
      d = sm(d, elp(x, y + 0.36, z - 0.3, 0.56, 0.66, 0.52), 0.35);
      d = sm(d, cap(x, y, z, [0, 0.04, 0.8], [0, -0.22, 0.98], 0.07, 0.12), 0.12);
      d = sm(d, cap(x, y, z, [0, -0.84 - 0.12 * fala, 0.3], [0, -0.86 - 0.14 * fala, 0.62], 0.2), 0.16);
      d = sm(d, Math.hypot(x * 0.6, y + 0.44, z - 0.72) - 0.12, 0.12);
      if (fala) d = Math.max(d, -cap(0, y, z, [0, -0.7, 1.15], [0, -0.64, 0.62], 0.17 * fala, 0.1));
      return d;
    };
    const [c0, s0] = [Math.cos(corpo), Math.sin(corpo)];
    const F = (x, y, z) => {
      let d = cab(x, y, z);
      d = sm(d, cap(x, y, z, [0, -0.6, -0.25], [0, -1.55, -0.42], 0.4, 0.44), 0.15);
      const [u, w] = [x * c0 - z * s0, z * c0 + x * s0];
      let t = cap(u, y, w, [-1.12, -2.05, -0.4], [1.12, -2.05, -0.4], 0.46);
      t = sm(t, elp(u, y + 3.3, w + 0.3, 1.3, 1.75, 0.82), 0.5);
      t = sm(t, cap(u, y, w, [-1.38, -2.1, -0.4], [-1.6, -4.4, -0.4], 0.4), 0.2);
      t = sm(t, cap(u, y, w, [1.38, -2.1, -0.4], [1.6, -4.4, -0.4], 0.4), 0.2);
      if (mao) for (let i = 1; i < mao.length; i++) t = sm(t, cap(u, y, w, mao[i - 1], mao[i], i === 1 ? 0.38 : i === 2 ? 0.27 : 0.2, i === 1 ? 0.3 : 0.2), 0.12);
      return sm(d, t, 0.35);
    };
    const [cw, sw, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
    const W = (x, y, z) => { const Y = y * cp + z * sp; const Z = z * cp - y * sp; return F(x * cw - Z * sw, Y, Z * cw + x * sw); };
    const Z = new Float32Array(G * G).fill(-99);
    const N = [];
    for (let py = 0; py < G; py++) for (let px = 0; px < G; px++) {
      const [x, y] = [(px + 0.5 - cx) / k, (cy - py - 0.5) / k];
      let z = 4, hit = false;
      for (let i = 0; i < 70 && z > -4; i++) { const d = W(x, y, z); if (d < 0.012) { hit = true; break; } z -= d * 0.8; }
      if (!hit) continue;
      const e = 0.03; const n = [W(x + e, y, z) - W(x - e, y, z), W(x, y + e, z) - W(x, y - e, z), W(x, y, z + e) - W(x, y, z - e)]; const l = Math.hypot(...n) || 1;
      Z[py * G + px] = z; N[py * G + px] = n.map((v) => v / l);
    }
    const em = (x, y) => (x < 0 || y < 0 || x >= G || y >= G ? -99 : Z[y * G + x]);
    const AZ = claro > 0.8 ? ['#16234c', '#22356c', '#3a5496', '#7d9cda', '#c4d8fb', '#f4f9ff'] : ['#0d1530', '#152348', '#22356a', '#4a669e', '#86a2d4', '#bcd0f4'];
    const OU = ['#6a3a12', '#b8701c', '#f0a830', '#ffd860', '#fff2b0', '#fffce8'];
    const den = (x, y) => em(x, y) > -90;
    const r = rng(seed * 77 + 5);
    a.cada((x, y) => (!den(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => den(x + i, y + j)) ? '#050812' : null));
    a.cada((x, y) => {
      if (!den(x, y)) return null;
      const n = N[y * G + x];
      const z = em(x, y);
      const v = [L[0] - x, y - L[1], L[2] - z * k];
      const D = Math.hypot(...v);
      const g = ouro * Math.max(0, (n[0] * v[0] + n[1] * v[1] + n[2] * v[2]) / D + 0.15) * clamp(1.25 - D / (f.alcance ?? 34));
      const beira = [[1, 0], [-1, 0], [0, -1], [0, 1]].some(([i, j]) => !den(x + i, y + j));
      const salto = [[1, 0], [-1, 0], [0, -1], [0, 1]].some(([i, j]) => em(x + i, y + j) < z - 0.75);
      const h = r();
      if (beira || salto) return g > 0.16 ? OU[g > 0.42 ? 5 : 4] : AZ[h > 0.18 ? 5 : 4];
      const cima = clamp(n[1] * 0.45 + n[2] * 0.25 - n[0] * 0.12 + 0.35);
      const pele = 1 - n[2]; // (a pele junta os pontos na beira)
      const ponto = (x + y) % 2 === 0 && h < 0.34 + pele * 0.7;
      if (g > 0.34 + bayer(x, y) * 0.1) return OU[clamp(Math.floor(0.6 + g * 4.2 + (ponto ? 0.6 : 0)), 1, 5)];
      if (g > 0.13 && (x + y) % 2 === 0 && h < 0.35 + g * 2) return OU[g > 0.24 ? 3 : 2];
      return ponto ? AZ[cima > 0.55 ? 4 : 3] : AZ[clamp(Math.floor(cima * 2.4 + 0.2), 0, 2)];
    });
  },
  _noite(a, x0, y0) {
    a.cada((x, y) => ['#050812', '#080d1e', '#0c142c', '#121d3c'][clamp(Math.floor(2.9 - Math.hypot(x - x0, y - y0) / 15 + (ruido(x / 5, y / 5, 2) - 0.5) * 0.8 + (bayer(x, y) - 0.5) * 0.8), 0, 3)]);
    a.luz(x0, y0, 25, '#ff9a30', 0.8, 6);
  },
  // a palavra acesa
  _dizer(a, x, y, s, w = 3, r = 2.6) {
    const e = new Arte(); e.cada(() => '#000000'); glifo(e, gl('dizer'), x, y, { s, w, r, cor: '#ffffff' });
    const W = (i, j) => e.get(i, j)[0] > 0;
    a.cada((i, j) => { if (W(i, j)) return null; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) if (W(i + p, j + q)) return '#5a2a08'; return null; });
    a.cada((i, j) => (W(i, j) ? (!W(i, j - 1) || !W(i - 1, j) ? '#fffbe0' : !W(i, j + 1) || !W(i + 1, j) ? '#e8941c' : '#ffd860') : null));
  },
  e1(a) {
    const L = [36, 25, 6];
    ICONES._noite(a, 36, 26);
    ICONES._eco(a, { cx: 51.5, cy: 19, k: 7.6, yaw: -Math.PI / 2, pitch: 0, claro: 0.6, seed: 3, alcance: 28 }, L);
    ICONES._eco(a, { cx: 48.5, cy: 43.5, k: 6.4, yaw: -Math.PI / 2, pitch: 0.25, seed: 7, alcance: 32 }, L);
    ICONES._eco(a, { cx: 17.5, cy: 20.5, k: 9.6, yaw: Math.PI / 2, fala: 1, seed: 1, mao: [[-1.2, -2.2, -0.3], [-1.25, -3.5, 0.55], [-0.9, -2.95, 1.55], [-0.8, -2.62, 1.95]] }, L);
    ICONES._dizer(a, 31, 26, 8);
  },
  e2(a) {
    const L = [35, 22, 4];
    ICONES._noite(a, 35, 23);
    ICONES._eco(a, { cx: 17.6, cy: 19, k: 9.4, yaw: 1.12, corpo: 0.1, fala: 1.1, seed: 1, mao: [[-1.2, -2.2, -0.3], [-1.25, -3.45, 0.5], [-0.8, -2.9, 1.4], [-0.7, -2.55, 1.75]] }, L);
    ICONES._dizer(a, 30.5, 24, 8);
    ICONES._eco(a, { cx: 48, cy: 41, k: 8.8, yaw: Math.PI + 0.12, corpo: Math.PI + 0.12, seed: 5, claro: 0.6 }, L);
  },

  // No Fundo: o poço visto do fundo, com a boca de luz lá em cima
  S01(a) {
    const [cx, cy, rm] = [33, 25, 9.5];
    const pal = R.fria;
    a.cada((x, y) => {
      const [dx, dy] = [x - cx, y - cy];
      const r = Math.hypot(dx, dy);
      const an = Math.atan2(dy, dx);
      if (r < rm) {
        const n = ruido(x / 4 + 2, y / 2.6, 1);
        return r > rm - 1.2 && dy < 2 ? '#7fb0cc' : n > 0.56 ? '#ffffff' : n > 0.42 ? '#e4f3f8' : '#b8dcec';
      }
      const q = Math.log(r / rm) / Math.log(1.31);
      const f = Math.floor(q);
      const u = (an / (Math.PI * 2)) * 13 + (f % 2) * 0.5 + f * 0.13;
      const n = Math.floor(u);
      const [du, dr] = [u - n, q - f];
      if (f === 0) return pal[dx + dy > 1 ? 7 : dx + dy > -7 ? 6 : 5]; // o aro de pedra lavrada
      const larg = (r * Math.PI * 2) / 13;
      const junta = dr < 1.1 / (r * 0.27) || du * larg < 1.1;
      const luz = 0.5 + 0.5 * Math.cos(an - 0.9);
      let v = 6.3 - f * 1.02 + luz * 1.5 + (hash(((n % 13) + 13) % 13, f, 2) - 0.5) * 1.5 + (ruido(x / 2, y / 2, 3) - 0.5) * 0.8;
      if (junta) v -= 2.2;
      else if (dr > 1 - 1.2 / (r * 0.27)) v -= 0.8;
      return pal[clamp(Math.floor(v), 0, 6)];
    });
    a.luz(cx, cy, 34, '#a8d8f0', 0.34, 6);
    // o musgo que desce do aro e o pó no facho
    for (const [x, y] of [[45, 21], [46, 22], [46, 23], [47, 24], [45, 24], [22, 17], [21, 18], [22, 19]]) a.px(x, y, (x + y) % 2 ? '#4a7a52' : '#2f5a44');
    for (const [x, y] of [[29, 42], [36, 47], [24, 38], [40, 41], [32, 52], [20, 47], [44, 50], [34, 38]]) a.px(x, y, '#e8f6fb');
  },

  // Primeira Brasa: o braseiro da Casa, aceso
  S02(a) {
    parede(a, R.morna, { claro: 1.6, lx: 32, ly: 24, r: 34 });
    chao(a, 50, R.morna, 2.6);
    a.luz(32, 24, 30, '#ff8a3d', 0.75, 6);
    pousa(a, 33, 52, 15, 3.5);
    const f = [
      { m: 'pe', f: uniao(em(cilindro(9.4, 1.1, 0.4), 0, -21.6, 0), em(cone(6.4, 2.4, 2, 0.3), 0, -18.8, 0)) },
      { m: 'ferro', f: em(cilindro(2.1, 6), 0, -13, 0) },
      { m: 'ouro', f: em(elipse(3.8, 2.2, 3.8), 0, -13, 0) },
      { m: 'ferro', f: casca([[2, -7.5], [8, -5.6], [11.5, -2], [12.6, 1.6]], 1) },
      { m: 'ouro', f: em(toro(13, 1.25), 0, 2.4, 0) },
      { m: 'brasa', f: em(aspero(cilindro(11.5, 1), 1.2, 2), 0, 1, 0) },
    ];
    volumes(a, f, mats({ pe: { r: R.ferro.slice(0, 6), t: manchas(0.12) }, ferro: { r: R.ferro, s: 0.5, t: manchas(0.12) }, ouro: { r: R.ouro, s: 0.6 }, brasa: { r: ['#5a1a10', '#a8321a', '#ff5a1f', '#ffb02e', '#fff3a8'], e: 0.35 } }), { cx: 32, cy: 31, pitch: 0.3, luzes: [{ p: [0, 9, 4], c: '#ff8a3d', r: 22, i: 0.9 }] });
    chama(a, 32, 31, 21, 23);
    fagulhas(a, [[21, 14, 3], [44, 12, 2], [39, 8, 3], [25, 9, 1], [47, 20, 1], [17, 22, 2]]);
  },

  // Letra de Outra Pessoa: o caderno dela, fechado, com o selo de ouro
  S03(a) {
    parede(a, R.pedra, { claro: 2.4, lx: 22, ly: 16 });
    chao(a, 47, R.pedra, 3);
    pousa(a, 33, 51, 21, 4);
    const [x, y, w, h, p] = [15, 14, 28, 36, 6];
    // o tampo e o corte das folhas (à direita e em cima)
    for (let i = 1; i <= p; i++) {
      for (let j = 1; j < w; j++) a.px(x + j + i, y - i, i === p ? R.couro[4] : R.papel[i % 2 ? 5 : 4]);
      for (let j = 0; j < h; j++) a.px(x + w - 1 + i, y + j - i, i === p ? R.couro[1] : j < 1 || j > h - 2 ? R.couro[1] : R.papel[(i % 2 ? 3 : 2) - (hash(i, Math.floor(j / 4)) > 0.75 ? 1 : 0)]);
    }
    for (let i = 0; i <= p; i++) (a.px(x + i - 1, y - i - (i === p ? 1 : 0), TINTA), a.px(x + w - 1 + i, y + h - i, TINTA));
    for (let j = 0; j <= w; j++) (a.px(x + p + j, y - p - 1, TINTA), a.px(x + j - 1, y + h, TINTA));
    for (let j = 0; j < h; j++) (a.px(x + w + p, y - p + j, TINTA), a.px(x - 1, y + j, TINTA));
    // a capa: o couro gasto
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        let v = 3.9 - (i + j) / 34 + (ruido(i / 5, j / 5, 2) - 0.5) * 1.7 + (ruido(i / 1.4, j / 1.4, 6) - 0.5) * 1;
        if (i === 0 || j === 0) v = 5.6;
        else if (i === w - 1 || j === h - 1) v = 1.2;
        if (i === 4) v = 1;
        if (i === 5) v += 1;
        a.px(x + i, y + j, R.couro[clamp(Math.floor(v), 1, 6)]);
      }
    for (const j of [6, 17, 28]) for (let i = 0; i < 4; i++) (a.px(x + i, y + j, R.couro[5]), a.px(x + i, y + j + 1, R.couro[3]), a.px(x + i, y + j + 2, R.couro[1])); // os nervos da lombada
    for (let j = 3; j < h - 2; j += 2) a.px(x + w - 3, y + j, '#e0b488');
    for (let i = 7; i < w - 3; i += 2) (a.px(x + i, y + 2, '#e0b488'), a.px(x + i, y + h - 3, '#c49468'));
    // as cantoneiras
    for (const [cx, cy, sx, sy] of [[x + w - 1, y, -1, 1], [x + w - 1, y + h - 1, -1, -1]]) for (let i = 0; i < 6; i++) for (let j = 0; j < 6 - i; j++) a.px(cx + sx * i, cy + sy * j, i + j === 5 ? R.ouro[2] : i === 1 && j === 1 ? R.ouro[6] : R.ouro[sy > 0 ? 5 - (j > 1 ? 1 : 0) : 3]);
    // o DADO em ouro, como na capa do jogo
    glifo(a, gl('dado'), x + 16, y + 17, { s: 5, h: 9, wf: 2, r: 1.45, cor: (i, j) => ((i + j) % 5 === 0 ? '#fff6c8' : OURO), moldura: '#d4ac4e', sulco: R.couro[1] });
    // a fita
    a.sprite(x + 20, y + h, ['rr', 'rR', 'rr', 'rR', '.r'], { r: '#d4404c', R: '#8c1a2c' });
  },

  // O Ato (cap. 1): a frase acesa: ACENDER talhado na pedra, em fogo
  S04(a) {
    parede(a, R.morna, { claro: 1.5, lx: 32, ly: 30, r: 32 });
    a.luz(32, 32, 32, '#ff8a3d', 0.55, 6);
    laje(a, 13, 15, 38, 38, R.morna, { tom: 2.8, lascas: [[50, 15, 6], [13, 52, 5], [51, 41, 2.4]], seed: 3 });
    a.cada((x, y) => { const d = Math.hypot(x - 32, y - 14); return d < 13 && y < 34 && y > 14 && (13 - d) / 13 > bayer(x, y) ? a.get(x, y).map((v) => v * 0.55) : null; }); // a fuligem
    chama(a, 32, 27, 13, 18);
    chama(a, 21, 47, 8, 11, { lado: -1 });
    chama(a, 43, 47, 8, 12);
    const q = glifo(a, gl('acender'), 32, 35, { s: 11, w: 3, r: 2.8, cor: '#ffc850', sulco: '#3a1408' });
    for (const o of q.marca) { const x = o % G; const y = (o - x) / G; const viz = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([i, j]) => q.marca.has(x + i + (y + j) * G)).length; if (viz === 4) a.px(x, y, '#fffbe0'); else if (viz === 3) a.px(x, y, '#ffe07a'); }
    a.luz(32, 38, 22, '#ffb02e', 0.6, 5);
    fagulhas(a, [[24, 13, 3], [41, 11, 2], [47, 24, 2], [16, 28, 1], [37, 8, 3], [27, 9, 1]]);
  },

  // A Medida (cap. 2): a balança, o peso de ferro de um lado, uma pedra do outro
  S05(a) {
    parede(a, ['#090c0c', '#121817', '#1b2321', '#26302d', '#323d39', '#424e49'], { claro: 3, lx: 30, ly: 22, r: 40 });
    chao(a, 51, ['#090c0c', '#1b2321', '#323d39', '#4d5a54', '#6e7b74'], 2.8);
    pousa(a, 33, 53, 13, 3);
    const t = 0.2; // a inclinação
    const [c, s] = [Math.cos(t), Math.sin(t)];
    const br = 17;
    const E = [-br * c, 13 - br * s];
    const D = [br * c, 13 + br * s];
    const prato = ([x, y]) => em(casca([[0, -2.4], [4, -1.8], [6.6, 0.4]], 0.75), x, y, 0);
    const pe = -14 + E[1] - 6.4;
    const pd = -14 + D[1] - 6.4;
    volumes(a, [
      { m: 'pe', f: uniao(em(cilindro(9.4, 1, 0.4), 0, -23.4, 0), em(cone(6, 1.6, 2.2, 0.3), 0, -20.4, 0)) },
      { m: 'ferro', f: uniao( em(cone(1.7, 1.3, 16), 0, -3, 0)) },
      { m: 'ouro', f: uniao(em(esfera(2.6), 0, 14, 0), em(cone(1.4, 0.4, 2), 0, 18, 0)) },
      { m: 'ouro', f: uniao(capsula([E[0], E[1], 0], [0, 14, 0], 1.15), capsula([0, 14, 0], [D[0], D[1], 0], 1.15), em(esfera(1.6), E[0], E[1], 0), em(esfera(1.6), D[0], D[1], 0)) },
      { m: 'ouro', f: prato([E[0], pe]) },
      { m: 'ouro', f: prato([D[0], pd]) },
      { m: 'peso', f: uniao(em(cone(4.6, 3.3, 3.4, 0.6), E[0], pe + 2.6, 0), em(giraX(toro(1.6, 0.8), Math.PI / 2), E[0], pe + 7.2, 0)) },
      { m: 'rocha', f: em(aspero(elipse(4.6, 3.6, 4), 0.9, 2.5, 3), D[0], pd + 1.8, 0) },
    ], mats({ pe: { r: R.ferro.slice(0, 6), t: manchas(0.1) }, ferro: { r: R.ferro, s: 0.5, t: manchas(0.1) }, ouro: { r: R.ouro, s: 0.7 }, peso: { r: R.ferro.slice(1), s: 0.7, e: 0.05 }, rocha: { r: ['#1b2321', '#323d39', '#56635d', '#8a968f', '#c4cec8'], t: manchas(0.25, 1.6) } }), { cx: 32, cy: 30, pitch: 0.22 });
    // as correntes
    const proj = (x, y) => [32 + x, 30 - y * Math.cos(0.22)];
    for (const [P, q] of [[E, pe], [D, pd]]) for (const l of [-6, 6]) {
      const [x0, y0] = proj(P[0], P[1] - 1.6);
      const [x1, y1] = proj(P[0] + l, q + 1);
      const n = Math.round(y1 - y0);
      for (let i = 0; i <= n; i++) a.px(x0 + ((x1 - x0) * i) / n, y0 + i, i % 2 ? '#8a6020' : '#f0d880');
    }
  },

  // As Testemunhas (cap. 3): três vultos de pontos de luz
  S06(a) {
    a.cada((x, y) => { const v = 2.4 - Math.hypot(x - 32, y - 24) / 13 + (ruido(x / 4, y / 4, 2) - 0.5) * 1.1 + (bayer(x, y) - 0.5) * 0.8; return ['#05070f', '#0a0f20', '#111a33', '#1b2748', '#28375e'][clamp(Math.floor(v), 0, 4)]; });
    a.luz(32, 24, 24, '#7a98d0', 0.6, 5);
    // a boca da galeria, na rocha
    a.cada((x, y) => { const e = Math.hypot((x - 32) / 25, (y - 41) / 34) + (ruido(x / 4, y / 4, 7) - 0.5) * 0.14; return e > 1.02 ? R.fria[clamp(Math.floor(1.7 + (ruido(x / 3, y / 3, 5) - 0.5) * 2 + (x + y < 50 ? 1 : 0)), 0, 3)] : e > 0.96 ? '#05070f' : null; });
    // cada vulto: a beira cerrada de pontos, o meio ralo (a silhueta é o que lê), mais claro do lado da luz
    const vulto = (cx, topo, k, cor, corpo, seed) => {
      const r = rng(seed);
      const f = (x, y) => {
        const [u, v] = [(x - cx) / k, (y - topo) / k];
        const cab = (Math.hypot(u / 0.82, (v - 6.4) / 1.04) - 6) * 0.9;
        const w = v - 12.4;
        const omb = w < 0 ? 9 : Math.abs(u) - (w < 1.6 ? 2.7 + w * 0.7 : Math.min(13, 4 + Math.sqrt(w - 1.6) * 4.3));
        return Math.min(cab, omb) * k;
      };
      a.cada((x, y) => {
        const d = f(x, y);
        if (d > 0.3) return f(x - 1, y) <= 0.3 || f(x + 1, y) <= 0.3 || f(x, y + 1) <= 0.3 ? '#05070f' : null;
        const beira = f(x - 1, y) > 0.3 || f(x + 1, y) > 0.3 || f(x, y - 1) > 0.3;
        const p = r();
        const luz = x < cx || f(x, y - 1) > 0.3 ? 1 : 0;
        if (beira) return cor[p < 0.1 ? 1 : luz ? 3 : 2];
        const cerca = d > -2.1 * k;
        if ((x + y) % 2 === 0 && p < (cerca ? 0.95 : 0.36)) return cor[cerca ? 1 + luz : p < 0.12 ? 1 : 0];
        return corpo;
      });
    };
    vulto(16, 22, 0.86, ['#26345a', '#4a5c88', '#7f92bc', '#b4c2de'], '#0c1328', 5);
    vulto(48, 22, 0.86, ['#26345a', '#4a5c88', '#7f92bc', '#b4c2de'], '#0c1328', 9);
    vulto(32, 25, 1.2, ['#4a5678', '#8f9ab0', '#d4d4cc', '#fffbe8'], '#10182e', 14);
    for (const [x, y] of [[24, 17], [38, 14], [31, 19], [43, 18], [27, 12], [34, 10], [20, 14]]) a.px(x, y, '#a9b6d0');
  },

  // O Nome (cap. 4): a pedra com a palavra NOME, e o cristal que cresceu em volta
  S07(a) {
    const pal = ['#0a0a0b', '#141413', '#1f1e1c', '#2d2b28', '#3e3b36'];
    parede(a, pal, { claro: 2.6, lx: 26, ly: 22, blocos: false });
    chao(a, 49, ['#0a0a0b', '#16211c', '#23352c', '#35503f'], 2.3);
    a.luz(45, 45, 24, '#4fb880', 0.6, 5);
    pousa(a, 32, 51, 20, 4);
    const terra = ['#141413', '#26231f', '#3e3932', '#5c5449', '#7e7364', '#a4977f', '#cbbd9e'];
    laje(a, 17, 12, 30, 40, terra, { tom: 3.2, redonda: 9, lascas: [[46, 24, 3], [18, 36, 2]], seed: 8 });
    glifo(a, gl('nome'), 32, 30, { s: 6, w: 2, wf: 2, r: 1.45, h: 10, cor: '#f6ecd0', moldura: '#efe2bd', sulco: '#1b1712' });
    const cr = (x, y, r, h, inc, s, m = 'c') => ({ m, f: em(giraZ(giraX(cristal(r, h, s), 0.12), -inc), x, y, 8 - Math.abs(x) * 0.03) });
    volumes(a, [cr(14, -20, 3.4, 18, 0.2, 1), cr(9, -21, 2.6, 11, -0.18, 2), cr(19, -21, 2.8, 12, 0.5, 3), cr(5, -22, 1.8, 6, -0.45, 6), cr(23, -22, 1.7, 6, 0.8, 5), cr(-17, -21, 2.6, 12, -0.32, 4), cr(-21, -22, 2, 7, -0.7, 7), cr(-12, -22, 1.8, 6.5, 0.2, 8)], mats({ c: { r: R.cobre, s: 0.35, g: 12 } }), { cx: 32, cy: 31, pitch: 0.12, amb: 0.34 });
    a.luz(46, 40, 15, '#8fe2b4', 0.35, 4);
  },

  // A Ordem (cap. 5): as lajes que caem uma depois da outra, no chão que é um espelho
  S08(a) {
    a.cada((x, y) => { const v = y < 46 ? 2.5 - Math.hypot(x - 22, y - 18) / 15 : 1.6 - (y - 46) / 16; return R.violeta[clamp(Math.floor(v + (ruido(x / 6, y / (y < 46 ? 6 : 1.4), 3) - 0.5) * 1.2 + (bayer(x, y) - 0.5) * 0.8), 0, 3)]; });
    // (cada uma encostada na seguinte: os ângulos são os de uma fila de lajes de 22 de alto, a 10 uma da outra)
    const A = [0.86, 0.624, 0.324, 0, 0];
    const lajes = A.map((an, i) => ({ m: 'p', q: 0.9, f: em(giraZ(em(caixa(1.6, 11.5, 5, 0.4), -1.6, 11.5, 0), -an), -19 + i * 10, -13, 0) }));
    const o = { cx: 30, cy: 33, yaw: -0.42, pitch: 0.16, amb: 0.2 };
    const mt = mats({ p: { r: R.violeta.slice(1), s: 0.2, t: manchas(0.12, 4) } });
    // o reflexo: as mesmas lajes de cabeça para baixo, apagadas e riscadas
    const esp = new Arte();
    esp.cada(() => '#ff00ff');
    volumes(esp, lajes, mt, { ...o, contorno: null });
    a.cada((x, y) => { if (y < 46) return null; const c = esp.get(x + (y % 3 === 0 ? 1 : 0), 93 - y); return c[0] === 255 && c[1] === 0 ? null : c.map((v, i) => v * 0.4 + [16, 12, 40][i]); });
    volumes(a, lajes, mt, o);
    // o vento de cada queda
    for (const [x, y, l] of [[11, 27, 5], [15, 21, 5], [21, 16, 5]]) { a.linha(x, y, x + l, y - l + 1, '#857cc0'); a.linha(x + 3, y + 1, x + l + 2, y - l + 3, '#3c3270'); }
  },

  // O Silêncio (cap. 6): o sino amarrado
  S09(a) {
    const pal = ['#0e0d10', '#1a181c', '#28252b', '#3a373e', '#57535a'];
    parede(a, pal, { claro: 2.8, lx: 26, ly: 20, blocos: false });
    a.luz(32, 30, 26, '#d3cec6', 0.35, 5);
    pousa(a, 36, 36, 18, 18);
    const perfil = [[16.4, -15], [14, -12], [12, -6], [10.8, 0.5], [9.2, 5.6], [5.6, 9], [0, 10]];
    const raio = (y) => { for (let i = 1; i < perfil.length; i++) if (y <= perfil[i][1]) { const [p, q] = [perfil[i - 1], perfil[i]]; return mix(p[0], q[0], (y - p[1]) / (q[1] - p[1])); } return 0; };
    // a corda: duas voltas apertadas na cintura e o nó na frente (o resto do sino fica à vista: é a silhueta dele que se lê)
    const volta = (y, inc = 0) => (x, Y, z) => { const h = y + x * inc; const r = raio(h) + 1.3; return Math.hypot(Math.hypot(x, z) - r, Y - h) * 0.85 - 1.2; };
    volumes(a, [
      { m: 'ferro', f: uniao(em(giraX(toro(3, 1.2), Math.PI / 2), 0, 13.2, 0), capsula([0, 17, 0], [0, 28, 0], 1.3)) },
      { m: 'sino', f: casca(perfil, 1.2) },
      { m: 'aro', f: em(toro(16.4, 1.6), 0, -15, 0) },
      ...[volta(0.2, 0.07), volta(-3.2, -0.05)].map((v) => ({ m: 'corda', q: 0.9, f: v })),
      { m: 'corda', q: 0.9, f: uniao(em(elipse(3.2, 2.9, 2.6), 0, -1.6, 13.4), capsula([-1, -3, 14], [-3, -11, 17], 1), capsula([1.4, -3, 14], [3.6, -9, 16.4], 1)) },
    ], mats({ sino: { r: R.cinza, s: 0.35, g: 12, t: (x, y, z) => (ruido(x / 2.6, y / 2.6, z / 2.6) - 0.6) * 0.22 }, aro: { r: R.cinza, s: 0.4, g: 12 }, ferro: { r: R.cinza.slice(0, 6) }, corda: { r: ['#2a1a10', '#5c3c22', '#94683a', '#c89a5c', '#ecc88c'], t: (x, y, z) => (((Math.floor((x + y * 1.6) * 0.62) % 2) + 2) % 2 ? 0.1 : -0.16) } }), { cx: 32, cy: 33, pitch: 0.12, amb: 0.2 });
  },

  // O Veredito (cap. 7): a folha dobrada e lacrada, ainda por abrir
  S10(a) {
    parede(a, ['#07060a', '#110d14', '#1c1620', '#2a2230', '#3a3042'], { claro: 3, lx: 26, ly: 22 });
    a.luz(31, 32, 28, '#e0b080', 0.35, 5);
    const g = (x, y) => y - (x - 32) * 0.12; // (a folha um pouco torta: cada coluna desce um tico)
    const [x0, x1, y0, y1] = [10, 53, 18, 47];
    a.cada((x, y) => { const v = g(x - 2, y - 3); return x >= x0 + 2 && x <= x1 + 1 && v >= y0 && v <= y1 ? '#050408' : null; });
    a.cada((x, y) => {
      const v = Math.round(g(x, y));
      if (x < x0 || x > x1 || v < y0 || v > y1) return null;
      if (x === x0 || x === x1 || v === y0 || v === y1) return v === y0 || x === x0 ? '#fff8e0' : '#66503a';
      const meio = (x - 31.5) / 21.5;
      const aba = y0 + (1 - Math.abs(meio)) * 17; // a aba de cima, em bico
      const baixo = y1 - (1 - Math.abs(meio)) * 13;
      let t = 4.6 + (ruido(x / 5, v / 5, 3) - 0.5) * 1.1;
      if (v < aba - 0.5) t += 0.9;
      else if (v < aba + 1.6) t -= 2.2;
      else if (v > baixo) t -= v < baixo + 1.2 ? -0.8 : 0.5;
      else t -= 1.1;
      return R.papel[clamp(Math.floor(t), 0, 6)];
    });
    // a fita e o lacre
    for (const [x, d] of [[27, -1], [34, 1]]) for (let j = 0; j < 14; j++) for (let i = 0; i < 4; i++) if (j < 12 || (d > 0 ? i > j - 12 : i < 16 - j)) a.px(x + i + Math.round(d * j * 0.35), 40 + j, i === 0 ? '#d4404c' : i === 3 ? '#4a0c18' : '#a02840');
    const borda = (x, y, z) => { const n = Math.atan2(y, x); return elipse(10.4 + Math.sin(n * 5 + 1) * 0.7 + Math.sin(n * 3) * 0.6, 10 + Math.sin(n * 4 + 2) * 0.7, 2.6)(x, y, z); };
    volumes(a, [{ m: 'l', f: uniao(menos(borda, em(caixa(30, 30, 3), 0, 0, 4.6)), comum(borda, menos(em(giraX(cilindro(9.4, 4, 0.6), Math.PI / 2), 0, 0, 0), em(giraX(cilindro(7.2, 6), Math.PI / 2), 0, 0, 0)))) }], mats({ l: { r: R.lacre, s: 0.5, g: 10 } }), { cx: 32, cy: 34, amb: 0.3 });
    glifo(a, gl('sentenca'), 32, 34, { s: 3, h: 5, r: 0.5, cor: '#f8a088', moldura: '#f8a088', sulco: '#5a0e1c' });
  },

  // A Casa Inteira: a casa de fora, de noite, com todas as janelas e a porta acesas
  // (o jeito das casas do prólogo: adobe, terraços em degraus, a faixa de dente de serra; NUNCA a forma de um cubo, que contaria a história)
  S11(a) {
    a.cada((x, y) => ['#0e1638', '#182454', '#263a78', '#3a549c', '#5674bc'][clamp(Math.floor((y - 7) / 7.4 + (bayer(x, y) - 0.5) * 0.9), 0, 4)]);
    for (const [x, y, c] of [[11, 11, 1], [17, 17, 0], [24, 10, 0], [52, 13, 1], [50, 20, 0], [54, 21, 0], [10, 22, 0], [28, 13, 1], [15, 23, 0]]) c ? brilho(a, x, y, 1, '#e8f0ff', '#7f9ae0') : a.px(x, y, '#a8bcec');
    // a serra, e o chão
    a.cada((x, y) => (y > 40 + Math.sin(x / 6) * 1.6 + Math.sin(x / 2.7) * 0.7 ? '#1a2450' : null));
    a.cada((x, y) => (y >= 50 ? ['#07070f', '#0d0e1c', '#15172a', '#20223a'][clamp(Math.floor(3.4 - (y - 50) / 2.4 + (ruido(x / 4, y / 1.5, 3) - 0.5)), 0, 3)] : null));
    // [x, topo, largura, tom]: a torre atrás, as alas, o corpo da frente
    const corpos = [[34, 11, 12, 1], [9, 30, 14, 1], [42, 27, 13, 0], [19, 22, 25, 2]];
    for (const [x, y, w, t] of corpos) {
      for (let j = y; j < 51; j++) for (let i = x; i < x + w; i++) {
        const v = 1.3 + t * 0.5 - (i - x) / w * 1.1 + (ruido(i / 4, j / 3, 5) - 0.5) * 1.1;
        a.px(i, j, ['#0a0914', '#110f20', '#19162e', '#231f3e'][clamp(Math.floor(v), 0, 3)]);
      }
      for (let j = y; j < 51; j++) (a.px(x - 1, j, '#07060f'), a.px(x + w, j, '#07060f'));
      // o parapeito do terraço, com a lua em cima, e a faixa
      a.rect(x - 1, y - 2, w + 2, 2, '#2b2648');
      a.rect(x - 1, y - 2, w + 2, 1, '#8fa4dc');
      a.rect(x - 1, y - 3, w + 2, 1, '#07060f');
      if (w > 12) for (let i = 0; i < w; i++) a.px(x + i, y + 1 + [0, 1, 2, 1][i % 4], '#4a4478');
    }
    // as janelas e a porta: grandes, todas acesas
    const luz = ['#fff6cc', '#ffdc7c', '#ffb23e', '#e87c24'];
    const vao = (x, y, w, h, arco) => {
      a.rect(x - 1, y - 1, w + 2, h + 2, '#07060f');
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (arco && j < 2 && (i < 2 - j || i > w - 3 + j)) { a.px(x + i, y + j, '#141226'); continue; }
        const d = Math.hypot((i - (w - 1) / 2) / w, (j - h * 0.62) / h);
        a.px(x + i, y + j, luz[clamp(Math.floor(d * 5.4), 0, 3)]);
      }
      if (!arco) (a.rect(x + ((w - 1) >> 1) + 0, y, 1, h, '#7a3a14'), a.rect(x, y + ((h - 1) >> 1), w, 1, '#7a3a14'), a.rect(x - 1, y + h, w + 2, 1, '#c87830'));
    };
    const J = [[37, 12, 6, 6], [12, 36, 7, 7], [46, 33, 7, 7], [21, 27, 7, 7], [35, 27, 7, 7]];
    for (const [x, y, w, h] of [...J, [27, 38, 9, 13]]) a.luz(x + w / 2, y + h / 2, w + 4, '#ff9a3c', 0.75, 4);
    for (const [x, y, w, h] of J) vao(x, y, w, h);
    vao(27, 38, 9, 13, true);
    // a luz que sai da porta e desce o caminho
    a.cada((x, y) => { if (y < 51) return null; const l = 4.5 + (y - 51) * 1.7; const u = Math.abs(x - 31); return u > l ? null : ['#7a3a14', '#c06a24', '#ffb23e', '#ffdc7c'][clamp(Math.floor(3.6 - (y - 51) * 0.5 - (u / l) * 1.3 + (bayer(x, y) - 0.5)), 0, 3)]; });
  },

  // Um Furo: a face do dado com o ponto do meio, uma gema só, grande e acesa
  S12(a) {
    face(a, ['#070d0c', '#0f1b19', '#182a27', '#243b36', '#34514a', '#54766c', '#86a89c'], [], { seed: 17, lx: 16, ly: 12, grande: 13.5 });
  },

  // Par: a face do dado, duas gemas na diagonal
  S13(a) {
    face(a, ['#0d0a0c', '#1c1722', '#2b2430', '#3d3440', '#544858', '#7c6e80', '#aa9cac'], [[1, -1], [-1, 1]], { seed: 23, lx: 20, ly: 10 });
  },

  // Trinca: a face do dado, três gemas na diagonal
  S14(a) {
    face(a, ['#0b0912', '#171322', '#241e36', '#332b4a', '#463b62', '#6a5c8c', '#9486b8'], [[-1, -1], [0, 0], [1, 1]], { seed: 2 });
  },

  // Quadra: quatro gemas nos cantos, numa pedra mais fria, a luz a cair de cima
  S15(a) {
    face(a, ['#080b12', '#111a28', '#1b2839', '#28394e', '#3a4e66', '#5b738e', '#8aa2ba'], [[-1, -1], [1, -1], [-1, 1], [1, 1]], { seed: 6, lx: 31, ly: 8, veio: 0.02 });
  },

  // Quina: cinco gemas em quincunce, numa pedra mais quente
  S16(a) {
    face(a, ['#100a0e', '#1f1519', '#302227', '#443138', '#5c444a', '#86686a', '#b4948e'], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], { seed: 11, lx: 10, ly: 22 });
  },

  // Dado Cheio: o mesmo dado em três quartos, com os pontos todos acesos
  S17(a) {
    parede(a, ['#07060d', '#0e0b18', '#171226', '#221b36', '#302748'], { claro: 2.2, lx: 32, ly: 28, blocos: false });
    a.luz(32, 32, 30, '#25a0b8', 0.75, 7);
    // o cubo visto de cima a 30 graus: a aresta do tampo anda 2 para o lado e 1 para baixo; a de pé tem 25 (21 x raiz de 2 x cos 30)
    const [X, Y] = [31, 30]; // (o canto da frente; o cubo é simétrico entre as colunas 31 e 32)
    pousa(a, 31.5, 49, 27, 9);
    const L = (x) => (x <= X ? X - x : x - X - 1); // as colunas até o canto da frente
    const face = (x, y) => { const k = L(x); const m = (k + 1) >> 1; if (k > 20 || y < Y - 21 + m || y > Y + 25 - m) return -1; return y <= Y - m ? 0 : x <= X ? 1 : 2; };
    const pedra = [['#4a3e6c', '#54477a'], ['#2e2648', '#372e54'], ['#1c172c', '#221c36']];
    a.cada((x, y) => { const q = face(x, y); return q >= 0 ? pedra[q][ruido(x / 5, y / 4, 4 + q) > 0.55 ? 1 : 0] : face(x + 1, y) + face(x - 1, y) + face(x, y + 1) + face(x, y - 1) > -4 ? TINTA : null; });
    // os pontos: cinco no tampo, quatro à esquerda, um à direita; a mesma gema redonda, deitada em cada face (o círculo vira a elipse da face)
    const T = ['..OOOOOO..', '.Owwllcmo.', 'Owllccmmdo', '.olccmmdo.', '..oooooo..'];
    const E = ['.OO....', 'OwwOO..', 'OwwllO.', 'Owllcco', 'Ollccmo', 'Olccmmo', '.occmmo', '.ocmmdo', '..oomdo', '....oo.'];
    const D = ['....OO.', '..OOllo', '.Owwlco', 'Owwlcco', 'Owlccmo', 'Olccmmo', 'Occmmo.', 'ocmmdo.', 'omdoo..', '.oo....'];
    const P = [[T, 27, 11, 0], [T, 16, 17, 0], [T, 27, 17, 0], [T, 38, 17, 0], [T, 27, 23, 0], [E, 13, 24, 1], [E, 23, 29, 1], [E, 13, 37, 1], [E, 23, 42, 1], [D, 39, 33, 2]];
    // a luz que sai delas para a pedra (por baixo das gemas, para as facetas ficarem nítidas)
    for (const [g, x, y] of P) a.luz(x + g[0].length / 2, y + g.length / 2, y < 24 ? 7 : 9, '#4fd0e2', y < 24 ? 0.4 : 0.8, 4);
    // as arestas: as três da frente claras, as de trás um fio
    for (let k = 0; k <= 20; k++) for (const [x, l] of [[X - k, 0], [X + 1 + k, 1]]) {
      const m = (k + 1) >> 1;
      a.px(x, Y - m, l ? '#b0a0d8' : '#dccff8');
      a.px(x, Y - 21 + m, '#a090cc');
    }
    for (let k = 1; k < 25; k++) (a.px(X, Y + k, '#9c8cc6'), a.px(X + 1, Y + k, '#5c4e84'));
    const N = [{ O: R.ouro[4], o: R.ouro[2] }, { O: R.ouro[4], o: R.ouro[2] }, { O: R.ouro[3], o: R.ouro[1] }];
    for (const [g, x, y, q] of P) a.sprite(x, y, g, { ...N[q], w: '#ffffff', l: R.gema[6], c: R.gema[5], m: R.gema[4], d: R.gema[3] });
    // os cravos de latão nos sete cantos, como no dado do jogo
    for (const [x, y] of [[X, Y], [X, Y + 25], [X, Y - 21], [X - 20, Y - 10], [X + 20, Y - 10], [X - 20, Y + 14], [X + 20, Y + 14]]) a.sprite(x - 1, y - 1, ['.kk.', 'khlk', 'klmk', '.kk.'], { k: '#2a1a10', h: R.ouro[6], l: R.ouro[5], m: R.ouro[3] });
  },

  // Olhar para Cima: as estrelas que fazem VER, pela abertura do teto caído
  S18(a) {
    a.cada((x, y) => ['#070a1c', '#0d1430', '#15204a', '#203066', '#304684'][clamp(Math.floor(1.1 + (y - 7) / 16 + (ruido(x / 9, y / 6, 3) - 0.5) * 1.6 + (bayer(x, y) - 0.5) * 0.9), 0, 4)]);
    const r = rng(77);
    for (let i = 0; i < 46; i++) a.px(9 + r() * 46, 8 + r() * 44, r() > 0.75 ? '#c8d8f8' : r() > 0.4 ? '#6478b0' : '#40528c');
    const s = 11;
    const [cx, cy] = [32, 29];
    glifo(a, gl('ver'), cx, cy, { s, r: 0.4, cor: (x, y) => ((x + y) % 4 === 0 ? '#7f9ae0' : '#b4c8f8') });
    for (const [i, j, n] of [[0, -s, 3], [-s, 0, 3], [0, 0, 2], [s, 0, 3], [0, s, 3]]) {
      a.luz(cx + i, cy + j, 6, '#a8c4ff', 0.8, 3);
      a.disco(cx + i, cy + j, 1, '#ffffff');
      brilho(a, cx + i, cy + j, n, '#ffffff', '#a8c4ff');
    }
    // a beira do teto que caiu
    const den = (x, y) => { const an = Math.atan2(y - 30, x - 32); const e = 22.5 + (ruido(Math.cos(an) * 3 + 9, Math.sin(an) * 3 + 9, 4) - 0.5) * 9 + (y > 38 ? -1 : 0); return Math.hypot(x - 32, (y - 30) * 0.98) > e; };
    a.cada((x, y) => {
      if (!den(x, y)) return den(x - 1, y) || den(x, y - 1) ? '#050714' : null;
      const luz = !den(x - 1, y) || !den(x, y - 1) ? 3 : !den(x + 1, y) || !den(x, y + 1) ? 1 : 0;
      const f = Math.floor(y / 6);
      const j = y % 6 === 0 || (x + (f % 2) * 5) % 10 === 0;
      return R.fria[clamp(Math.floor(1.5 + luz + (hash(Math.floor((x + (f % 2) * 5) / 10), f) - 0.5) * 1.2 - (j ? 1 : 0)), 0, 5)];
    });
  },

  // Já Estive Aqui: a pedra que se soltou da parede, e o que ela guardava
  S19(a) {
    const W = 14;
    const H = 9;
    a.cada((x, y) => {
      const f = Math.floor((y - 6) / H);
      const bx = x + (f % 2 ? 7 : 0) + 3;
      const n = Math.floor(bx / W);
      const [i, j] = [((bx % W) + W) % W, (y - 6) % H];
      if (i === 0 || j === 0) return R.morna[0];
      const v = 3.1 - Math.hypot(x - 22, y - 16) / 26 + (hash(n, f, 1) - 0.5) * 1.1 + (ruido(x / 2.5, y / 2.5, 5) - 0.5) * 1.2 + (i === 1 || j === 1 ? 1 : 0) - (i === W - 1 || j === H - 1 ? 1.1 : 0);
      return R.morna[clamp(Math.floor(v), 0, 5)];
    });
    a.luz(32, 28, 21, '#4fd0e2', 0.6, 5);
    // o vão: dois tijolos a menos
    const [x0, y0, x1, y1] = [23, 20, 42, 36];
    a.rect(x0, y0, x1 - x0 + 1, y1 - y0 + 1, '#030a10');
    a.rect(x0, y0, x1 - x0 + 1, 3, '#010306');
    a.rect(x0, y0, 3, y1 - y0 + 1, '#06202c');
    a.rect(x1 - 2, y0, 3, y1 - y0 + 1, '#14607a');
    a.rect(x0, y1 - 2, x1 - x0 + 1, 3, '#1a7288');
    a.rect(x0, y1, x1 - x0 + 1, 1, '#4fd0e2');
    a.luz(33, 28, 13, '#25a0b8', 0.8, 4);
    volumes(a, [{ m: 'gema', f: octa(6, 7.4) }], mats({ gema: { r: R.gema, lapida: 1 } }), { cx: 33, cy: 27, amb: 0.35, pitch: 0.12 });
    brilho(a, 30, 24, 2);
    // o tijolo tirado, no chão
    a.cada((x, y) => (y > 49 ? R.morna[clamp(Math.floor(2.6 - (y - 50) / 4 + (ruido(x / 4, y / 2, 2) - 0.5)), 0, 3)] : null));
    pousa(a, 36, 53, 15, 3);
    volumes(a, [{ m: 't', f: em(giraY(aspero(caixa(9.5, 4.2, 5, 0.7), 0.35, 2), 0.45), 0, 0, 0) }], mats({ t: { r: R.morna.slice(1), t: manchas(0.16) } }), { cx: 37, cy: 48, pitch: 0.35 });
    for (const [x, y] of [[20, 52], [22, 51], [52, 53], [18, 54], [25, 39], [40, 38]]) (a.px(x, y, R.morna[5]), a.px(x + 1, y, R.morna[3]));
  },

  // Folha Solta: a folha arrancada do caderno, com a letra dela e um desenho
  S20(a) {
    parede(a, R.pedra, { claro: 2.6, lx: 20, ly: 14 });
    const k = (y) => Math.round((y - 32) * -0.2); // (a folha inclinada: as linhas continuam retas)
    const [x0, w, y0, h] = [17, 29, 11, 42];
    const den = (x, y) => { const u = x - x0 - k(y); return y >= y0 && y < y0 + h && u >= Math.round((hash(Math.floor(y / 1.5), 3) - 0.3) * 3.4) && u < w && !(u + (y - y0) > w + h - 11); };
    a.cada((x, y) => (den(x - 3, y - 3) ? '#07060c' : null));
    a.cada((x, y) => {
      if (!den(x, y)) return den(x + 1, y) || den(x - 1, y) || den(x, y + 1) || den(x, y - 1) ? TINTA : null;
      const u = x - x0 - k(y);
      let v = 5.4 - (y - y0) / 26 + (ruido(x / 6, y / 6, 3) - 0.5) * 1.6;
      if (!den(x - 1, y)) v = 6;
      if (!den(x + 1, y) || !den(x, y + 1)) v = 2.2;
      if (y - y0 === 20 || y - y0 === 21) v += y - y0 === 20 ? -1.3 : 0.6; // o vinco
      return R.papel[clamp(Math.floor(v), 1, 6)];
    });
    // a ponta dobrada
    const [dx, dy] = [x0 + w - 11, y0 + h - 1];
    for (let i = 0; i < 11; i++) for (let j = 0; j <= i; j++) { const y = dy - i; const x = dx + k(y) + j - 0; if (i + j < 11) a.px(x + 1, y, j === i ? '#fff8e0' : R.papel[j < 2 ? 2 : 3]); }
    // a letra dela: riscos miúdos que não se leem
    const T = '#4a3226';
    const linha = (y, u0, u1, seed) => { for (let u = u0; u < u1; u++) { const q = hash(u, seed); if (q > 0.2) a.px(x0 + k(y) + u, y + (q > 0.85 ? -1 : 0), q > 0.5 ? T : '#7a5a42'); } };
    [[14, 6, 25], [17, 5, 26], [20, 6, 24], [23, 5, 17]].forEach(([y, p, q], i) => linha(y, p, q, i + 1));
    linha(45, 6, 21, 9);
    linha(48, 5, 17, 11);
    // o desenho: um braseiro
    const bx = x0 + 14 + k(36);
    a.tracos([[bx - 6, 34], [bx + 6, 34]], T);
    a.tracos([[bx - 5, 35], [bx - 3, 37], [bx + 3, 37], [bx + 5, 35]], T);
    a.tracos([[bx, 38], [bx, 41]], T);
    a.tracos([[bx - 4, 42], [bx + 4, 42]], T);
    a.tracos([[bx - 3, 32], [bx - 4, 30], [bx - 1, 26], [bx + 1, 29], [bx + 3, 28], [bx + 3, 32]], '#b0482a');
    a.px(bx, 31, '#b0482a');
    a.px(bx, 32, '#d6783a');
  },

  // Caderno Inteiro: o caderno aberto, gordo de folhas coladas de volta
  S21(a) {
    parede(a, R.morna, { claro: 1.6, lx: 32, ly: 24, r: 34 });
    a.luz(32, 28, 30, '#f0c060', 0.6, 6);
    // a capa, por baixo
    a.poli([[7, 24], [31, 27], [32, 27], [56, 24], [56, 51], [32, 54], [31, 54], [7, 51]], (x, y) => R.couro[y > 48 ? 2 : 3]);
    // as folhas que sobram para fora
    for (const [x, y, w, h, c, d] of [[11, 14, 9, 12, 4, 0], [21, 11, 8, 14, 5, 1], [36, 12, 9, 12, 5, 0], [46, 15, 7, 10, 4, 1]]) {
      a.rect(x - 1, y - 1, w + 2, h, TINTA);
      a.rect(x, y, w, h, R.papel[c]);
      a.rect(x, y, w, 1, R.papel[6]);
      a.rect(x + w - 1, y, 1, h, R.papel[2]);
      for (let j = 2; j < h - 3; j += 3) for (let i = 1; i < w - 2; i++) if (hash(i, j, x) > 0.3) a.px(x + i, y + j, '#7a5a42');
    }
    // as duas páginas, com a curva do miolo
    const topo = (x) => { const u = Math.abs(x - 31.5) / 22; return 25 - Math.round(4.2 * Math.sin(Math.min(1, u) * Math.PI * 0.72)); };
    a.cada((x, y) => {
      const u = Math.abs(x - 31.5);
      if (u > 23) return null;
      const t = topo(x);
      if (y === t - 1) return TINTA;
      if (y < t || y > t + 28) return null;
      if (y > t + 24) return y === t + 28 ? TINTA : R.papel[(y - t) % 2 ? 2 : 4];
      if (u > 22) return x < 32 ? R.papel[6] : R.papel[2];
      let v = 5.7 - (x > 32 ? 0.9 : 0) + (ruido(x / 5, y / 5, 3) - 0.5) * 0.9 - (u < 5 ? (5 - u) * 0.75 : 0) - (u > 18 && x > 32 ? 0.6 : 0);
      if (y === t) v += 1;
      return R.papel[clamp(Math.floor(v), 0, 6)];
    });
    const esc = (x0, x1, dy, s) => { for (let x = x0; x < x1; x++) { const q = hash(x, dy, s); if (q > 0.22) a.px(x, topo(x) + dy + (q > 0.88 ? -1 : 0), q > 0.5 ? '#4a3226' : '#7a5a42'); } };
    for (const d of [4, 7, 10, 19, 22]) esc(12, d === 22 ? 21 : 27, d, 1);
    for (const d of [4, 7, 16, 19, 22]) esc(37, d === 7 ? 46 : 52, d, 2);
    // um desenho e uma palavra copiada
    a.tracos([[15, 37], [15, 33], [18, 31], [21, 33], [21, 37], [15, 37]], '#b0482a');
    glifo(a, gl('livro'), 44, 34, { s: 3, h: 5, r: 0.4, cor: '#8a2c1c', moldura: '#8a2c1c' });
    // a fita
    for (let j = 0; j < 9; j++) (a.px(31, 46 + j, '#d4404c'), a.px(32, 46 + j, '#8c1a2c'));
  },

  // Cartógrafo: o mapa riscado à mão, com o carvão em cima
  S22(a) {
    parede(a, R.morna, { claro: 1.8, lx: 24, ly: 18, blocos: false });
    const on = (x) => Math.round(Math.sin(x / 7) * 0.9);
    const den = (x, y) => { const v = y - on(x); return x >= 9 && x <= 54 && v >= 13 && v <= 51 && !(hash(x, Math.floor(v)) > 0.5 && (x === 9 || x === 54 || v === 13 || v === 51)); };
    a.cada((x, y) => (den(x - 1, y - 2) && !den(x, y) ? '#0a0706' : null));
    a.cada((x, y) => { if (!den(x, y)) return null; let v = 4.9 - (x + y - 40) / 45 + (ruido(x / 7, y / 7, 3) - 0.5) * 1.8; if (!den(x, y - 1) || !den(x - 1, y)) v += 1; if (!den(x, y + 1) || !den(x + 1, y)) v -= 2; if (x === 24 || x === 39) v -= 0.9; if (x === 25 || x === 40) v += 0.6; return R.papel[clamp(Math.floor(v), 1, 6)]; });
    const T = '#5a3c2c';
    const sala = (x, y, w, h) => { a.rect(x, y, w, h, '#c89c62'); for (let i = 0; i < w; i++) (a.px(x + i, y, T), a.px(x + i, y + h - 1, T)); for (let j = 0; j < h; j++) (a.px(x, y + j, T), a.px(x + w - 1, y + j, T)); };
    for (const [x0, y0, x1, y1] of [[20, 21, 27, 21], [20, 23, 27, 23], [15, 25, 15, 31], [17, 25, 17, 31], [31, 26, 31, 31], [33, 26, 33, 31], [21, 35, 28, 35], [21, 37, 28, 37]]) a.linha(x0, y0, x1, y1, T);
    sala(12, 18, 9, 8);
    sala(27, 17, 10, 10);
    sala(12, 31, 10, 10);
    sala(28, 31, 8, 9);
    a.rect(20, 22, 1, 1, '#c89c62');
    // o risco vermelho dele: o caminho pontilhado, o laço em volta da sala que falta
    const V = '#c4302a';
    for (const [x, y] of [[16, 22], [19, 22], [22, 22], [25, 22], [28, 22], [31, 23], [32, 26]]) (a.px(x, y, V), a.px(x + 1, y, V));
    for (let k = 0; k < 40; k++) a.px(32 + Math.cos(k / 6.36) * (6.2 + (k % 13 === 0 ? 0.6 : 0)), 35.5 + Math.sin(k / 6.36) * 6, V);
    a.disco(32, 35.5, 1.2, V);
    // o carvão, apontado, com a ponta no papel
    const fim = [41, 42];
    a.tracos([[fim[0] - 5, 43], [fim[0] - 9, 45], [fim[0] - 13, 44], [fim[0] - 18, 46]], V);
    a.tracos([[fim[0] - 5, 43], [fim[0], 42]], V);
    volumes(a, [
      { m: 'pau', f: capsula([4, 4.4, 5], [23, 23, 14], 2.9) },
      { m: 'ouro', f: capsula([4.4, 4.8, 5], [6.6, 7, 6], 3.2) },
      { m: 'ponta', f: uniao(capsula([0.6, 0.8, 3], [2.6, 2.8, 4], 1), capsula([2, 2.2, 4], [3.6, 3.8, 5], 2)) },
    ], mats({ pau: { r: ['#2a120a', '#4e2414', '#7e3c1e', '#b0602e', '#dc944c', '#ffc888'], t: manchas(0.12, 2) }, ouro: { r: R.ouro, s: 0.6 }, ponta: { r: ['#2a0808', '#7a1a18', '#c4302a', '#f0685a'] } }), { cx: fim[0], cy: fim[1], amb: 0.3 });
  },

  // Eu Sabia: o dado, contente
  S23(a) {
    parede(a, R.pedra, { claro: 2.2, lx: 28, ly: 24, r: 38 });
    // os raios atrás dele
    a.cada((x, y) => { const [dx, dy] = [x - 32, y - 32]; const an = Math.atan2(dy, dx) + 0.13; const d = Math.hypot(dx, dy); const raio = Math.abs((((an / (Math.PI * 2)) * 12) % 1 + 1) % 1 - 0.5) < 0.23; return raio && d < 36 ? (d < 27 ? '#c08430' : d < 32 ? '#94601f' : '#5e3c18') : null; });
    a.luz(32, 32, 30, '#ffc850', 0.75, 6);
    dado(a, 14, 21, 'contente', { N: 31, corpo: VIVO, ouro: CLARO });
    brilho(a, 12, 14, 2, '#fff6c8', '#f0c860');
    brilho(a, 53, 46, 2, '#fff6c8', '#f0c860');
    a.px(50, 9, '#fff6c8');
    a.px(9, 44, '#f0c860');
  },

  // Fluente: o rolo cheio de escrita
  S24(a) {
    parede(a, R.pedra, { claro: 2.6, lx: 22, ly: 14 });
    const [x0, x1, y0, y1] = [9, 54, 15, 48];
    a.rect(x0 + 2, y0, x1 - x0 + 2, y1 - y0 + 6, '#07060c');
    a.cada((x, y) => { if (x < x0 || x > x1 || y < y0 || y > y1) return null; let v = 5.5 - (x - x0) / 40 - (y > y1 - 4 ? (y - y1 + 4) * 0.5 : 0) - (y < y0 + 5 ? (y0 + 5 - y) * 0.7 : 0) + (ruido(x / 6, y / 6, 2) - 0.5) * 1.1; if (x === x0) v = 6; if (x === x1) v = 2; return R.papel[clamp(Math.floor(v), 1, 6)]; });
    // (os verbos: sem moldura, cada um se lê inteiro)
    const frases = [['ver', 'dizer', 'acender'], ['contar', 'seguir', 'escrever']];
    frases.forEach((f, j) => f.forEach((id, i) => glifo(a, gl(id), 17 + i * 15 - (id === 'dizer' ? 2 : 0), 25 + j * 14, { s: 5, r: 1, cor: id === 'acender' ? '#b8321a' : '#2c1c18' })));
    const rolo = (y) => ({ m: 'papel', f: em(giraZ(cilindro(3.4, 23, 0.4), Math.PI / 2), 0, y, 0) });
    const pau = (y) => ({ m: 'pau', f: uniao(...[-1, 1].map((s) => em(giraZ(cilindro(1.6, 2.4, 0.5), Math.PI / 2), s * 23, y, 0))) });
    volumes(a, [rolo(18.5), rolo(-18.5), pau(18.5), pau(-18.5)], mats({ papel: { r: R.papel, t: (x, y, z) => (ruido(x / 5, y, z) - 0.5) * 0.12 }, pau: { r: R.ouro, s: 0.5 } }), { cx: 31.5, cy: 31.5, amb: 0.3 });
  },

  // Sem Sotaque: a fala perfeita: um balão de ouro, com DIZER talhado, entre dois ramos de louro
  S25(a) {
    parede(a, ['#0c0a14', '#171226', '#221a38', '#30254c', '#403264'], { claro: 3, lx: 31, ly: 26, r: 38, blocos: false });
    a.luz(31.5, 28, 27, '#f0c860', 0.5, 6);
    // os louros: cada ramo sobe do pé, em arco; as folhas aos pares, a de fora e a de dentro
    const verde = ['#0a1a10', '#1d4a2a', '#3a7a3c', '#6cae4c', '#b4dc78'];
    const folha = (x, y, an, l) => {
      const [c, s] = [Math.cos(an), Math.sin(an)];
      const den = (px, py, m) => { const u = (px - x) * c + (py - y) * s; const v = (py - y) * c - (px - x) * s; return u >= -m && u <= l + m && Math.abs(v) <= 0.25 + m + 1.9 * Math.sin(Math.PI * clamp(u / l) ** 0.8) ? [u, v] : null; };
      a.cada((i, j) => (den(i, j, 0.75) ? verde[0] : null));
      a.cada((i, j) => { const q = den(i, j, 0); if (!q) return null; const alto = q[1] * c - 0 < 0 === c > 0 || Math.abs(c) < 0.3 ? q[1] * (c >= 0 ? 1 : -1) < 0 : false; return Math.abs(q[1]) < 0.4 && q[0] < l * 0.75 ? verde[2] : alto ? verde[4] : verde[3 - (q[0] < l * 0.3 ? 1 : 0)]; });
    };
    for (const m of [-1, 1]) {
      const P = (g) => [31.5 + m * Math.sin(g) * 20.2, 31 + Math.cos(g) * 20.2]; // (g = 0 embaixo, no pé; cresce para cima)
      const pts = [];
      for (let g = 0.08; g < 2.42; g += 0.12) pts.push(P(g));
      a.tracos(pts, verde[1], 2);
      for (let g = 0.36; g < 2.45; g += 0.345) {
        const [x, y] = P(g);
        const t = Math.atan2(-Math.sin(g), m * Math.cos(g)); // (a direção em que o ramo sobe)
        folha(x, y, t + m * 0.62, 7);
        if (g > 0.6) folha(x, y, t - m * 0.7, 6);
      }
      folha(...P(2.45), Math.atan2(-Math.sin(2.45), m * Math.cos(2.45)), 6);
    }
    // o laço que os prende
    a.sprite(27, 48, ['.kk....kk.', 'krrk..krrk', 'krRrkkrRrk', '.krrwwrrk.', '..krRRrk..', '.krrkkrrk.', 'krrk..krrk', '.kk....kk.'], { k: '#16060a', r: '#d4404c', R: '#8c1a2c', w: '#ff9a8c' });
    // o balão
    const B = [[20, 15], [43, 15], [46, 18], [46, 35], [43, 38], [35, 38], [28, 45], [28, 38], [20, 38], [17, 35], [17, 18]];
    const den = (x, y) => dentroPoli(B, x + 0.01, y + 0.01);
    a.cada((x, y) => (!den(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1], [-1, -1]].some(([i, j]) => den(x + i, y + j)) ? '#140a06' : null));
    a.cada((x, y) => {
      if (!den(x, y)) return null;
      if (!den(x - 1, y) || !den(x, y - 1)) return R.ouro[6];
      if (!den(x + 1, y) || !den(x, y + 1)) return R.ouro[2];
      if (!den(x - 2, y) || !den(x, y - 2)) return R.ouro[5];
      if (!den(x + 2, y) || !den(x, y + 2)) return R.ouro[3];
      const t = x + y - 48;
      return t > -9 && t < -5 ? R.ouro[6] : t > -4 && t < -2 ? R.ouro[5] : t < 8 ? '#e4bc58' : R.ouro[4];
    });
    glifo(a, gl('dizer'), 29, 27, { s: 7, w: 2, r: 1.9, cor: '#4a2408', sulco: '#fff2b0' });
    brilho(a, 43, 17, 2, '#ffffff', '#fff0a8');
  },

  // Pelo Menos Honesto: o dado olha para o lado, com a PERGUNTA no ar
  S26(a) {
    parede(a, R.fria, { claro: 2.4, lx: 24, ly: 20 });
    chao(a, 51, R.fria, 2.6);
    pousa(a, 27, 53, 18, 3);
    a.luz(24, 34, 28, '#a0c0f0', 0.55, 6);
    dado(a, 9, 24, 'nao', { N: 28, p: 5, corpo: VIVO, ouro: CLARO });
    // o balão dele, com a marca PERGUNTA
    const B = [[35, 8], [54, 8], [56, 10], [56, 25], [54, 27], [44, 27], [38, 32], [40, 27], [35, 27], [33, 25], [33, 10]];
    a.poli(B.map(([x, y]) => [x + 1, y + 1.5]), '#07060c');
    a.poli(B, (x, y) => (y > 24 || x > 53 ? '#c8c4d0' : '#f4f1ea'));
    a.tracos([...B, B[0]], TINTA);
    glifo(a, gl('perg'), 44, 18, { s: 6, r: 1.45, w: 1, cor: '#2a2140' });
  },

  // Minha Letra: EU, a giz, com o giz ainda na ponta do traço
  S27(a) {
    parede(a, R.pedra, { claro: 1.6, lx: 20, ly: 14 });
    laje(a, 9, 10, 46, 45, ['#0b0c10', '#12141a', '#1a1d25', '#242832', '#313743', '#465060', '#6a7686'], { tom: 2.4, lascas: [[9, 54, 4], [54, 11, 3]], seed: 12 });
    const g = gizado(7);
    // o pó de giz apagado, por baixo
    a.cada((x, y) => { const d = Math.hypot((x - 27) / 17, (y - 34) / 15); return d < 1 && (1 - d) * 0.42 > bayer(x, y) + (ruido(x / 3, y / 3) - 0.5) * 0.4 ? '#3f4756' : null; });
    glifo(a, gl('eu'), 26, 33, { s: 7, h: 12, wf: 3, w: 3, r: 3, cor: g, moldura: g });
    volumes(a, [{ m: 'giz', f: menos(giraZ(em(cilindro(3.3, 9.5, 0.8), 0, 10.4, 0), -0.95), em(esfera(0.1), 0, 0, 0)) }], mats({ giz: { r: R.giz, t: manchas(0.12, 2) } }), { cx: 39, cy: 21, amb: 0.34 });
    for (const [x, y] of [[41, 25], [43, 28], [40, 30], [42, 34], [44, 40], [41, 37], [43, 46], [36, 49], [30, 50]]) a.px(x, y, (x + y) % 3 ? '#d8d4c8' : '#8d8a90');
  },

  // Boa Conversa: dois balões, um a giz e um de pontos de luz
  S28(a) {
    a.cada((x, y) => ['#070a16', '#0f172e', '#1a2748', '#283a68', '#38508a'][clamp(Math.floor(3.4 - Math.hypot(x - 32, y - 30) / 12 + (ruido(x / 4, y / 4, 2) - 0.5) * 1.1 + (bayer(x, y) - 0.5) * 0.8), 0, 4)]);
    // o do eco, atrás: um balão de pontos de luz
    const r = rng(8);
    const B = [[28, 8], [54, 8], [56, 10], [56, 32], [54, 34], [51, 34], [53, 41], [43, 34], [28, 34], [26, 32], [26, 10]];
    const den = (x, y) => dentroPoli(B, x + 0.01, y + 0.01);
    a.cada((x, y) => { if (!den(x, y)) return null; const b = !den(x - 1, y) || !den(x + 1, y) || !den(x, y - 1) || !den(x, y + 1); const c = !den(x - 2, y) || !den(x + 2, y) || !den(x, y - 2) || !den(x, y + 2); const q = r(); return b ? (q < 0.8 ? '#fffbe8' : '#a9b6d0') : c && (x + y) % 2 ? '#a9b6d0' : (x + y) % 2 && q < 0.2 ? '#4a5c88' : '#111b38'; });
    a.luz(41, 20, 17, '#c4d4f8', 0.35, 4);
    glifo(a, gl('bom'), 41, 21, { s: 5, h: 9, r: 1.45, w: 1, wf: 1, cor: '#fffdf0', moldura: '#c4d0e8' });
    // o dele, na frente: cheio de giz
    const C = [[10, 28], [35, 28], [37, 30], [37, 48], [35, 50], [21, 50], [12, 56], [14, 50], [10, 50], [8, 48], [8, 30]];
    a.poli(C.map(([x, y]) => [x + 1.5, y + 1.5]), '#05070f');
    const g = gizado(5, '#fffdf4', '#ece7da', '#cfcac0');
    a.poli(C, g);
    a.tracos([...C, C[0]], '#07060c');
    glifo(a, gl('amigo'), 23, 39, { s: 5, h: 8, r: 1.45, w: 1, wf: 1, cor: '#141a30', moldura: '#2c3a68' });
  },

  // Era Uma Vez: a história a giz na laje, como nos filmes do Contador: alguém, um fogo e uma estrela
  S29(a) {
    parede(a, R.morna, { claro: 1.8, lx: 24, ly: 16 });
    laje(a, 7, 7, 50, 50, ['#15131c', '#211d2b', '#2e2939', '#3b3548', '#4b445a', '#645c74', '#8a8298'], { tom: 2.3, seed: 9, lascas: [[7, 56, 4], [56, 7, 3]] });
    a.luz(42, 34, 27, '#ff9a48', 0.75, 6);
    const c = '#fffbec';
    const g = gizado(9, c, '#f0e8d2', '#d2c8ac');
    for (const [y, d] of [[10, 1], [53, -1]]) for (let x = 10; x < 54; x++) { const t = (x - 10) % 8; a.px(x, y + d * (t < 4 ? t : 8 - t), g); } // a faixa de dente de serra
    // o boneco de ampulheta, cheio de giz, a contar com os braços
    const px = 22;
    a.disco(px, 21, 3.4, g);
    a.poli([[px - 7, 26], [px + 7.5, 26], [px, 34.5]], g);
    a.poli([[px, 31], [px + 6, 39.6], [px - 6, 39.6]], g);
    const t = (l) => a.tracos(l.map(([x, y]) => [px + x, y]), g, 2);
    t([[-6, 26], [-10, 31], [-8, 36]]);
    t([[6, 26], [11, 23], [13, 17]]);
    t([[-3, 39], [-5, 47], [-7, 47]]);
    t([[3, 39], [5, 47], [7, 47]]);
    // o braseiro a giz, com o fogo aceso
    const b = 44;
    chama(a, b, 35, 13, 17, { cores: ['#c4481c', '#ff7a2a', '#ffb02e', '#ffe07a', '#fff8dc', '#ffffff'] });
    a.poli([[b - 8, 35], [b + 8.5, 35], [b + 5, 40], [b - 5, 40]], g);
    a.tracos([[b, 40], [b, 45]], g, 2);
    a.tracos([[b - 5, 47], [b + 5, 47]], g, 2);
    a.linha(11, 49, 52, 49, '#d2c8ac');
    brilho(a, 33, 16, 2, c, c); // a estrela
  },

  // Plateia Fiel: as cabeças da plateia, contra a parede acesa da história
  S30(a) {
    a.cada(() => '#0a0810');
    a.cada((x, y) => { const d = Math.hypot((x - 32) / 25, (y - 24) / 18); return d < 1.25 ? ['#1a0f10', '#3a1e14', '#6a3a1c', '#a8682c', '#dca050', '#f8d088'][clamp(Math.floor((1.25 - d) * 5.6 + (bayer(x, y) - 0.5) * 0.9), 0, 5)] : null; });
    // o desenho na parede: o contador, os braços abertos, e o que ele conta em volta
    const c = '#fffbe8';
    const p = (l, w = 2) => a.tracos(l, c, w);
    a.disco(32, 14, 2.3, c);
    p([[27, 19], [37, 19], [32, 25], [27, 19]], 1);
    a.poli([[27, 19], [37.5, 19], [32, 26]], c);
    a.poli([[32, 23], [36, 30], [27.6, 30]], c);
    p([[27, 19], [21, 16], [18, 11]]);
    p([[37, 19], [43, 16], [46, 11]]);
    brilho(a, 15, 21, 2, c, c);
    a.tracos([[46, 25], [46, 20], [49, 17], [52, 20], [52, 25], [46, 25]], c);
    // as fileiras: as de trás ainda na luz, as da frente quase pretas, só com o fio de luz em cima da cabeça e dos ombros
    const fila = (cs, r, corpo, luz) => {
      const um = ([cx, cy], x, y) => { const [u, v] = [x - cx, y - cy]; const w = v - r - 0.4; return Math.hypot(u / 0.86, v) <= r + 0.2 || (Math.abs(u) <= r * 0.42 && v > 0) || (w >= 0 && Math.abs(u) <= Math.min(r * 1.75, r * 0.6 + Math.sqrt(w) * r * 0.62)); };
      const den = (x, y) => cs.some((c) => um(c, x, y));
      for (const c of cs) a.cada((x, y) => { if (!um(c, x, y)) return um(c, x, y + 1) || um(c, x + 1, y) || um(c, x - 1, y) ? TINTA : null; return !um(c, x, y - 1) || (y < c[1] + r && !um(c, x - 1, y)) ? luz : corpo; });
      return den;
    };
    fila([[12, 35], [22, 34], [32, 35], [42, 34], [52, 35]], 3.4, '#4a2418', '#ffce7c');
    fila([[17, 43], [32, 44], [47, 43]], 5, '#241016', '#d8843c');
    fila([[8, 52], [25, 53], [40, 53], [56, 52]], 5.6, '#0c0910', '#7a4028');
  },

  // A Casa Recusou: a argola da porta que julga, batida, e a porta que não abriu
  S31(a) {
    // a folha: tábuas velhas com as cintas de ferro
    a.cada((x, y) => {
      const t = Math.floor((x - 5) / 11);
      const i = (x - 5) % 11;
      let v = 2.8 - Math.hypot(x - 22, y - 16) / 26 + (hash(t, 2) - 0.5) * 0.9 + (ruido(x / 1.2, y / 9, t) - 0.5) * 2;
      if (i === 0) v = 0;
      else if (i === 1) v += 1;
      return ['#140a08', '#28150f', '#40241a', '#5a3626', '#784c34', '#986848'][clamp(Math.floor(v), 0, 5)];
    });
    for (const y0 of [10, 47]) a.cada((x, y) => { const j = y - y0; if (j < 0 || j > 7) return null; const v = j === 0 ? 5 : j === 7 ? 1 : 3 + (ruido(x / 2, y / 2, 4) - 0.5) * 1.4 - x / 70; return R.ferro[clamp(Math.floor(v), 0, 5)]; });
    for (const y of [13, 50]) for (const x of [10, 21, 43, 54]) (a.rect(x - 1, y, 3, 3, R.ferro[1]), a.rect(x - 1, y, 2, 2, R.ferro[5]), a.px(x - 1, y, R.ferro[6]));
    // o clarão frio da recusa, por trás da argola
    a.luz(32, 34, 24, '#e04848', 0.75, 6);
    pousa(a, 35, 38, 14, 14);
    volumes(a, [
      { m: 'ferro', f: em(giraX(cone(7.6, 6.4, 1.4, 0.5), Math.PI / 2), 0, 9.5, 0) },
      { m: 'claro', f: uniao(...[0, 1, 2, 3].map((k) => em(esfera(1.1), Math.cos(k * 1.571 + 0.785) * 5.2, 9.5 + Math.sin(k * 1.571 + 0.785) * 5.2, 1.6))) },
      { m: 'ferro', f: em(esfera(2.8), 0, 9.5, 3) },
      { m: 'ferro', f: comum(em(giraX(toro(11, 2.3), Math.PI / 2), 0, -2.6, 4.6), (x, y) => -y - 5) },
      { m: 'claro', f: comum(em(giraX(toro(11, 2.45), Math.PI / 2), 0, -2.6, 4.6), (x, y) => y + 5) },
      { m: 'ferro', f: em(caixa(5.5, 2.4, 1, 0.5), 0, -16.2, 0) },
    ], mats({ ferro: { r: R.ferro, s: 0.7, g: 14, t: manchas(0.12, 2) }, claro: { r: ['#2a3446', '#4a5a74', '#7a8ca8', '#aebccf', '#dfe8f0', '#ffffff'], s: 0.8, g: 14 } }), { cx: 32, cy: 32, amb: 0.24, luzes: [{ p: [0, -6, -3], c: '#ff4030', r: 20, i: 0.6 }] });
    // o baque
    for (const [x0, y0, x1, y1] of [[17, 44, 12, 46], [47, 44, 52, 46], [19, 38, 14, 38], [45, 38, 50, 38]]) a.linha(x0, y0, x1, y1, '#ff9a80');
  },

  // Teimosia: o dado, todo remendado, de cara fechada
  S32(a) {
    parede(a, R.pedra, { claro: 2.4, lx: 24, ly: 18, junta: 11 });
    chao(a, 51, R.pedra, 2.8);
    pousa(a, 33, 53, 20, 3.4);
    dado(a, 13, 21, 'teima', { N: 30, p: 6 });
    // as lascas e as rachaduras
    const K = '#07060c';
    a.sprite(13, 45, ['p.....', 'pp....', 'ppp...', 'pppp..', 'pppkk.', 'kkkk..'], { p: '#4a4260', k: K });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4 - i; j++) a.px(12 + j, 51 - i, R.pedra[i === 0 ? 1 : 2]);
    a.tracos([[42, 50], [39, 47], [40, 44], [37, 42], [37, 40]], K);
    a.tracos([[39, 47], [36, 48]], K);
    a.tracos([[45, 28], [47, 32], [45, 35], [47, 39]], K);
    // a faixa de pano, em volta do canto da testa
    const pano = (x, y) => R.papel[clamp(Math.floor(5.6 - ((x - y + 90) % 5 === 0 ? 1.6 : 0) + (ruido(x / 2, y / 2) - 0.5) * 1.4), 2, 6)];
    const F = [[12, 27], [33, 14], [39, 14], [39, 17], [36, 20], [12, 34]];
    a.cada((x, y) => (dentroPoli(F, x + 0.01, y + 0.01) ? pano(x, y) : null));
    a.linha(12, 34, 36, 20, '#66503a');
    a.linha(12, 26, 32, 14, K);
    a.linha(12, 30, 37, 16, '#c0a070');
    a.linha(36, 21, 40, 17, K);
    // o nó
    a.poli([[33, 13], [28, 8], [33, 8], [36, 12]], '#efdfb6');
    a.poli([[36, 13], [41, 8], [44, 11], [38, 15]], '#dcc494');
    a.rect(34, 12, 4, 3, '#fbf3d8');
    a.tracos([[33, 13], [27, 8], [33, 7], [36, 11], [41, 7], [45, 11], [39, 15]], K);
    // a poeira das cinquenta pancadas
    for (const [x, y] of [[50, 47], [52, 50], [54, 44], [49, 53], [10, 40], [53, 53], [9, 52]]) (a.px(x, y, R.pedra[6]), a.px(x + 1, y, R.pedra[4]));
  },

  // De Primeira: a porta escancarada, e a luz que entra
  S33(a) {
    parede(a, R.morna, { claro: 2.2, lx: 32, ly: 28, r: 36, junta: 9 });
    chao(a, 47, R.morna, 2.2);
    const arco = (m) => (x, y) => { const u = x - 31.5; const r = 10.5 + m; return y < 47 + (m ? 1 : 0) && Math.abs(u) <= r && (y > 24 || Math.hypot(u, (y - 24) * 0.92) <= r); };
    // as aduelas
    const [v, w] = [arco(0), arco(4)];
    a.cada((x, y) => {
      if (!w(x, y) || v(x, y)) return !w(x, y) && (w(x + 1, y) || w(x - 1, y) || w(x, y + 1)) ? TINTA : null;
      const an = y > 24 ? Math.floor(y / 5) : Math.floor((Math.atan2(y - 24, x - 31.5) + 4) * 3.2);
      const an2 = y > 24 ? Math.floor((y - 1) / 5) : Math.floor((Math.atan2(y - 24.9, x - 32.2) + 4) * 3.2);
      return an !== an2 ? R.morna[1] : R.morna[clamp(Math.floor((x < 32 ? 4.9 : 3.6) + (hash(an, x < 32 ? 1 : 0) - 0.5) * 1.4 + (w(x, y - 1) ? 0 : 1) + (ruido(x / 2, y / 2) - 0.5)), 1, 7)];
    });
    a.cada((x, y) => { if (!v(x, y)) return null; const d = Math.hypot((x - 31.5) / 12, (y - 32) / 20); return ['#ffffff', '#fffbe0', '#fff0b0', '#ffdc80', '#ffc050'][clamp(Math.floor(d * 4.4 + (bayer(x, y) - 0.5) * 0.8), 0, 4)]; });
    // as duas folhas, abertas para fora
    const folha = (s) => {
      const X0 = s < 0 ? 20 : 43;
      const X1 = s < 0 ? 10 : 53;
      a.cada((x, y) => {
        const t = (x - X0) / (X1 - X0);
        if (t < 0 || t > 1) return null;
        const topo = 18 - t * 5 + (1 - Math.sin(Math.min(1, 0.45 + t * 0.55) * Math.PI / 2)) * -2;
        const base = 47 + t * 5;
        if (y < topo - 1 || y > base + 1) return null;
        if (y < topo || y > base || t === 1) return TINTA;
        const cinta = Math.abs(y - (topo + (base - topo) * 0.22)) < 1.4 || Math.abs(y - (topo + (base - topo) * 0.76)) < 1.4;
        if (cinta) return R.ferro[t < 0.25 ? 6 : 4];
        const tabua = Math.floor(t * 10.01) % 4 === 3;
        return ['#28150f', '#5a3626', '#784c34', '#a87048', '#e0a468'][clamp(Math.floor((tabua ? 0.3 : 2.4) + (1 - t) * 2 + (ruido(x, y / 6) - 0.5)), 0, 4)];
      });
    };
    folha(-1);
    folha(1);
    // a luz no chão, até quem chega
    a.cada((x, y) => { if (y < 47) return null; const l = 11 + (y - 47) * 1.5; const u = Math.abs(x - 31.5); if (u > l) return null; const t = 1 - (y - 47) / 13 - (u / l) ** 4 * 0.5; return ['#75604e', '#c08848', '#ffc860', '#fff0b0'][clamp(Math.floor(t * 4 + (bayer(x, y) - 0.5)), 0, 3)]; });
    a.luz(32, 32, 30, '#ffc860', 0.4, 5);
  },

  // Volta Aqui!: o dado caindo no buraco sem fundo
  S34(a) {
    const den = (x, y) => { const [u, v] = [(x - 32) / 22, (y - 37) / 18]; const an = Math.atan2(v, u); return Math.hypot(u, v) < 1 + (ruido(Math.cos(an) * 2.6 + 5, Math.sin(an) * 2.6 + 5, 2) - 0.5) * 0.42; };
    // o chão de lajes, visto do alto
    a.cada((x, y) => {
      const f = Math.floor((y - 3) / 9);
      const bx = x + (f % 2 ? 6 : 0);
      const j = (y - 3) % 9 === 0 || bx % 12 === 0;
      const b = (y - 3) % 9 === 1 || bx % 12 === 1;
      return R.pedra[clamp(Math.floor(5.2 - Math.hypot(x - 18, y - 12) / 26 + (hash(Math.floor(bx / 12), f) - 0.5) * 1.3 + (ruido(x / 2, y / 2) - 0.5) + (b ? 0.8 : 0) - (j ? 2 : 0)), 0, 6)];
    });
    // o buraco: a parede de dentro some no preto
    a.cada((x, y) => {
      if (!den(x, y)) return null;
      let k = 0;
      while (k < 9 && den(x, y - k - 1)) k++;
      if (k < 9 && y < 38) return R.pedra[clamp(Math.floor(3.6 - k * 0.42 + (hash(Math.floor((x + (k > 3 ? 4 : 0)) / 7), k > 3 ? 1 : 0) - 0.5) - (k === 4 || (x + (k > 3 ? 4 : 0)) % 7 === 0 ? 1.2 : 0)), 0, 4)];
      return Math.hypot(x - 32, y - 38) < 13 ? '#020204' : '#07060c';
    });
    for (let x = 8; x < 57; x++) for (let y = 38; y < 57; y++) if (!den(x, y) && den(x, y - 1)) (a.px(x, y, R.pedra[6]), a.px(x, y + 1, R.pedra[4]));
    dado(a, 22, 31, 'sustinho', { N: 21, p: 4, corpo: ['#120f1a', '#211b30', '#2f2744', '#4a4066', '#6a5e8a', '#9c90bc'] });
    // o vento da queda e as pedrinhas
    for (const [x, y, h] of [[25, 12, 11], [32, 8, 14], [39, 11, 12], [46, 17, 8], [18, 19, 7]]) for (let j = 0; j < h; j++) a.px(x, y + j, j < 2 ? '#a09bac' : '#e8e4f0');
    for (const [x, y] of [[15, 38], [50, 40], [48, 34], [18, 45]]) (a.px(x, y, R.pedra[6]), a.px(x + 1, y, R.pedra[4]), a.px(x, y + 1, R.pedra[3]));
  },

  // Como Está Escrito: a pedra escrita, com o toco de giz pousado ao pé
  S35(a) {
    parede(a, R.morna, { claro: 1.7, lx: 28, ly: 20, blocos: false });
    a.luz(32, 24, 28, '#e0b080', 0.3, 4);
    // (OS CONTÁVEIS · ESCREVER)
    laje(a, 9, 12, 46, 33, ['#1a1416', '#2c2324', '#443734', '#604f48', '#806c60', '#a48e7c', '#cbb6a0'], { tom: 3.2, seed: 21, lascas: [[54, 13, 4], [9, 43, 3], [30, 12, 1.6]] });
    const q = [['contaveis', 22], ['escrever', 43]];
    for (const [id, x] of q) glifo(a, gl(id), x, 28, { s: 6, h: 8, r: 1.45, w: 2, wf: 2, cor: '#fff4d0', moldura: '#e8d6a8', sulco: '#1a1012' });
    for (const y of [16, 40]) for (let x = 13; x < 51; x++) if (hash(x, y) > 0.12) (a.px(x, y, '#2c2324'), a.px(x, y + 1, '#a48e7c'));
    // o parapeito
    a.cada((x, y) => (y < 45 ? null : R.morna[clamp(Math.floor((y === 45 ? 6.2 : y < 50 ? 4.6 : 2.6 - (y - 50) / 4) - (x - 10) / 34 + (ruido(x / 4, y / 2, 3) - 0.5) * 1.4), 0, 7)]));
    a.cada((x, y) => (y === 50 ? R.morna[1] : null));
    pousa(a, 34, 49, 10, 2);
    volumes(a, [{ m: 'giz', f: giraY(giraZ(cilindro(2.3, 6.5, 0.7), Math.PI / 2), 0.35) }], mats({ giz: { r: R.giz, t: manchas(0.1, 2) } }), { cx: 33, cy: 46, pitch: 0.4, amb: 0.36 });
    for (const [x, y] of [[23, 48], [25, 49], [44, 48], [46, 47], [21, 47]]) a.px(x, y, '#f0ebdc');
  },

  // Céu Aberto: o campo e o dia
  S36(a) {
    a.cada((x, y) => ['#3f86c4', '#5a9fd4', '#7cb8e0', '#a4d2ea', '#cfe8f0', '#f4f0d8'][clamp(Math.floor((y - 7) / 6.6 + (bayer(x, y) - 0.5) * 0.9), 0, 5)]);
    // o sol, baixo, à esquerda de tudo
    a.luz(17, 18, 22, '#fff4c0', 0.7, 6);
    a.disco(17, 18, 4.3, '#fff6c8');
    a.disco(17, 18, 3, '#ffffff');
    const nuvem = (B, y1) => a.cada((x, y) => { if (y > y1) return null; let d = 9; let b = null; for (const [cx, cy, r] of B) { const e = Math.hypot(x - cx, y - cy) - r; if (e < d) (d = e, b = [cx, cy, r]); } if (d > 0) return null; const l = ((x - b[0]) * 0.55 + (y - b[1])) / b[2] + (y1 - y < 2 ? 0.7 : 0); return l < 0 ? '#ffffff' : l < 0.45 ? '#e6f0f6' : l < 0.95 ? '#bcd6e8' : '#94bcd8'; });
    nuvem([[36, 27, 5], [43, 22, 7], [50, 26, 6], [30, 30, 3.4], [55, 29, 4]], 31);
    nuvem([[11, 33, 3], [16, 31.5, 3.6], [21, 33, 2.6]], 34);
    // os pássaros
    for (const [x, y] of [[30, 13], [37, 10], [25, 24]]) (a.px(x, y + 1, '#23405c'), a.px(x - 1, y, '#23405c'), a.px(x + 1, y, '#23405c'), a.px(x - 2, y, '#23405c'), a.px(x + 2, y, '#23405c'));
    const morro = (f, pal, s) => a.cada((x, y) => { const h = f(x); if (y < h) return null; const v = 3.6 - (y - h) / 5 - x / 60 + (ruido(x / 2.2, y / 1.4, s) - 0.5) * 1.8; return y - h < 1 ? pal[4] : pal[clamp(Math.floor(v), 0, 3)]; });
    morro((x) => 39 - Math.sin((x + 4) / 11) * 2.4, ['#3c7a72', '#4c8f80', '#62a68e', '#7cbc9c', '#a4d8b0'], 3);
    morro((x) => 47 - Math.sin((x - 16) / 13) * 4.4, ['#1f4a2c', '#2e6a36', '#478a3e', '#6cac48', '#b4dc68'], 6);
    const r = rng(4);
    for (let i = 0; i < 26; i++) { const x = 8 + r() * 48; const y = 49 + r() * 7; a.px(x, y, '#9ccc58'); a.px(x, y - 1, '#c8e87c'); if (r() > 0.72) a.px(x, y - 2, r() > 0.5 ? '#fff6e0' : '#ffd36b'); }
  },

  // Outra Vez: a boca do poço, vista de fora
  S37(a) {
    a.cada((x, y) => { const f = Math.floor(y / 7); const bx = x + f * 5; const j = y % 7 === 0 || bx % 13 === 0; return R.fria[clamp(Math.floor(4.5 - Math.hypot(x - 20, y - 20) / 26 + (hash(Math.floor(bx / 13), f) - 0.5) + (ruido(x / 2.5, y / 2.5) - 0.5) * 0.9 - (j ? 1 : 0)), 0, 5)]; });
    pousa(a, 37, 48, 27, 12);
    const n = 13;
    const pedras = (R0, esp, h, y0, seed) => (x, y, z) => { const an = ((Math.atan2(z, x) / (Math.PI * 2)) * n + 20 + seed) % 1; const r = Math.hypot(x, z); const d = casca([[R0, y0 - h], [R0, y0 + h]], esp)(x, y, z); return d + (Math.min(an, 1 - an) * r * 6.283 / n < 0.55 ? 0.8 : 0); };
    volumes(a, [
      { m: 'p1', f: pedras(17.4, 2.2, 1.4, 6, 0.2) },
      { m: 'p2', f: pedras(17.2, 1.7, 2, -0.4, 0.7) },
      { m: 'p2', f: pedras(17.2, 1.7, 2, -6.6, 0.1) },
      { m: 'p3', f: comum(pedras(17, 1.4, 12, -18, 0.5), (x, y, z) => Math.hypot(x, z) - 17.2) },
      { m: 'fundo', f: em(cilindro(16, 1), 0, -30, 0) },
    ], mats({ p1: { r: R.fria, t: manchas(0.24, 2.4), e: 0.08 }, p2: { r: R.fria.slice(0, 7), t: manchas(0.26, 2.4) }, p3: { r: R.fria.slice(0, 5), t: manchas(0.2, 3), e: -0.04 }, fundo: { r: ['#03040a'] } }), { cx: 32, cy: 32, pitch: 0.78, amb: 0.26, corte: null });
    // o musgo no aro, e o que caiu lá dentro: um brilho pequeno
    for (const [x, y] of [[15, 35], [16, 36], [17, 37], [16, 37], [18, 38], [47, 37], [46, 38], [48, 36]]) a.px(x, y, (x + y) % 2 ? '#5a8a5a' : '#38644a');
    a.luz(33, 31, 8, '#f0c860', 0.9, 4);
    brilho(a, 33, 31, 2, '#fff6c8', '#d4ac4e');
  },

  // Do Outro Lado: o que se vê pelo buraco da fechadura
  S38(a) {
    a.cada((x, y) => { const v = 2.3 - Math.hypot(x - 20, y - 14) / 26 + (ruido(x / 1.2, y / 9, Math.floor(x / 12)) - 0.5) * 1.8; return ['#0e0a10', '#1c1418', '#2c2024', '#402e30', '#5a4240'][clamp(Math.floor(x % 12 === 0 ? 0 : v), 0, 4)]; });
    // o espelho da fechadura, em ferro velho
    const den = (x, y) => { const u = Math.abs(x - 32); return u <= 17 - Math.max(0, 14 - y) * 1.9 - Math.max(0, y - 49) * 1.9 + 0.2 && y >= 9 && y <= 54; };
    a.cada((x, y) => { if (!den(x, y)) return den(x - 1, y) || den(x + 1, y) || den(x, y - 1) || den(x, y + 1) || den(x - 2, y - 2) ? TINTA : null; let v = 3.1 - (x + y - 40) / 34 + (ruido(x / 2.6, y / 2.6, 3) - 0.5) * 1.6; if (!den(x - 1, y) || !den(x, y - 1)) v += 2; if (!den(x + 1, y) || !den(x, y + 1)) v -= 2; return R.ferro[clamp(Math.floor(v), 0, 6)]; });
    for (const [x, y] of [[32, 12], [32, 51], [19, 17], [45, 17], [19, 46], [45, 46]]) (a.rect(x - 1, y - 1, 3, 3, R.ferro[1]), a.rect(x - 1, y - 1, 2, 2, R.ferro[5]), a.px(x - 1, y - 1, '#ffffff'));
    const furo = (m) => (x, y) => { const u = x - 32; return Math.hypot(u, y - 25) <= 8.6 + m || (y > 25 && y <= 43 + m && Math.abs(u) <= 3.6 + m + (y - 28) * 0.3); };
    const [f0, f1] = [furo(0), furo(1.9)];
    a.cada((x, y) => { if (!f1(x, y) || f0(x, y)) return null; return R.ferro[x - 32 + (y - 30) * 0.6 > 0 ? 6 : 1]; });
    // o amanhecer: o céu, a beira do morro, um caminho
    a.cada((x, y) => { if (!f0(x, y)) return null; const h = 36 - Math.sin((x - 22) / 7) * 2; if (y < h) return ['#8fb8d8', '#c8d8dc', '#f4e4c0', '#ffd890', '#ffbc68'][clamp(Math.floor((y - 16) / 4 + (bayer(x, y) - 0.5) * 0.9), 0, 4)]; if (Math.abs(x - 32 - Math.sin(y / 2.4) * 1.4) < 0.7 + (y - h) * 0.22) return '#ffe8b0'; return y - h < 1 ? '#c8d868' : (ruido(x, y) > 0.5 ? '#4c7a3a' : '#38603a'); });
    a.disco(34, 31, 2.4, '#ffffff');
    a.luz(33, 30, 20, '#ffd890', 0.4, 5);
  },

  // Até a Última Linha: a vela que foi até o fim
  S39(a) {
    parede(a, R.pedra, { claro: 1.3, lx: 32, ly: 26, r: 32 });
    chao(a, 47, R.morna, 2.4);
    a.luz(32, 26, 28, '#ffa850', 0.7, 6);
    pousa(a, 33, 51, 20, 4);
    volumes(a, [
      { m: 'prato', f: em(casca([[0, -13], [12, -12.6], [18, -10]], 1.1), 0, 0, 0) },
      { m: 'prato', f: em(giraX(toro(4, 1.2), Math.PI / 2), 21, -9, 0) },
      { m: 'cera', f: em(aspero(elipse(13, 2.6, 12), 0.7, 3, 2), -0.5, -10.4, 0) },
      { m: 'cera', f: menos(aspero(em(cone(7.6, 6.6, 6, 1.2), 0, -5, 0), 0.4, 2.4), em(elipse(5, 3, 5), 0, 1.6, 0)) },
      { m: 'cera', f: uniao(capsula([-6.4, -0.6, 3.6], [-7, -9, 4.4], 1.5), capsula([-1.6, 0.4, 6.8], [-1.6, -6, 7.6], 1.4), capsula([4, -0.4, 6], [4.6, -9, 7], 1.6), capsula([7, -1, 1], [8, -9.6, 1.6], 1.4)) },
      { m: 'pavio', f: capsula([0, -1, 0], [0.4, 3.2, 0], 0.65) },
    ], mats({ prato: { r: R.ouro, s: 0.6, t: manchas(0.16, 3) }, cera: { r: R.cera, e: 0.05, s: 0.2 }, pavio: { r: ['#1a1012', '#3a1e14'] } }), { cx: 31, cy: 35, pitch: 0.32, amb: 0.26, luzes: [{ p: [0, 8, 2], c: '#ffa040', r: 17, i: 0.6 }] });
    chama(a, 31.5, 33, 9, 17, { cores: ['#a8321a', '#ff7a2a', '#ffb02e', '#ffe07a', '#fff8dc', '#ffffff'] });
    // o fio de fumaça
    for (let y = 8; y < 15; y++) a.px(32 + Math.round(Math.sin(y / 1.8) * 1.6), y, y % 3 ? '#565069' : '#78728a');
  },
};

// ═══════════════════════════════════════════════ gravar e conferir ═══════════════════════════════════════════════
function nomes() {
  const t = readFileSync(join(RAIZ, 'docs/CONQUISTAS.md'), 'utf8');
  const o = {};
  for (const m of t.matchAll(/^\| (S\d\d) \|[^|]*\| \*\*(.+?)\*\*/gm)) o[m[1]] = m[2];
  return o;
}
// a letra do jogo (src/book/font.ts), para a folha
const FONTE = readFileSync(join(RAIZ, 'src/book/font.ts'), 'utf8');
const ASCII = eval(FONTE.match(/const ASCII: number\[\]\[\] = (\[[\s\S]*?\n\]);/)[1]);
const COMP = {};
for (const m of FONTE.matchAll(/add\('([^']+)', '([^']+)', '(\w+)'\);/g)) [...m[2]].forEach((c, i) => (COMP[c] = [m[1][i] ?? m[1][0], m[3]]));
class Folha {
  constructor(w, h, cor) {
    this.w = w;
    this.h = h;
    this.d = new Uint8ClampedArray(w * h * 3);
    const c = hex(cor);
    for (let i = 0; i < this.d.length; i++) this.d[i] = c[i % 3];
  }
  px(x, y, c) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d.set(c, (y * this.w + x) * 3);
  }
  poe(a, x, y, k) {
    for (let j = 0; j < G * k; j++) for (let i = 0; i < G * k; i++) this.px(x + i, y + j, a.get(Math.floor(i / k), Math.floor(j / k)));
  }
  texto(s, x, y, cor, k = 2) {
    const c = hex(cor);
    const p = (i, j) => { for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) this.px(x + i * k + a, y + (j + 2) * k + b, c); };
    for (let ch of s) {
      let ac = null;
      if (COMP[ch]) [ch, ac] = COMP[ch];
      const cols = ASCII[ch.charCodeAt(0) - 32] ?? ASCII[31];
      for (let i = 0; i < 5; i++) for (let r = 0; r < 8; r++) if (cols[i] & (1 << r) && !(ac && ch === 'i' && i === 2 && r === 0)) p(i, r);
      if (ac) { const t = ch >= 'a' && ch <= 'z' ? 2 : 0; ({ acute: [[3, t - 2], [2, t - 1]], grave: [[1, t - 2], [2, t - 1]], circ: [[2, t - 2], [1, t - 1], [3, t - 1]], tilde: [[1, t - 2], [2, t - 1], [3, t - 2], [4, t - 1]], uml: [[1, t - 1], [3, t - 1]], cedil: [[2, 8]] })[ac].forEach(([i, j]) => p(i, j)); }
      x += 6 * k;
    }
  }
}


for (const id of ['e1','e2']) { const a = new Arte(); a.cada(() => TINTA); ICONES[id](a); moldura(a); const b = apagada(a);
writeFileSync('/tmp/claude-0/s/744101831698/scratchpad/S25_'+id+'.png', png(256,256,amplia(a.c,G,G,4))); writeFileSync('/tmp/claude-0/s/744101831698/scratchpad/S25_'+id+'_apagada.png', png(256,256,amplia(b.c,G,G,4))); }