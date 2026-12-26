// A 5ª HISTÓRIA DO CONTADOR, «TAMANHO ÚNICO»: O QUE ESTÁ NA PAREDE. Glifos do léxico (as 18 frases do narrador, `PAREDE5`), a giz, cada Escrivão na letra dele. A mesma grade para
// todos os glifos de uma linha, em pixels inteiros; e cada glifo sabe por que ordem se risca, para a mão o traçar risco a risco.
import { hash } from '../../scene/chalkdraw';
import { PAREDE5 } from '../../story/c6contador';
import { glyphsOf, type GlyphDef } from '../../story/lexicon';
import { cl, mix, suave, type P2, type VPix } from './vivo';
import type { Cam } from './tamanho';

// ══ AS CINCO LETRAS ══ `u` = o passo da grade (em partes da altura do da manta, que é a régua do filme); `ax`, `ay` = quanto se alarga e se estica; `inc` = inclinada (tan);
// `sobe` = a linha sobe (tan), e volta ao lugar em cada frase; `torta` = a linha treme; `e` = a grossura do giz; os vãos entre letras, palavras e frases, em passos da grade
export interface Letra5 { u: number; ax: number; ay: number; inc: number; sobe: number; torta: number; e: number; letra: number; pal: number; frase: number }
export const LETRAS: Letra5[] = [
  { u: 0.0235, ax: 1, ay: 1, inc: 0, sobe: 0, torta: 0, e: 0.18, letra: 0.8, pal: 1.7, frase: 6 },
  { u: 0.0235, ax: 0.94, ay: 1, inc: 0, sobe: 0.055, torta: 0, e: 0.18, letra: 0.55, pal: 1.25, frase: 5.4 },
  { u: 0.0235, ax: 0.78, ay: 1.22, inc: 0.3, sobe: 0, torta: 0, e: 0.17, letra: 1.2, pal: 2.5, frase: 7.5 },
  { u: 0.0165, ax: 0.95, ay: 1, inc: 0, sobe: 0, torta: 0.34, e: 0.17, letra: 0.5, pal: 1.1, frase: 5 },
  { u: 0.0245, ax: 1.2, ay: 1, inc: 0, sobe: 0, torta: 0, e: 0.24, letra: 0.85, pal: 1.65, frase: 6 },
];
const FORMA = 1.65; // (meia moldura, em casas da grade)

// ══ OS RISCOS DE UM GLIFO ══ em casas da grade, pela ordem em que a mão os faz: a moldura de uma vez só, as linhas, as argolas, os pontos
interface Risco5 { p: P2[]; r?: number } // (`r` = um ponto, desta grossura)
const CANTO: Record<string, number[][]> = { full: [[-1, -1], [-1, 1], [1, 1], [1, -1], [-1, -1]], U: [[-1, -1], [-1, 1], [1, 1], [1, -1]], N: [[-1, 1], [-1, -1], [1, -1], [1, 1]], R: [[1, -1], [-1, -1], [-1, 1], [1, 1]], L: [[-1, -1], [1, -1], [1, 1], [-1, 1]] };
const cel = (i: number): P2 => [(i % 3) - 1, Math.floor(i / 3) - 1];
const riscos = (g: GlyphDef): Risco5[] => {
  const m = (q: number[][]): P2[] => q.map(([a, b]) => [a * FORMA, b * FORMA]);
  const o: Risco5[] = [];
  if (g.F === 'V') o.push({ p: m([[-1, -1], [-1, 1]]) }, { p: m([[1, -1], [1, 1]]) });
  else if (g.F) o.push({ p: m(CANTO[g.F]) });
  for (const [a, b] of g.l) o.push({ p: [cel(a), cel(b)] });
  for (const i of g.ring) o.push({ p: Array.from({ length: 13 }, (_, k): P2 => { const a = (k / 12) * Math.PI * 2; return [cel(i)[0] + 0.42 * Math.sin(a), cel(i)[1] - 0.42 * Math.cos(a)]; }) });
  for (const i of g.p) o.push({ p: [cel(i)], r: g.big.includes(i) ? 0.38 : g.s ? 0.2 : 0.27 });
  return o;
};
const compr = (p: P2[]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const ao = (p: P2[], u: number): P2 => { let d = compr(p) * cl(u); for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d <= l && l > 0) return [mix(p[i - 1][0], p[i][0], d / l), mix(p[i - 1][1], p[i][1], d / l)]; d -= l; } return p[p.length - 1]; };
// quanto um glifo ocupa para os lados do meio (casas): a moldura, os pontos, as pontas das linhas
const lados = (g: GlyphDef): [number, number] => { let a = 9; let b = -9; for (const r of riscos(g)) for (const [x] of r.p) { a = Math.min(a, x - (r.r ?? 0)); b = Math.max(b, x + (r.r ?? 0)); } return [a, b]; };

// ══ A ESCRITA ══
export interface Traco5 { p: P2[]; r?: number; t0: number; t1: number } // (em casas, à volta do meio do glifo)
export interface Glifo5 { x: number; y: number; u: number; L: Letra5; tr: Traco5[]; a: number; b: number; id: string } // (a, b = de onde a onde vai a tinta, em unidades)
export interface Texto5 { gs: Glifo5[]; x0: number; x1: number; frases: { ws: string[]; x0: number; x1: number; y: number }[] }
const NUNCA = -1e9;
// uma frase, com a primeira tinta em `x`; `h` = a régua (a altura do da manta, na escala do plano); `grande` = o tamanho do 1º `voce` (em passos dos pequenos)
export const umaFrase = (ws: string[], x: number, y: number, h: number, L: Letra5, grande = 1): Texto5 => {
  const gs: Glifo5[] = [];
  let w = x;
  ws.forEach((id, n) => glyphsOf(id).forEach((g, j) => {
    const k = n === 0 ? grande : 1;
    const u = L.u * h * k;
    if (gs.length) w += (j ? L.letra : L.pal) * L.u * h * L.ax * (n === 1 && j === 0 ? Math.min(2, grande ** 0.5) : 1);
    const [a, b] = lados(g);
    const cx = w - a * u * L.ax;
    const cy = y - (w - x) * L.sobe + (L.torta ? L.torta * u * Math.sin(w * 1.7 + y) : 0);
    w = cx + b * u * L.ax;
    gs.push({ x: cx, y: cy, u, L, tr: riscos(g).map((r) => ({ ...r, t0: NUNCA, t1: NUNCA })), a: cx + a * u * L.ax, b: w, id });
  }));
  return { gs, x0: x, x1: w, frases: [{ ws, x0: x, x1: w, y }] };
};
const junta = (ts: Texto5[]): Texto5 => ({ gs: ts.flatMap((t) => t.gs), x0: Math.min(...ts.map((t) => t.x0)), x1: Math.max(...ts.map((t) => t.x1)), frases: ts.flatMap((t) => t.frases) });
const larg = (ws: string[], h: number, L: Letra5) => umaFrase(ws, 0, 0, h, L).x1;
// UMA PÁGINA DELE: as frases do pedaço `n`, repetidas pela mesma ordem, a acabar na frase `ult`. Contam-se de trás para a frente: cada linha acaba onde se manda (`fim[k]`), numa frase
// inteira, e recua até passar de `x0`. `ys` = o meio de cada linha, de cima para baixo. `quantas` = as frases de cada linha (se não, até `x0`); `pula` = lugares por onde nenhuma frase pode passar [linha, de, até] (uma cabeça, no quadro em que a câmera para)
export const pagina = (n: number, x0: number, fim: number[], ys: number[], h: number, o: { ult?: number; quantas?: number[]; pula?: [number, number, number][] } = {}): Texto5 => {
  const F = PAREDE5[n];
  const L = LETRAS[n];
  let k = o.ult ?? F.length - 1;
  const ts: Texto5[] = [];
  for (let r = ys.length - 1; r >= 0; r--) {
    let x = fim[r];
    for (let c = 0; o.quantas ? c < o.quantas[r] : x > x0; ) {
      const ws = F[((k % F.length) + F.length) % F.length];
      const w = larg(ws, h, L);
      const p = (o.pula ?? []).find((q) => q[0] === r && x > q[1] && x - w < q[2]);
      if (p) { x = p[1]; continue; }
      ts.unshift(umaFrase(ws, x - w, ys[r], h, L));
      x -= w + L.frase * L.u * h * L.ax;
      k--;
      c++;
    }
  }
  return junta(ts);
};
export const pedaco = junta;
// O `voce` GRANDE DE CADA UM: na letra dele, com o meio em (x, y); `u` = o passo da grade. As horas vão de 0 a 1: `k` é quanto já se escreveu
export const grande5 = (n: number, x: number, y: number, u: number): Texto5 => {
  const L = LETRAS[n];
  const h = u / L.u;
  return aoLongo(umaFrase(['voce'], x - FORMA * u * L.ax, y, h, L), 0, 1);
};
// põe as horas: a mão começa em `t0` e o último risco cai em `t1`; entre riscos, levanta o giz
export const aoLongo = (T: Texto5, t0: number, t1: number): Texto5 => {
  const R = T.gs.flatMap((g) => g.tr.map((r) => ({ g, r })));
  const quanto = (r: Traco5) => (r.r ? 0.9 : 0.5 + compr(r.p));
  const voo = R.map((q, i) => { if (!i) return 0; const a = R[i - 1]; const [x0, y0] = noMuro(a.g, a.r.p[a.r.p.length - 1]); const [x1, y1] = noMuro(q.g, q.r.p[0]); return 0.5 + 0.55 * Math.hypot(x1 - x0, y1 - y0) / q.g.u; });
  const tot = R.reduce((s, q, i) => s + quanto(q.r) + voo[i], 0);
  let t = 0;
  const hora = new Map<Traco5, [number, number]>();
  R.forEach((q, i) => { t += voo[i]; const a = t; t += quanto(q.r); hora.set(q.r, [mix(t0, t1, a / tot), mix(t0, t1, t / tot)]); });
  return { ...T, gs: T.gs.map((g) => ({ ...g, tr: g.tr.map((r) => { const [a, b] = hora.get(r)!; return { ...r, t0: a, t1: b }; }) })) };
};
// um ponto da grade, posto no muro
export const noMuro = (g: Glifo5, [a, b]: P2): P2 => [g.x + (a * g.L.ax - b * g.L.ay * g.L.inc) * g.u, g.y + b * g.L.ay * g.u];
// onde vai a ponta do giz ao fim de `t` (entre dois riscos, vai pelo ar)
export const ponta5 = (T: Texto5, t: number): P2 => {
  let ant: { g: Glifo5; r: Traco5 } | undefined;
  for (const g of T.gs) for (const r of g.tr) {
    if (t < r.t0) {
      if (!ant) return noMuro(g, r.p[0]);
      const a = noMuro(ant.g, ant.r.p[ant.r.p.length - 1]);
      const b = noMuro(g, r.p[0]);
      const u = suave((t - ant.r.t1) / Math.max(1e-6, r.t0 - ant.r.t1));
      return [mix(a[0], b[0], u), mix(a[1], b[1], u) - 0.12 * Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.sin(Math.PI * u)];
    }
    if (t < r.t1) return noMuro(g, ao(r.p, (t - r.t0) / (r.t1 - r.t0)));
    ant = { g, r };
  }
  return ant ? noMuro(ant.g, ant.r.p[ant.r.p.length - 1]) : [0, 0];
};
// por onde anda o corpo de quem escreve: atrás da mão, devagar (a média de meio segundo para cada lado)
export const atras5 = (T: Texto5, t: number): number => { let s = 0; for (let k = -4; k <= 4; k++) s += ponta5(T, t + k * 0.14)[0]; return s / 9; };
// (o giz está encostado à pedra?)
export const risca5 = (T: Texto5, t: number): boolean => T.gs.some((g) => g.tr.some((r) => t >= r.t0 && t < r.t1));

// ══ AS JUNTAS DAS PEDRAS ══ nenhuma corta um glifo: a junta em pé vai para o vão mais próximo entre as letras que estão naquela fiada
export const desviaJuntas = (T: Texto5) => (ya: number, yb: number, x: number): number => {
  const gs = T.gs.filter((g) => g.y + FORMA * g.u * g.L.ay > ya && g.y - FORMA * g.u * g.L.ay < yb);
  const mal = (q: number) => gs.reduce((s, g) => { const f = 0.35 + Math.abs(FORMA * g.L.inc * g.L.ay * g.u); return s + (q > g.a && q < g.b ? 1 + (4 * Math.min(q - g.a, g.b - q)) / (g.b - g.a) : q > g.a - f && q < g.b + f ? 0.3 : 0); }, 0); // (quando não há vão nenhum: antes encostada a um glifo do que pelo meio dele)
  let melhor = x;
  let m = mal(x);
  for (let d = 0.3; d < 9 && m; d += 0.3) for (const q of [x - d, x + d]) { const v = mal(q); if (v < m) { m = v; melhor = q; } }
  return melhor;
};

// ══ O DESENHO ══ em pixels inteiros. `forca(x, y)` 0..1 = quanto se vê o giz naquele sítio (a luz; o que é velho): longe da luz, apaga-se
const FORCA: number[][] = [[4, 4, 4, 4], [4, 4, 4, 5], [4, 5, 5, 0], [5, 0, 0, 1], [5, 0, 1, 1], [0, 1, 2, 2], [5, 1, 2, 3]];
export const naParede = (Ts: Texto5[], C: Cam, t: number, forca: (x: number, y: number) => number): VPix => {
  let D: Int8Array | null = null;
  const pix: VPix = (X, Y, Q) => {
    if (!D) {
      const { bx, by, sc, W, H } = Q;
      const M = (D = new Int8Array(W * H).fill(-9));
      const X0 = (x: number) => bx + (60 + (x - C.x) * C.z) * sc;
      const Y0 = (y: number) => by + (25 + (y - C.y) * C.z) * sc;
      const poe = (x: number, y: number, v: number) => { if (x >= 0 && y >= 0 && x < W && y < H) M[y * W + x] = v; };
      for (const T of Ts) {
        // (a linha inteira assenta numa grade só: um arredondamento da linha, e o resto somado a ela)
        for (const g of T.gs) {
          const xm = X0((g.a + g.b) / 2);
          const lp = (g.b - g.a) * C.z * sc;
          if (xm < -lp || xm > W + lp) continue;
          const f = forca(g.x, g.y);
          if (f <= 0.03) continue;
          const nv = FORCA[Math.min(FORCA.length - 1, Math.floor(cl(f) * FORCA.length))];
          const ux = Math.max(1.5, g.u * g.L.ax * C.z * sc);
          const uy = Math.max(1.5, g.u * g.L.ay * C.z * sc);
          const ox = Math.round(X0(g.x));
          const oy = Math.round(Y0(g.y));
          const u = Math.min(ux, uy);
          const gr = Math.max(1, Math.round(Math.sqrt(ux * uy) * g.L.e * (g.u > 1.8 * g.L.u * 46 ? 0.8 : 1)));
          const px = ([a, b]: P2): [number, number] => [ox + Math.round(a * ux) - Math.round(b * uy * g.L.inc), oy + Math.round(b * uy)];
          const ld: [number, number][] = [];
          const ps: [number, number, number][] = [];
          for (const r of g.tr) {
            if (t <= r.t0) continue;
            const k = r.t1 > r.t0 ? cl((t - r.t0) / (r.t1 - r.t0)) : 1;
            if (r.r) { ps.push([...px(r.p[0]), Math.max(gr * 0.75, 1, u * r.r * (0.4 + 0.6 * k))]); continue; }
            // (os cantos são sempre os mesmos pixels: só a ponta que se risca agora é que anda)
            const L = compr(r.p) * k;
            let l = 0;
            for (let i = 1; i < r.p.length && l < L; i++) {
              const d = Math.hypot(r.p[i][0] - r.p[i - 1][0], r.p[i][1] - r.p[i - 1][1]);
              const [a, b] = [px(r.p[i - 1]), px(r.p[i])];
              const v = cl((L - l) / d);
              const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
              for (let c = 0; c <= Math.round(n * v); c++) ld.push([Math.round(a[0] + ((b[0] - a[0]) * c) / n), Math.round(a[1] + ((b[1] - a[1]) * c) / n)]);
              l += d;
            }
          }
          const m = Math.max(1, Math.round(u * 0.07));
          const lo = -Math.floor((gr - 1) / 2);
          const grao = (x: number, y: number) => { const h = hash((x - ox) * 7 + 5, (y - oy) * 13 + ox); return nv[h < 0.05 ? 0 : h < 0.26 ? 1 : h < 0.55 ? 2 : 3]; };
          if (u > 5) { for (const [x, y] of ld) for (let b = lo - m; b < lo + gr + m; b++) for (let a = lo - m; a < lo + gr + m; a++) poe(x + a, y + b, -2); for (const [x, y, r] of ps) for (let b = -Math.ceil(r + m); b <= r + m; b++) for (let a = -Math.ceil(r + m); a <= r + m; a++) if (a * a + b * b <= (r + m) ** 2) poe(x + a, y + b, -2); }
          for (const [x, y] of ld) for (let b = lo; b < lo + gr; b++) for (let a = lo; a < lo + gr; a++) poe(x + a, y + b, grao(x + a, y + b));
          for (const [x, y, r] of ps) for (let b = -Math.ceil(r); b <= r; b++) for (let a = -Math.ceil(r); a <= r; a++) if (a * a + b * b <= r * r + r * 0.6) poe(x + a, y + b, grao(x + a, y + b));
        }
      }
    }
    return D[Y * Q.W + X];
  };
  pix.folha = (Q) => (pix(0, 0, Q), D!);
  return pix;
};
