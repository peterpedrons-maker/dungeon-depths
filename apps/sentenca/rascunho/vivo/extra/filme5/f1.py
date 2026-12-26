from ed import ed
import re
s=open('manto.ts',encoding='utf8').read()
# simula: adiantável, e mais leve
a=s.index("export const simula ="); b=s.index("// ══ O DESENHO DO PANO ══")
s=s[:a]+'''export interface Simulacao { (t: number): Pano[]; adianta: (ms: number) => boolean } // (`adianta`: trabalha até `ms` milésimos e diz se acabou; chama-se aos bocados, nos planos de antes)
export const simula = (o: { pecas: Peca[]; T: number; antes?: number; ancora: (t: number) => P2[][]; chao: (t: number) => number; sopra?: (t: number, x: number, y: number) => number; trava?: (t: number) => number; forma?: (t: number) => number; fora?: (t: number) => { p: number; i: number; x: (y: number) => number; lado: number }[]; inicio?: (p: number, i: number, j: number, a: P2) => P2 }): Simulacao => {
  const F: Float32Array[] = [];
  const antes = o.antes ?? 1;
  const off = o.pecas.map((_, k) => o.pecas.slice(0, k).reduce((a, q) => a + q.n * NOS, 0));
  const N = o.pecas.reduce((a, q) => a + q.n * NOS, 0);
  const passos = Math.ceil((o.T + antes) / DT);
  const x = new Float32Array(N * 2);
  const v = new Float32Array(N * 2);
  let s = 0;
  // (quem veste o pano é desenhado 24 vezes por segundo; entre dois desenhos, a gola vai em linha reta)
  let A0: P2[][] = [];
  let A1: P2[][] = [];
  let pf: { p: number; i: number; x: (y: number) => number; lado: number }[] = [];
  let bx = new Float32Array(0);
  const passo = () => {
    if (s === 0) {
      A1 = o.ancora(-antes);
      o.pecas.forEach((q, p) => { for (let i = 0; i < q.n; i++) for (let j = 0; j < NOS; j++) { const k = (off[p] + i * NOS + j) * 2; const c = o.inicio ? o.inicio(p, i, j, A1[p][i]) : [A1[p][i][0], A1[p][i][1] + (q.L[i] * j) / (NOS - 1)]; x[k] = v[k] = c[0]; x[k + 1] = v[k + 1] = c[1]; } });
    }
    const t = -antes + s * DT;
    if (s % POR_QUADRO === 0) { A0 = A1; A1 = o.ancora(t + POR_QUADRO * DT); pf = o.fora?.(t) ?? []; bx = new Float32Array(pf.length * NOS); }
    const w = (s % POR_QUADRO) / POR_QUADRO;
    const A = A0.map((q, p) => q.map((c, i): P2 => [mix(c[0], A1[p][i][0], w), mix(c[1], A1[p][i][1], w)]));
    const Y = o.chao(t);
    const tv = o.trava?.(t) ?? 0.982;
    const fm = o.forma?.(t) ?? 0; // (quanto o pano quer voltar ao cair dele, direito)
    for (let k = 0; k < N * 2; k += 2) {
      const [a, b] = [x[k], x[k + 1]];
      x[k] += (a - v[k]) * tv + (o.sopra?.(t, a, b) ?? 0) * DT * DT;
      x[k + 1] += (b - v[k + 1]) * tv + 380 * DT * DT;
      v[k] = a;
      v[k + 1] = b;
    }
    if (fm > 0) o.pecas.forEach((q, p) => {
      const mx = A[p].reduce((a, b) => a + b[0], 0) / q.n;
      for (let i = 0; i < q.n; i++) for (let j = 1; j < NOS; j++) { const k = (off[p] + i * NOS + j) * 2; const u = j / (NOS - 1); x[k] += (mx + (A[p][i][0] - mx) * mix(1, q.roda ?? 1, u) - x[k]) * fm; x[k + 1] += (Math.min(Y, A[p][i][1] + q.L[i] * u) - x[k + 1]) * fm; }
    });
    pf.forEach((f, n) => { for (let j = 1; j < NOS; j++) bx[n * NOS + j] = f.x(x[(off[f.p] + f.i * NOS + j) * 2 + 1]); });
    for (let it = 0; it < 9; it++)
      o.pecas.forEach((q, p) => {
        for (let i = 0; i < q.n; i++) {
          const k0 = (off[p] + i * NOS) * 2;
          x[k0] = A[p][i][0];
          x[k0 + 1] = A[p][i][1];
          const l = q.L[i] / (NOS - 1);
          for (let j = 1; j < NOS; j++) {
            const k = k0 + j * 2;
            const dx = x[k] - x[k - 2];
            const dy = x[k + 1] - x[k - 1];
            const d = Math.hypot(dx, dy) || 1e-6;
            if (d > l || d < l * 0.55) { const c = ((d - (d > l ? l : l * 0.55)) / d) * (j === 1 ? 1 : 0.5); if (j > 1) { x[k - 2] += dx * c; x[k - 1] += dy * c; } x[k] -= dx * c; x[k + 1] -= dy * c; }
            // (a tira do lado: chega-se à distância que a roda do pano pede)
            if (i + 1 < q.n) {
              const m = k + NOS * 2;
              const u = j / (NOS - 1);
              const dA = A[p][i + 1][0] - A[p][i][0];
              const r = q.roda ? dA * mix(1, q.roda, u) : mix(Math.abs(dA), q.barra, Math.pow(u, 0.7));
              const f = (x[m] - x[k] - r) * 0.09;
              x[k] += f;
              x[m] -= f;
              const g = (x[m + 1] - x[k + 1]) * 0.04;
              x[k + 1] += g;
              x[m + 1] -= g;
            }
            if (x[k + 1] > Y) { x[k + 1] = Y; x[k] = mix(x[k], v[k], 0.35); }
          }
        }
        for (let n = 0; n < pf.length; n++) if (pf[n].p === p) for (let j = 1; j < NOS; j++) { const k = (off[p] + pf[n].i * NOS + j) * 2; const b = bx[n * NOS + j]; if ((x[k] - b) * pf[n].lado < 0) x[k] = b; }
      });
    if (s % POR_QUADRO === 0) F.push(x.slice());
    s++;
  };
  const f = (t: number): Pano[] => {
    const q = cl((t + antes) / (DT * POR_QUADRO), 0, Math.floor(passos / POR_QUADRO) - 0.001);
    while (F.length < Math.floor(q) + 2) passo(); // (só até onde é preciso)
    const a = F[Math.floor(q)];
    const b = F[Math.floor(q) + 1];
    const u = q % 1;
    return o.pecas.map((c, p) => Array.from({ length: c.n }, (_, i) => Array.from({ length: NOS }, (_, j): P2 => { const k = (off[p] + i * NOS + j) * 2; return [mix(a[k], b[k], u), mix(a[k + 1], b[k + 1], u)]; })));
  };
  return Object.assign(f, { adianta: (ms: number) => { const t0 = performance.now(); while (s <= passos && performance.now() - t0 < ms) passo(); return s > passos; } });
};

'''+s[b:]
# porFora suavizado
s=s.replace("const [a, b] = lados(c, y); const m = (a + b) / 2;","const [a, b] = macio(y); const m = (a + b) / 2;")
s=s.replace("  const r: { p: number; i: number; x: (y: number) => number; lado: number }[] = [];\n  gola(","""  // (o pano é esticado de um ponto ao outro: a anca e o joelho empurram-no numa curva larga, nunca num bico)
  const macio = (y: number): [number, number] => { let [a, b, n] = [0, 0, 0]; for (let k = -3; k <= 3; k++) { const p = 4 - Math.abs(k); const l = lados(c, y + k * 0.045 * c.h); a += l[0] * p; b += l[1] * p; n += p; } const l = lados(c, y); return [mix(a / n, l[0], 0.3), mix(b / n, l[1], 0.3)]; };
  const r: { p: number; i: number; x: (y: number) => number; lado: number }[] = [];
  gola(""")
# a manga
a=s.index("// o braço de quem veste o manto: não há mangas."); b=s.index("// ══ O GIZ, E O QUE ELE ESCREVE")
s=s[:a]+'''// o cotovelo de um braço que vai do ombro `o` ao pulso `m`. `lado` = para onde ele aponta (1 ou -1)
export const cotovelo = (o: P2, m: P2, l1: number, l2: number, lado: number): P2 => {
  const [dx, dy] = [m[0] - o[0], m[1] - o[1]];
  const D = cl(Math.hypot(dx, dy), Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
  const a = Math.atan2(dx, dy) + lado * Math.acos(cl((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
  return [o[0] + Math.sin(a) * l1, o[1] + Math.cos(a) * l1];
};
// A MANGA: o mesmo pano, um tubo largo do ombro até ao antebraço, que dobra redondo no cotovelo e pesa para baixo. A boca é escura, com a sua beira, e o braço sai lá de dentro.
// `L` = o comprimento dela (é do pano, não de quem o veste); `r` = a largura; `peso` = quanto pende. Entra na massa do corpo: [o pano, a boca, a pele, o escuro por cima da raiz da pele]
export const manga = (cam: P2[], L: number, r: number, pele: Parte[], o: { peso?: number; bal?: number; r0?: number; longe?: boolean } = {}): Parte[] => {
  // (o caminho, com as dobras redondas)
  let q: number[][] = cam;
  for (let k = 0; k < 4; k++) q = [q[0], ...q.slice(0, -1).flatMap((p, i) => [[mix(p[0], q[i + 1][0], 0.25), mix(p[1], q[i + 1][1], 0.25)], [mix(p[0], q[i + 1][0], 0.75), mix(p[1], q[i + 1][1], 0.75)]]), q[q.length - 1]];
  const ac = [0];
  for (let i = 1; i < q.length; i++) ac.push(ac[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const S = Math.min(L, ac[ac.length - 1] * 0.97);
  const em = (d: number): P2 => { let i = 1; while (i < ac.length - 1 && ac[i] < d) i++; const u = (d - ac[i - 1]) / (ac[i] - ac[i - 1] || 1); return [mix(q[i - 1][0], q[i][0], u), mix(q[i - 1][1], q[i][1], u)]; };
  const n = 18;
  const A: number[][] = [];
  const B: number[][] = [];
  let u: P2 = [0, 1];
  for (let k = 0; k <= n; k++) {
    const f = k / n;
    const p = em(f * S);
    const e = 0.06 * S;
    const [a, b] = [em(Math.max(0, f * S - e)), em(Math.min(S, f * S + e))];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const N: P2 = [-u[1], u[0]];
    const R = r * mix(o.r0 ?? 1.2, 1, suave(f * 2.2)) * (1 + 0.12 * suave((f - 0.7) / 0.3));
    const g = (o.peso ?? 0) * suave(f * 1.25);
    const bl = (o.bal ?? 0) * f * f;
    A.push([p[0] + N[0] * (R + g * Math.max(0, N[1])) + bl * Math.max(0, N[1]), p[1] + N[1] * (R + g * Math.max(0, N[1]))]);
    B.push([p[0] - N[0] * (R + g * Math.max(0, -N[1])) + bl * Math.max(0, -N[1]), p[1] - N[1] * (R + g * Math.max(0, -N[1]))]);
  }
  // (a boca)
  const [a, b] = [A[n], B[n]];
  const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const h = [(a[0] - b[0]) / 2, (a[1] - b[1]) / 2];
  const H = Math.hypot(h[0], h[1]);
  const f = 0.4 * H;
  const oval = (e: number, a0: number, a1: number, m = 18) => Array.from({ length: m + 1 }, (_, k) => { const g = mix(a0, a1, k / m); return [c[0] + h[0] * e * Math.cos(g) + u[0] * f * e * Math.sin(g), c[1] + h[1] * e * Math.cos(g) + u[1] * f * e * Math.sin(g)]; });
  const T = Math.PI * 2;
  const E = r * 0.13;
  const d: VItem[] = o.longe ? [] : [{ p: A.slice(5), c: true, e: E, t: 5 }, { p: B.slice(5), c: true, e: E, t: 5 }];
  // (duas pregas, na dobra do cotovelo)
  for (const [k, m] of [[7, 0.5], [10, 0.62]]) d.push({ p: [A[k], [mix(A[k][0], B[k][0], m * 0.6), mix(A[k][1], B[k][1], m * 0.6)], [mix(A[k + 2][0], B[k + 2][0], m), mix(A[k + 2][1], B[k + 2][1], m)]], c: true, fino: true, t: 5 });
  const pano: Parte = { fs: [chapa([...A, ...B.reverse()], 0)], k: CARVAO.k, t: CARVAO.t, dep: d, mudo: true };
  const boca: Parte = { fs: [chapa(oval(1, 0, T).slice(0, -1), 0)], k: 0, mudo: true, dep: [{ p: oval(0.97, 0, T), c: true, e: E * 1.25, t: 1 }] };
  if (!pele.length) return [pano, boca];
  // (o fundo da boca, por cima da raiz do braço)
  const fundo = [...oval(0.86, Math.PI, T, 12), ...oval(0.86, 0, Math.PI, 12).map(([x, y]) => { const s = (x - c[0]) * u[0] + (y - c[1]) * u[1]; return [x - u[0] * s * 0.72, y - u[1] * s * 0.72]; })];
  return [pano, boca, ...pele, { fs: [(e: number) => (e > 0 ? [] : fundo)], k: 0, mudo: true, dep: [{ p: oval(0.97, Math.PI, T, 12), c: true, e: E * 1.25, t: 1 }] }];
};
// a mão que AGARRA o braço de outra: o meio `p`, a direção do braço agarrado `u`; os quatro dedos por cima dele, um ao lado do outro, a palma por baixo. Devolve a pele e onde fica o pulso
export const agarra = (p: P2, u: P2, h: number, cot: P2, aperta = 1): { pele: Parte; pulso: P2 } => {
  const N: P2 = u[0] >= 0 ? [u[1], -u[0]] : [-u[1], u[0]]; // (para cima)
  const at = (a: number, b: number): number[] => [p[0] + (u[0] * a + N[0] * b) * h, p[1] + (u[1] * a + N[1] * b) * h];
  const pulso = at(-0.012, -0.056) as P2;
  const fs: Forma[] = [tubo([[...pulso, 0.017 * h], [...at(-0.004, -0.036), 0.023 * h], [...at(0, -0.02), 0.0265 * h]])];
  const dep: VItem[] = [];
  const I = [-1.5, -0.5, 0.5, 1.5];
  const L = [0.024, 0.029, 0.028, 0.022];
  I.forEach((i, k) => fs.push(tubo([[...at(i * 0.0145, -0.02), 0.0072 * h], [...at(i * 0.0145, mix(0, L[k] * 0.6, aperta)), 0.0076 * h], [...at(i * 0.0145 + 0.002, mix(0.012, L[k], aperta)), 0.0066 * h]])));
  // (o polegar, que fecha por baixo)
  fs.push(tubo([[...at(-0.02, -0.03), 0.0085 * h], [...at(-0.034, -0.016), 0.0075 * h], [...at(-0.037, 0.001), 0.0062 * h]]));
  for (const i of [-1, 0, 1]) dep.push({ p: [at(i * 0.0145, -0.014), at(i * 0.0145 + 0.001, 0.03)], apaga: true, e: 0.0042 * h });
  dep.push({ p: [at(-0.0265, -0.02), at(-0.0285, -0.004)], apaga: true, e: 0.0042 * h });
  fs.push(tubo([[mix(cot[0], pulso[0], 0.1), mix(cot[1], pulso[1], 0.1), 0.0235 * h], [mix(cot[0], pulso[0], 0.45), mix(cot[1], pulso[1], 0.45), 0.0225 * h], [...pulso, 0.0165 * h]]));
  return { pele: { fs, k: 0.86, dep }, pulso };
};
// as mangas vazias, penduradas do pano que ninguém veste
export const mangasVazias = (T: P2[][], L: number, r: number): Parte[] => [1, TIRAS - 2].flatMap((i) => { const s = T[i][0][0] < T[(TIRAS - 1) / 2][0][0] ? -1 : 1; const q = [T[i][0], T[i][2], T[i][4], T[i][6]].map((p, k): P2 => [p[0] + s * r * [0, 0.35, 0.5, 0.45][k], p[1] + r * 0.7]); return manga(q, L, r * 0.86, [], { r0: 1 }); });

'''+s[b:]
open('manto.ts','w',encoding='utf8').write(s)
