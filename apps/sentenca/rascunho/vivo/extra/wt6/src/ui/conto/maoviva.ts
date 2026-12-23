// A MÃO DE PERTO (DESIGN.md §265): a mão com volume (relevo.ts), no lugar da de tubos chapados: a palma em fatias, os dedos que engrossam nas juntas e
// afinam na ponta, a carne do polegar, o pulso, a manga; e o DADO é um corpo sólido entre os dedos: o que tapa o quê sai da profundidade, não de um palpite.
// No espaço da mão: x para o lado do polegar, y para a ponta dos dedos, z saindo da palma; a largura da palma é 1.
import { tubo } from './gente';
import { cl, mix, type VItem } from './vivo';
import { dado, giro, gx, gy, gz, junta, type M3 } from './pecasvivas';
import { liso3, relevo, tubo3, type Malha } from './relevo';

const G = Math.PI / 180;
export interface MaoViva {
  m: M3;
  dedos: number[][]; // o indicador, o médio, o anelar, o mínimo: [a base, o meio, a ponta, abre para o lado] em graus
  pol: number[][]; // o polegar: três pontos depois da base
  braco?: [number, number, number];
  manga?: number; // a que distância do pulso começa a manga (0 = só o começo do pulso: o braço é de quem chama)
  solto?: { x: number; y: number; z: number; s: number; m: M3 }; // o dado fora da mão, mas na mesma cena (unidades do desenho): um tapa o outro direito
  dado?: { p: [number, number, number]; s: number; m: M3 }; // o meio (no espaço da mão), a meia aresta (na escala da mão) e o giro dele (no espaço de quem vê)
}
const BASE = [[0.345, -0.03, 0], [0.118, 0.03, 0.02], [-0.115, 0.0, 0.015], [-0.335, -0.1, 0]];
const OSSO = [[0.46, 0.28, 0.2], [0.5, 0.32, 0.21], [0.46, 0.3, 0.21], [0.36, 0.21, 0.18]];
const GROSSO = [0.124, 0.128, 0.121, 0.104];
// a palma, de baixo para cima: [y, o meio, a meia largura, a frente, o dorso]
const PALMA = [[-1.06, 0, 0.225, 0.15, 0.16], [-0.94, 0, 0.245, 0.175, 0.165], [-0.8, 0.015, 0.31, 0.2, 0.17], [-0.6, 0.02, 0.4, 0.2, 0.175], [-0.38, 0.01, 0.45, 0.175, 0.175], [-0.16, 0, 0.475, 0.155, 0.165], [0.0, 0, 0.475, 0.14, 0.15], [0.08, 0, 0.45, 0.1, 0.11], [0.13, 0, 0.38, 0.03, 0.04]];
const LADOS: { o: number[]; u: number[]; v: number[] }[] = [
  { o: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1] },
  { o: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  { o: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
  { o: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] },
  { o: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0] },
  { o: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
];
export const vez = (m: M3, v: number[]) => [0, 1, 2].map((r) => m[0][r] * v[0] + m[1][r] * v[1] + m[2][r] * v[2]);
// a forma do dado, só para a profundidade (o desenho dele é o de sempre, a giz: pecasvivas.ts `dado`): um dedo na frente o tapa, um dedo atrás é tapado
const cubo = (c: number[], s: number, m: M3): Malha[] =>
  LADOS.flatMap((l) => {
    if (vez(m, l.o)[2] < -0.12) return [];
    const N = 12;
    const S = s + Math.max(0.35, s * 0.085) / 2; // (com a grossura do contorno)
    const p = Array.from({ length: N + 1 }, (_, j) => Array.from({ length: N + 1 }, (_, i) => {
      const q = [0, 1, 2].map((k) => l.o[k] + l.u[k] * (-1 + (2 * i) / N) + l.v[k] * (-1 + (2 * j) / N));
      const d = q.map((k) => k - cl(k, -0.86, 0.86));
      const dl = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = vez(m, q.map((k, n) => cl(k, -0.86, 0.86) + (d[n] / dl) * 0.14));
      const f = 1 / (1 - w[2] * 0.09);
      return [c[0] + w[0] * S * f, c[1] - w[1] * S * f, c[2] + w[2] * s];
    }));
    return [{ p, id: 10, mole: 0.12 * s, vazado: true }];
  });

export const PUNHO: number[][] = [[64, 92, 50, 2], [68, 94, 52, 0], [72, 96, 54, -2], [76, 98, 56, -5]];
export const ABERTA: number[][] = [[6, 14, 10, 9], [2, 10, 8, 1], [4, 12, 8, -7], [8, 14, 10, -17]];
export const POL_ABERTO = [[0.62, -0.42, 0.12], [0.88, -0.16, 0.16], [1.08, 0.08, 0.14]];
export const mistura3 = (a: number[][], b: number[][], u: number): number[][] => a.map((p, i) => p.map((c, j) => mix(c, b[i][j], u)));
// ── COMO SE SEGURA O DADO ── entre o polegar, na frente, e o indicador e o médio, atrás; os outros dois dobrados. A pega é CALCULADA, não a
// olho (tools/prologo_pega.mjs): as três pontas encostam nas faces, e nenhum dedo entra no dado, na palma ou em outro dedo. Quem gira a mão
// gira o dado junto (`E`), senão um dedo o atravessa.
export interface Pega { m: M3; d: M3; p: [number, number, number]; dedos: number[][]; pol: number[][] }
export const MEIA_ARESTA = 0.36;
// a mão que vem de lado para a mesa (pegar, devolver)
export const DE_LADO: Pega = {
  m: junta(gz(40), junta(gy(-58), gx(-6))), d: giro(27, -32), p: [0.525, 0.009, 1.01],
  dedos: [[25.3, 45.6, 26.7, 0.9], [37.2, 49.2, 29.5, 0.3], [65.9, 71, 42.2, -2], [74.1, 82.1, 48.5, -4]],
  pol: [[0.482, -0.604, 0.508], [0.672, -0.54, 0.891], [0.819, -0.478, 1.195]],
};
// a mão erguida (sacudir, parar): a MESMA pega, com o punho em pé
const EM_PE_M = gz(-30);
export const ERGUIDA: Pega = { ...DE_LADO, m: junta(EM_PE_M, DE_LADO.m), d: junta(EM_PE_M, DE_LADO.d) };
// de um giro a outro, aos poucos (os eixos se misturam e voltam a ficar em esquadro)
export const gira = (a: M3, b: M3, u: number): M3 => {
  const n = (v: number[]) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return v.map((c) => c / l); };
  const y = n(a[1].map((c, k) => mix(c, b[1][k], u)));
  const z0 = a[2].map((c, k) => mix(c, b[2][k], u));
  const d = z0[0] * y[0] + z0[1] * y[1] + z0[2] * y[2];
  const z = n(z0.map((c, k) => c - y[k] * d));
  return [[y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]], y, z];
};
// onde pôr a mão para que o ponto `p` dela caia em (x, y)
export const poeEm = (x: number, y: number, s: number, m: M3, p: number[]): [number, number] => { const q = vez(m, p); const f = 1 / (1 - q[2] * 0.09); return [x - q[0] * s * f, y + q[1] * s * f]; };
export const ondeFica = (x: number, y: number, s: number, m: M3, p: number[]): [number, number] => { const q = vez(m, p); const f = 1 / (1 - q[2] * 0.09); return [x + q[0] * s * f, y - q[1] * s * f]; };

export function maoViva(x: number, y: number, s: number, o: MaoViva): VItem[] {
  const pr = (v: number[]) => { const q = vez(o.m, v); const f = 1 / (1 - q[2] * 0.09); return [x + q[0] * s * f, y - q[1] * s * f, q[2] * s]; };
  const ms: Malha[] = [];
  const mole = 0.14 * s;
  const eixo = (v: number[]) => { const q = vez(o.m, v); return [q[0], -q[1], q[2]]; };
  // um membro: a linha do osso com as quinas arredondadas, e a grossura em cada ponto; a ponta é redonda
  const membro = (ps: number[][], rs: number[], lado: number[], id: number, k = 1, ach = 0.94) => {
    const c: number[][] = [];
    for (let i = 0; i < ps.length; i++) {
      const p = [...ps[i], rs[i]];
      if (i === 0 || i === ps.length - 1) { c.push(p); continue; }
      const a = [...ps[i - 1], rs[i - 1]];
      const b = [...ps[i + 1], rs[i + 1]];
      for (const u of [-0.32, -0.2, -0.09, 0.09, 0.2, 0.32]) {
        const q = u < 0 ? a : b;
        const w = Math.abs(u);
        // (a quina vira curva: puxa um pouco para dentro)
        const f = 0.5 * (1 - w / 0.32) ** 2 * 0.32;
        c.push(p.map((n, j) => n + (q[j] - n) * w + (j < 3 ? ((a[j] - n) * f + (b[j] - n) * f) * 0.9 : 0)));
      }
    }
    const u = c[c.length - 1];
    const v = c[c.length - 2];
    const d = [0, 1, 2].map((j) => u[j] - v[j]);
    const dl = Math.hypot(d[0], d[1], d[2]) || 1;
    for (const g of [0.3, 0.55, 0.75, 0.9, 0.98, 1]) c.push([...[0, 1, 2].map((j) => u[j] + (d[j] / dl) * u[3] * g), u[3] * Math.sqrt(Math.max(0, 1 - g * g)) + 1e-4]);
    const w = c.map((p) => pr(p));
    const n = c.length - 1;
    ms.push({ p: tubo3(w, (t) => c[Math.round(t * n)][3] * s, { nu: 22, ach, lado: eixo(lado) }), cor: () => k, id, mole, fecha: true, brilho: 0.05 });
    return { c, w };
  };
  // ── a palma ──
  const pal: number[][][] = [];
  const tb = liso3(PALMA, 3);
  for (const [py, cx, hw, fr, dr] of tb) {
    const l: number[][] = [];
    for (let i = 0; i <= 40; i++) {
      const g = (i / 40) * Math.PI * 2;
      const c = Math.cos(g);
      const e = Math.sin(g);
      const px = cx + hw * Math.sign(c) * Math.abs(c) ** 0.72;
      let z = (e > 0 ? fr : dr) * Math.sign(e) * Math.abs(e) ** 0.72;
      const sobe = cl((py + 0.7) / 0.7);
      if (e > 0) z += (0.05 * Math.exp(-(((px - 0.02) / 0.4) ** 2)) * -1.4 * Math.exp(-(((py + 0.42) / 0.26) ** 2))) + 0.035 * sobe * Math.cos(((px - 0.0) / 0.235) * Math.PI) ** 2 * Math.exp(-(((py + 0.02) / 0.12) ** 2)); // (a cova da palma; os montes embaixo dos dedos)
      else z -= 0.03 * Math.exp(-(((py - 0.0) / 0.1) ** 2)) * Math.cos((px / 0.235) * Math.PI + 1.57) ** 2; // (os nós do dorso)
      l.push(pr([px, py - sobe * (px < 0 ? 0.42 : 0.12) * px * px, z]));
    }
    pal.push(l);
  }
  ms.push({ p: pal, id: 20, mole, fecha: true, brilho: 0.05 });
  // a carne do polegar e a do mínimo
  const pulso = [0.1, -0.9, 0.03];
  membro([[-0.17, -0.86, 0.03], [-0.31, -0.56, 0.055], [-0.345, -0.26, 0.035]], [0.13, 0.155, 0.125], [1, 0, 0], 21);
  // ── os dedos ──
  const eD: { w: number[][]; c: number[][]; d: number }[] = [];
  o.dedos.forEach(([a1, a2, a3, ab], i) => {
    const p = [[BASE[i][0], BASE[i][1] - 0.12, BASE[i][2]], BASE[i]];
    let g = 0;
    [a1, a2, a3].forEach((d, k) => {
      g += d;
      const c = p[k + 1];
      const l = OSSO[i][k] - (k === 2 ? GROSSO[i] * 0.55 : 0);
      p.push([c[0] + Math.sin(ab * G) * Math.cos(g * G) * l, c[1] + Math.cos(g * G) * Math.cos(ab * G) * l, c[2] + Math.sin(g * G) * l]);
    });
    const r = GROSSO[i];
    const q = membro(p, [r * 1.12, r * 1.16, r * 1.03, r * 0.93, r * 0.82], [Math.cos(ab * G), -Math.sin(ab * G), 0], 30 + i);
    eD.push({ ...q, d: i });
  });
  // ── o polegar ──
  {
    const [a, b, c] = o.pol;
    const v1 = [0, 1, 2].map((k) => b[k] - a[k]);
    const v2 = [0, 1, 2].map((k) => c[k] - b[k]);
    let l = [v1[1] * v2[2] - v1[2] * v2[1], v1[2] * v2[0] - v1[0] * v2[2], v1[0] * v2[1] - v1[1] * v2[0]];
    if (Math.hypot(l[0], l[1], l[2]) < 1e-3) l = [0, 0, 1];
    membro([pulso, [0.29, -0.66, 0.1], a], [0.15, 0.185, 0.145], [0.8, 0.5, 0.3], 22);
    const q = membro([[mix(0.29, a[0], 0.55), mix(-0.66, a[1], 0.55), mix(0.1, a[2], 0.55)], a, b, c], [0.165, 0.148, 0.138, 0.122], l, 34, 1, 0.9);
    eD.push({ ...q, d: 4 });
  }
  // ── o pulso, o braço, a manga ──
  const b = o.braco ?? [0, -1, 0];
  const no = (d: number) => pr([b[0] * d, -0.98 + b[1] * d, b[2] * d]);
  const mg = o.manga ?? 1.05;
  const lb = eixo([1, 0, 0]);
  {
    const fim = mg > 0 ? mg + 0.5 : 0.35;
    const N = 12;
    ms.push({ p: tubo3(Array.from({ length: N + 1 }, (_, k) => no(-0.12 + ((fim + 0.12) * k) / N)), (u) => { const d = -0.12 + (fim + 0.12) * u; return (0.232 + 0.075 * cl(d / 1.1) + 0.012 * Math.exp(-(((d + 0.02) / 0.1) ** 2))) * s; }, { nu: 26, ach: 0.78, lado: lb }), id: 23, mole, fecha: true });
  }
  if (mg > 0) {
    const N = 34;
    const zig = (i: number) => (Math.floor(i / 2) % 2 ? 1 : 0);
    const len = 3.6;
    const boca = tubo3(Array.from({ length: N + 1 }, (_, k) => no(mg + (len * k) / N)), (u) => (0.43 + 0.34 * u ** 0.8 + (u < 0.02 ? 0.02 : 0)) * s, { nu: 44, ach: 0.82, lado: lb, gomo: (u, a) => 1 + (0.05 * Math.sin(a * 5 + u * 7) + 0.03 * Math.sin(a * 9 - u * 12)) * cl(u * 5) });
    ms.push({ p: boca, cor: (i, j) => (j === 0 ? 0.75 : j === 2 || j === 6 ? 0.12 : j > 2 && j < 6 ? (j - 3 === zig(i) + (i % 2) ? 0.1 : 0.66) : 0.5), id: 12, mole: 0.25 * s, fecha: true });
  }
  if (o.dado) ms.push(...cubo(pr(o.dado.p), o.dado.s * s, o.dado.m));
  if (o.solto) ms.push(...cubo([o.solto.x, o.solto.y, o.solto.z], o.solto.s, o.solto.m));
  // (§269) A MATÉRIA É A DO CORPO: chapada, no tom da pele das figuras, e a manga no tom da túnica; do volume ficam só a forma e o que tapa o quê (o
  // fio escuro entre os dedos). Com luz própria, a mão parecia de outro desenho
  for (const q of ms) if (!q.vazado) { const pano = q.id === 12; const c = q.cor; q.cru = true; q.cor = pano ? (i, j) => { const k = c ? c(i, j) : 0.5; return k === 0.5 ? 0.42 : k; } : () => 0.86; }
  // ── a moldura do relevo ──
  let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9];
  for (const q of ms) for (const l of q.p) for (const p of l) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  const R = relevo([Math.max(-8, x0 - 2.6), Math.max(-12, y0 - 2.6), Math.min(128, x1 + 2.6), Math.min(66, y1 + 2.6)], 5.34 * 1.3, ms, { chapado: s > 6 ? 0.3 : 0.2 }, s > 6 ? 0.75 : 0.36);
  const D = o.solto ?? (o.dado ? (() => { const p = pr(o.dado!.p); return { x: p[0], y: p[1], s: o.dado!.s * s, m: o.dado!.m }; })() : null);
  const out: VItem[] = [...(D ? dado(D.x, D.y, D.s, D.m) : []), { ...R.it, gr: true }];
  if (mg === 0) {
    // (a emenda com o braço de quem chama: cobre o anel do pulso)
    const p = [-1.1, -1.25, -1.4].map((d) => { const q = pr([0, d, 0]); return [q[0], q[1], 0.19 * s]; });
    const f = tubo(p)(0);
    out.push({ f, k: 0 }, { f, k: 0.86 });
    // (e o contorno dos dois lados continua, sem falha, da mão para o braço)
    const q = [-1.0, -1.2, -1.42, -1.6].map((d) => pr([0, d, 0]));
    const dx = q[3][0] - q[0][0];
    const dy = q[3][1] - q[0][1];
    const dl = Math.hypot(dx, dy) || 1;
    for (const l of [-1, 1]) out.push({ p: q.map((c, k) => [c[0] - (dy / dl) * l * (0.235 + 0.012 * k) * s, c[1] + (dx / dl) * l * (0.235 + 0.012 * k) * s]), e: s > 6 ? 0.8 : 0.4 });
  }
  // ── as linhas da pele: as dobras de cada junta, as da palma, as unhas ── só onde se veem
  const linha = (ps: number[][], e?: number) => {
    let g: number[][] = [];
    const fim = () => { if (g.length > 1) out.push({ p: g, c: true, apaga: true, fino: !e, e }); g = []; };
    for (const p of ps) { if (Math.abs(R.z(p[0], p[1]) - p[2]) < 0.09 * s) g.push([p[0], p[1]]); else fim(); }
    fim();
  };
  if (s > 14) {
    const L = (ps: number[][], e?: number) => linha(liso3(ps, 5).map(pr), e);
    L([[0.4, -0.2, 0.17], [0.16, -0.24, 0.13], [-0.0, -0.46, 0.12], [0.02, -0.84, 0.19]], 0.018 * s);
    L([[0.43, -0.14, 0.15], [0.1, -0.24, 0.13], [-0.36, -0.42, 0.16]]);
    L([[-0.45, -0.24, 0.12], [-0.08, -0.12, 0.14], [0.2, 0.0, 0.15]]);
    for (const c of [0, 0.05]) L([[-0.17, -0.96 - c, 0.13], [0, -0.985 - c, 0.18], [0.17, -0.96 - c, 0.13]]);
    for (const f of eD) {
      // (as juntas: os anéis do meio de cada quina)
      const js = f.d < 4 ? [2, 3] : [2];
      const m = ms.find((q) => q.id === 30 + f.d)!;
      for (const j of js) {
        const a = 1 + (j - 1) * 6 + 2;
        for (const d of [0, 1]) {
          const an = m.p[Math.min(m.p.length - 1, a + d)];
          for (const [i0, i1] of [[1, 10], [12, 21]]) { const t = an.slice(i0 + 1, i1); linha(d ? t.slice(2, -2) : t); }
        }
      }
      // a unha: no dorso da ponta
      const n = m.p.length - 1;
      const pt = (v: number, a: number) => { const r = m.p[Math.max(0, Math.min(n, Math.round(n - 1.2 - v)))]; return r[((Math.round(a) % 22) + 22) % 22]; };
      const dorso = f.d < 4 ? 5.5 : 16.5;
      const un: number[][] = [];
      for (let k = 0; k <= 10; k++) { const g = (k / 10) * Math.PI; un.push(pt(1 + 3.4 * Math.sin(g), dorso - 3.4 * Math.cos(g))); }
      linha(un);
    }
  }
  return out;
}
