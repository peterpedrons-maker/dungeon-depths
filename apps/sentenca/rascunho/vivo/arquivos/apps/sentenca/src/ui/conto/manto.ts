// O MANTO DOS ESCRIVÃES (a 5ª história do Contador, «Tamanho Único»; docs/cap6/historia5.md). Um pano só, que veste quatro corpos: o comprimento dele não muda, e é por aí que se vê que o
// manto é o mesmo e a pessoa não. Aqui moram o PANO (tiras que pendem de uma linha, com peso, folga e chão: a conta faz-se uma vez por plano e guarda-se), o desenho dele (as pregas, a
// barra cosida, o remendo), o CAPUZ, e a maneira de o vestir por cima da gente de gente.ts sem se ver onde um acaba e o outro começa. Não é o do Escrivão do jogo: o capuz é redondo, a
// cor é de carvão, não há capa em V nem mangas em sino.
import { hash } from '../../scene/chalkdraw';
import { chapa, corpoSo, figura, tubo, type Corpo, type Forma, type Parte } from './gente';
import { cl, HORA, mix, suave, type P2, type Pose, type Roupa, type VItem } from './vivo';

// ══ O PANO QUE SE MEXE ══ `ancora(t)` diz onde está presa a ponta de cima de cada tira; o resto cai, balança, atrasa-se e pousa no chão
export interface Peca {
  n: number; // as tiras
  L: number[]; // o comprimento de cada uma
  barra: number; // a distância entre duas tiras, na barra
  roda?: number; // (o manto) em vez da `barra`: a tira do lado fica à distância que a gola pede, vezes isto na barra, com o sinal dela (o pano dá a volta ao corpo)
}
export type Pano = P2[][]; // [tira][nó]
export const NOS = 11;
const DT = 1 / 96;
const POR_QUADRO = 4;
export interface Simulacao { (t: number): Pano[]; adianta: (ms: number) => boolean } // (`adianta`: trabalha até `ms` milésimos e diz se acabou; chama-se aos bocados, nos planos de antes)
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

// ══ O DESENHO DO PANO ══ carvão, com as pregas em dois tons, a barra cosida a pontos largos; `remendo` = em que tira e em que altura está o remendo (o mesmo nos cinco)
export const CARVAO = { k: 0.13, t: 4 };
const em = (T: P2[][], i: number, j: number): P2 => {
  const a = cl(Math.floor(i), 0, T.length - 1);
  const b = Math.min(T.length - 1, a + 1);
  const c = cl(Math.floor(j), 0, NOS - 1);
  const d = Math.min(NOS - 1, c + 1);
  const [u, v] = [cl(i - a), cl(j - c)];
  return [mix(mix(T[a][c][0], T[b][c][0], u), mix(T[a][d][0], T[b][d][0], u), v), mix(mix(T[a][c][1], T[b][c][1], u), mix(T[a][d][1], T[b][d][1], u), v)];
};
export const beira = (T: P2[][]): number[][] => {
  const n = T.length;
  const o: number[][] = T.map((s) => s[0]);
  for (let j = 1; j < NOS; j++) o.push(T[n - 1][j]);
  // (a barra: cada prega faz a sua onda)
  for (let i = n - 2; i >= 0; i--) { const a = T[i + 1][NOS - 1]; const b = T[i][NOS - 1]; const f = Math.min(0.9, Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.22); o.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (i % 2 ? f : -f)], b); }
  for (let j = NOS - 2; j > 0; j--) o.push(T[0][j]);
  return o;
};
export const parteDoPano = (T: P2[][], o: { remendo?: [number, number]; borda?: 0 | 1 | -1; longe?: boolean; e?: number } = {}): Parte => {
  const n = T.length;
  const E = o.e ?? 0.34;
  const d: VItem[] = [];
  const faixa = (i: number, a: number, b: number, k: number, t: number) => { const p: number[][] = []; for (let j = a; j <= b; j++) p.push(em(T, i + 0.12, j)); for (let j = b; j >= a; j--) p.push(em(T, i + 0.9, j)); d.push({ f: p, k, t }); };
  if (!o.longe) for (let i = 0; i < n - 1; i++) if (i % 2 === 0) faixa(i, 1, NOS - 1.02, 0.42, 4);
  for (let i = 1; i < n - 1; i++) {
    const a = i % 2 ? 1.2 : 3.4;
    d.push({ p: Array.from({ length: 9 }, (_, k) => em(T, i, mix(a, NOS - 1.5, k / 8))), c: true, fino: true, t: i % 2 ? 5 : 4 });
  }
  if (!o.longe) {
    // a barra: um risco e os pontos da costura
    const y = NOS - 1.75;
    d.push({ p: Array.from({ length: n * 3 - 2 }, (_, k) => em(T, k / 3, y)), c: true, fino: true, t: 0 });
    for (let k = 0; k < (n - 1) * 2; k++) d.push({ p: [em(T, k / 2 + 0.12, y + 0.42), em(T, k / 2 + 0.36, y + 0.42)], fino: true, t: 1 });
    if (o.remendo) {
      const [i, j] = o.remendo;
      const q = [em(T, i, j), em(T, i + 1.35, j - 0.1), em(T, i + 1.45, j + 1.5), em(T, i + 0.05, j + 1.6)];
      d.push({ f: q, k: 0.5, t: 5 }, { p: [...q, q[0]], apaga: true, fino: true });
      for (let k = 0; k < 4; k++) for (const u of [0.2, 0.5, 0.8]) { const a = q[k]; const b = q[(k + 1) % 4]; const c = [mix(a[0], b[0], u), mix(a[1], b[1], u)]; const m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; d.push({ p: [[mix(c[0], m[0], 0.22), mix(c[1], m[1], 0.22)], [mix(c[0], m[0], -0.2), mix(c[1], m[1], -0.2)]], fino: true, t: 2 }); }
    }
  }
  if (o.borda) { const i = o.borda > 0 ? n - 1 : 0; d.push({ p: T[i].slice(1).map((p) => [p[0] - o.borda! * E * 0.6, p[1]]), c: true, e: E, t: 1 }); }
  return { fs: [chapa(beira(T), 1)], k: CARVAO.k, t: CARVAO.t, dep: d, mudo: true };
};

// ══ O MANTO INTEIRO ══ um pano que dá a volta ao corpo, aberto à frente. Cada tira tem um lugar à volta dele; `yaw` roda-o com quem o veste (0 = para nós, 90 = para a direita,
// 180 = de costas); `solto` 1 = aberto, esticado entre duas mãos (à frente de quem o segura, ou atrás das costas dele: `lado`)
export const TIRAS = 19;
export interface Gola {
  x: number; // o meio dos ombros
  y: number;
  rx: number; // de ombro a ombro (metade)
  rz: number; // do peito às costas (metade)
  yaw: number;
  inc?: number;
  solto?: number;
  larg?: number; // solto: metade da distância entre as mãos
  sy?: number; // solto: a altura das mãos
  sx?: number;
  falta?: number; // a abertura à frente (radianos para cada lado; o manto que não fecha)
}
export const gola = (g: Gola): { p: P2[]; z: number[] } => {
  const Y = (g.yaw * Math.PI) / 180;
  const I = ((g.inc ?? 0) * Math.PI) / 180;
  const d = g.falta ?? 0.22;
  const so = g.solto ?? 0;
  const p: P2[] = [];
  const z: number[] = [];
  for (let i = 0; i < TIRAS; i++) {
    const s = (i / (TIRAS - 1)) * 2 - 1;
    const f = Math.PI + s * (Math.PI - d);
    const ax = g.rx * Math.sin(f) * Math.cos(Y) + g.rz * Math.cos(f) * Math.sin(Y);
    const az = g.rz * Math.cos(f) * Math.cos(Y) - g.rx * Math.sin(f) * Math.sin(Y);
    const ay = -0.2 * g.rx * (1 - Math.abs(Math.sin(f))); // (à frente e atrás a gola sobe até o pescoço)
    const bx = -s * (g.larg ?? g.rx);
    const by = 0.16 * (g.larg ?? 0) * (1 - s * s); // (esticado, o pano faz barriga)
    p.push([mix(g.x + ax * Math.cos(I) - ay * Math.sin(I), (g.sx ?? g.x) + bx, so), mix(g.y + ax * Math.sin(I) + ay * Math.cos(I), (g.sy ?? g.y) + by, so)]);
    z.push(az);
  }
  return { p, z };
};
// as tiras de cá e as de lá do corpo; as de lá mostram o avesso, mais escuro
export const abasDoManto = (T: P2[][], z: number[], o: { remendo?: boolean; tudo?: boolean } = {}): { tras: Parte[]; frente: Parte[] } => {
  if (o.tudo) return { tras: [], frente: [parteDoPano(T, { remendo: o.remendo ? [13, 5.4] : undefined })] };
  const r: { tras: Parte[]; frente: Parte[] } = { tras: [], frente: [] };
  let a = 0;
  while (a < T.length) {
    let b = a;
    while (b + 1 < T.length && z[b + 1] >= 0 === z[a] >= 0) b++;
    const cima = z[a] >= 0;
    const i0 = Math.max(0, a - (cima ? 1 : 0));
    const i1 = Math.min(T.length - 1, b + (cima ? 1 : 0));
    if (i1 > i0) {
      const L = T.slice(i0, i1 + 1);
      const m = 13 - i0;
      const pt = parteDoPano(L, { remendo: cima && o.remendo && m >= 0 && m < L.length - 2 ? [m, 5.4] : undefined, longe: !cima });
      if (cima) r.frente.push(pt);
      else r.tras.push({ ...pt, k: 0.05 });
    }
    a = b + 1;
  }
  return r;
};
// os ombros do manto: o pano deitado por cima deles, do pescoço à ponta
export const cabecao = (g: Gola, R: number): Parte => {
  const Y = (g.yaw * Math.PI) / 180;
  const I = ((g.inc ?? 0) * Math.PI) / 180;
  const w = Math.hypot(g.rx * Math.cos(Y), g.rz * Math.sin(Y));
  const at = (a: number, b: number): number[] => [g.x + a * Math.cos(I) - b * Math.sin(I), g.y + a * Math.sin(I) + b * Math.cos(I)];
  return { fs: [chapa([at(-0.3 * w, -0.62 * R), at(-0.78 * w, -0.22 * R), at(-1.03 * w, 0.35 * R), at(-1.04 * w, 1.1 * R), at(0, mix(0.35, 1.5, Math.abs(Math.sin(Y))) * R), at(1.04 * w, 1.1 * R), at(1.03 * w, 0.35 * R), at(0.78 * w, -0.22 * R), at(0.3 * w, -0.62 * R)], 2)], k: CARVAO.k, t: CARVAO.t, mudo: true };
};

// ══ O CAPUZ ══ `alto` 1 = na cabeça, 0 = caído nas costas; `yaw` como o da cabeça (0 = para nós, 90 = para a direita). Dentro dele, só escuro. (x, y) = o meio da cabeça, `R` = a meia altura dela
export const capuz = (x: number, y: number, R: number, o: { yaw: number; ang?: number; cabelo?: boolean; largo?: number }): Parte[] => {
  const s = Math.sin((o.yaw * Math.PI) / 180);
  const c = Math.cos((o.yaw * Math.PI) / 180);
  const a = o.ang ?? 0;
  const W = o.largo ?? 1;
  const at = (p: number, q: number): number[] => { const m = p * R * W; const n = q * R; const g = (a * Math.PI) / 180; return [x + m * Math.cos(g) - n * Math.sin(g), y + m * Math.sin(g) + n * Math.cos(g)]; };
  // de fora: uma bola de pano, mais cheia atrás, que desce até aos ombros
  const b = -s * 0.24;
  const fora = [[0.1 + b, -1.42], [0.72 + b * 0.8, -1.2], [1.08 + b * 0.7, -0.62], [1.14 + b * 0.5, 0.1], [1.06 + b * 0.3, 0.82], [1.32, 1.42], [1.62, 1.86], [0, 2.3], [-1.62, 1.86], [-1.32, 1.42], [-1.06 + b * 0.3, 0.82], [-1.14 + b * 0.5, 0.1], [-1.08 + b * 0.7, -0.62], [-0.72 + b * 0.8, -1.2], [-0.1 + b, -1.42]].map(([p, q]) => at(p, q));
  const d: VItem[] = [];
  const ps: Parte[] = [{ fs: [chapa(fora, 2)], k: CARVAO.k, t: CARVAO.t, dep: d, mudo: true }];
  // (as pregas, da nuca para a boca do capuz)
  for (const [p, q, r] of [[-0.9, -0.5, 0.35], [-0.5, -1.0, 0.7], [0.5, -1.0, 0.7], [0.9, -0.5, 0.35]]) d.push({ p: [at(p + b, q), at(p * 0.92 + b * 1.4, q + 0.55), at(p * 1.02 + b, q + 1.1 + r)], c: true, fino: true, t: 5 });
  for (const m of [-1, 1]) d.push({ p: [at(m * 0.95, 1.05), at(m * 0.5, 1.6), at(0, 1.82)], c: true, fino: true, t: 5 });
  if (c > -0.45) {
    // a boca: uma beira grossa, e lá dentro nada
    const mx = s * 0.74;
    const lw = 0.72 * Math.max(0.2, 0.28 + 0.72 * c);
    const oval = Array.from({ length: 21 }, (_, k) => { const g = (k / 20) * Math.PI * 2; const f = Math.cos(g); return [mx + Math.sin(g) * lw * (f < 0 ? 0.86 : 1) + s * 0.1 * f, 0.06 - f * (f > 0 ? 1.12 : 1.02)]; });
    const dentro = oval.map(([p, q]) => at(p, q));
    d.push({ f: oval.map(([p, q]) => at(mx + (p - mx) * 1.24, q * 1.12 + 0.02)), k: 0.62, t: 5 }, { p: oval.map(([p, q]) => at(mx + (p - mx) * 1.24, q * 1.12 + 0.02)), c: true, fino: true, t: 1 }, { f: dentro, k: 0 }, { p: dentro, c: true, e: 0.09 * R, t: 2 });
  }
  return ps;
};
// o capuz caído: um rolo de pano à volta do pescoço, com o saco dele nas costas. (x, y) = o pescoço; `l` = para onde a pessoa olha (0 = para nós)
export const capuzCaido = (x: number, y: number, R: number, l: number, bal = 0, ang = 0): { tras: Parte; frente: Parte } => {
  const f = Math.abs(l);
  const [ca, sa] = [Math.cos((ang * Math.PI) / 180), Math.sin((ang * Math.PI) / 180)];
  const at = (p: number, q: number): number[] => { const a = p * R * (l < 0 ? -1 : 1); const b = q * R; return [x + a * ca - b * sa, y + a * sa + b * ca]; };
  const saco = [[-0.9 + 0.1 * f, -0.75], [0.7 - 0.5 * f, -0.75], [1.25 - 0.7 * f, -0.2], [1.3 - 0.8 * f, 0.6], [0, 0.9], [-1.35 - 0.35 * f, 0.95 + 0.5 * f + bal], [-1.45 - 0.5 * f, 0.1 + bal * 0.6]].map(([p, q]) => at(p, q));
  const gola = [[-1.25 - 0.1 * f, -0.1], [-0.85, -0.32], [-0.62 - 0.1 * f, 0.1], [0.05 + 0.25 * f, 0.5], [0.62 + 0.12 * f, 0.12], [0.88, -0.22], [1.25 - 0.1 * f, 0.05], [1.05, 0.72], [0.3 + 0.2 * f, 1.12], [-0.75, 0.95]].map(([p, q]) => at(p, q));
  return {
    tras: { fs: [chapa(saco, 2)], k: 0.3, t: 4, mudo: true, dep: [{ p: [at(-1.2 - 0.3 * f, 0.1), at(-0.95 - 0.3 * f, 0.55 + bal), at(-0.5, 0.75)], c: true, fino: true, t: 5 }] },
    frente: { fs: [chapa(gola, 2)], k: 0.3, t: 4, mudo: true, dep: [{ p: [at(-1.02, 0.18), at(-0.4, 0.66), at(0.15 + 0.2 * f, 0.84), at(0.7, 0.55), at(1.0, 0.2)], c: true, fino: true, t: 0 }, { p: [at(-0.85, 0.5), at(-0.2, 0.92), at(0.4, 0.95)], c: true, fino: true, t: 5 }] },
  };
};

// ══ A GENTE ══ o corpo aos pedaços (gente.ts), para se lhe meter o pano no meio. `alto` = uma pessoa mais estreita ou mais larga do que as outras
export const pedacos = (x: number, y: number, h: number, p: Pose, r: Roupa): Corpo => {
  let c: Corpo | null = null;
  figura(x, y, h, p, { ...r, coleta: (q) => (c = q) });
  return c!;
};
export const estica = (c: Corpo, x0: number, k: number): Corpo => {
  const fx = (p: number[]) => [x0 + (p[0] - x0) * k, ...p.slice(1)];
  const P = (p: P2): P2 => fx(p) as P2;
  const it = (i: VItem): VItem => ('f' in i ? { ...i, f: i.f.map(fx) } : 'p' in i ? { ...i, p: i.p.map(fx) } : i);
  return { ...c, ps: c.ps.map((q) => ({ ...q, fs: q.fs.map((f): Forma => (d) => f(d).map(fx)), dep: q.dep?.map(it), nos: q.nos?.map(fx) })), cab: P(c.cab), pesc: P(c.pesc), oE: P(c.oE), oD: P(c.oD), bE: c.bE.map(P), bD: c.bD.map(P), pE: c.pE.map(P), pD: c.pD.map(P), quad: P(c.quad) };
};
// (o mesmo corpo é pedido várias vezes no mesmo instante: a gola, o que o pano não atravessa, o desenho)
export const guarda = (f: (t: number) => Corpo): ((t: number) => Corpo) => {
  let a = NaN;
  let b = NaN;
  let c: Corpo | null = null;
  return (t) => { if (!c || t !== a || HORA.t !== b) { a = t; b = HORA.t; c = f(t); } return c; };
};
// só a pele do braço (sem a manga da camisa, que ficou debaixo do manto)
// só a mão, sem o braço (o braço, quem o faz é a manga)
export const maoDe = (c: Corpo, la: number): Parte[] => c.ps.filter((q) => q.la === la).slice(0, 1).map((q) => ({ ...q, fs: q.fs.slice(1), k: 0.86 }));
export const bracoDe = (c: Corpo, la: number, manga = false): Parte[] => c.ps.filter((q) => q.la === la).slice(0, manga ? 9 : 1);
export const semBracos = (c: Corpo): { baixo: Parte[]; tronco: Parte[]; cabeca: Parte[] } => ({ baixo: c.ps.slice(0, c.iPesc).filter((q) => !q.br), tronco: c.ps.slice(c.iPesc, c.iCab), cabeca: c.ps.slice(c.iCab, c.iFim) });
export const bloco = (ps: Parte[], h: number, e = 0.0105, fio = 0.0045): VItem[] => corpoSo(ps, e * h, e * h * 0.9, true, fio * h);
// as ancas e as coxas, já com o pano por cima (para a pele nunca espreitar onde ele se estica)
export const ancas = (c: Corpo): Parte => ({ fs: [...[c.pE, c.pD].map((p) => tubo([[...p[0], 0.054 * c.h], [...p[1], 0.044 * c.h], [mix(p[1][0], p[2][0], 0.3), mix(p[1][1], p[2][1], 0.3), 0.036 * c.h]])), tubo([[(c.oE[0] + c.oD[0]) / 2, (c.oE[1] + c.oD[1]) / 2 + 0.05 * c.h, 0.08 * c.h], [...c.quad, 0.084 * c.h]])], k: CARVAO.k, t: CARVAO.t, mudo: true });
// até onde vai o corpo por baixo do pano, à altura `y`: [à esquerda, à direita] (as coxas, os joelhos, as canelas)
export const lados = (c: Corpo, y: number, folga = 1): [number, number] => {
  const h = c.h;
  let a = 1e9;
  let b = -1e9;
  const poe = (x: number, r: number) => { a = Math.min(a, x - r); b = Math.max(b, x + r); };
  const ln = (p: P2[], rs: number[]) => { for (let k = 0; k + 1 < p.length; k++) { const [m, n] = [p[k], p[k + 1]]; if ((m[1] <= y && y <= n[1]) || (n[1] <= y && y <= m[1])) { const u = Math.abs(n[1] - m[1]) < 1e-3 ? 0.5 : (y - m[1]) / (n[1] - m[1]); poe(mix(m[0], n[0], u), mix(rs[k], rs[k + 1], u) * h); if (Math.abs(n[1] - m[1]) < 0.09 * h) { poe(m[0], rs[k] * h); poe(n[0], rs[k + 1] * h); } } } };
  // (`folga`: sentado nos calcanhares, a anca empurra o pano para trás)
  const dob = cl((0.42 * h - Math.abs(c.pE[2][1] - c.pE[0][1])) / (0.2 * h));
  const q = 0.062 * folga * (1 + 0.65 * dob);
  ln(c.pE, [q, 0.05, 0.045]);
  ln(c.pD, [q, 0.05, 0.045]);
  const o: P2 = [(c.oE[0] + c.oD[0]) / 2, (c.oE[1] + c.oD[1]) / 2];
  ln([o, c.quad], [0.1, 0.088]);
  if (a > b) { if (y < o[1]) poe(o[0], 0.1 * h); else for (const q of [c.pE[2], c.pD[2]]) poe(q[0], 0.05 * h); }
  return [a, b];
};
// o pano não atravessa o corpo: as tiras da beira vão por fora dele
export const porFora = (g: Gola, c: Corpo): { p: number; i: number; x: (y: number) => number; lado: number }[] => {
  if ((g.solto ?? 0) > 0.35) return [];
  const Y = (g.yaw * Math.PI) / 180;
  const w = Math.hypot(g.rx * Math.cos(Y), g.rz * Math.sin(Y));
  // (o pano é esticado de um ponto ao outro: a anca e o joelho empurram-no numa curva larga, nunca num bico)
  const macio = (y: number): [number, number] => { let [a, b, n] = [0, 0, 0]; for (let k = -3; k <= 3; k++) { const p = 4 - Math.abs(k); const l = lados(c, y + k * 0.06 * c.h); a += l[0] * p; b += l[1] * p; n += p; } const l = lados(c, y); return [Math.min(a / n, l[0]), Math.max(b / n, l[1])]; };
  const r: { p: number; i: number; x: (y: number) => number; lado: number }[] = [];
  gola({ ...g, inc: 0, solto: 0 }).p.forEach((q, i) => { const f = (q[0] - g.x) / w; if (Math.abs(f) > 0.3) r.push({ p: 0, i, lado: Math.sign(f), x: (y) => { const [a, b] = macio(y); const m = (a + b) / 2; return m + (f > 0 ? b - m : a - m) * Math.min(1, Math.abs(f) * 1.03); } }); });
  return r;
};
// o cotovelo de um braço que vai do ombro `o` ao pulso `m`. `lado` = para onde ele aponta (1 ou -1)
export const cotovelo = (o: P2, m: P2, l1: number, l2: number, lado: number): P2 => {
  const [dx, dy] = [m[0] - o[0], m[1] - o[1]];
  const D = cl(Math.hypot(dx, dy), Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
  const a = Math.atan2(dx, dy) + lado * Math.acos(cl((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
  return [o[0] + Math.sin(a) * l1, o[1] + Math.cos(a) * l1];
};
// A MANGA: o mesmo pano, um tubo largo do ombro até ao antebraço, que dobra redondo no cotovelo e pesa para baixo. A boca é escura, com a sua beira, e o braço sai lá de dentro.
// `L` = o comprimento dela (é do pano, não de quem o veste); `r` = a largura; `peso` = quanto pende. Entra na massa do corpo: [o pano, a boca, a mão com o antebraço, o escuro por cima da raiz da pele]
export const manga = (cam: P2[], L: number, r: number, mao: Parte[], o: { peso?: number; bal?: number; r0?: number; longe?: boolean; pulso?: number; contorno?: number } = {}): Parte[] => {
  // (o caminho, com as dobras redondas)
  let q: number[][] = [cam[0], ...cam.slice(1).flatMap((p, i) => [0.36, 0.68].map((u) => [mix(cam[i][0], p[0], u), mix(cam[i][1], p[1], u)]).concat([[p[0], p[1]]]))];
  for (let k = 0; k < 3; k++) q = [q[0], ...q.slice(0, -1).flatMap((p, i) => [[mix(p[0], q[i + 1][0], 0.25), mix(p[1], q[i + 1][1], 0.25)], [mix(p[0], q[i + 1][0], 0.75), mix(p[1], q[i + 1][1], 0.75)]]), q[q.length - 1]];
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
  const d: VItem[] = o.longe ? [] : [{ p: A.slice(5), c: true, e: E, t: 1 }, { p: B.slice(5), c: true, e: E, t: 1 }];
  // (duas pregas, na dobra do cotovelo)
  for (const [k, m] of [[7, 0.5], [10, 0.62]]) d.push({ p: [A[k], [mix(A[k][0], B[k][0], m * 0.6), mix(A[k][1], B[k][1], m * 0.6)], [mix(A[k + 2][0], B[k + 2][0], m), mix(A[k + 2][1], B[k + 2][1], m)]], c: true, fino: true, t: 5 });
  const pano: Parte = { fs: [chapa([...A, ...B.reverse()], 0)], k: CARVAO.k, t: CARVAO.t, dep: d, mudo: true };
  const boca: Parte = { fs: [chapa(oval(1, 0, T).slice(0, -1), 0)], k: 0, mudo: true, dep: [{ p: oval(0.97, 0, T), c: true, e: E * 1.25, t: 1 }] };
  if (!mao.length) return [pano, boca];
  // (o antebraço, de dentro da boca ao pulso, na mesma massa da mão)
  const F = ac[ac.length - 1];
  const rp = o.pulso ?? r * 0.38;
  const ante = tubo([0, 0.35, 0.7, 1].map((g) => [...em(mix(S * 0.98, F, g)), rp * mix(1.5, 1, g)]));
  const pele = [{ ...mao[0], fs: [ante, ...mao[0].fs] }, ...mao.slice(1)];
  // (o fundo da boca, por cima da raiz do braço)
  const fundo = [...oval(0.86, Math.PI, T, 12), ...oval(0.86, 0, Math.PI, 12).map(([x, y]) => { const s = (x - c[0]) * u[0] + (y - c[1]) * u[1]; return [x - u[0] * s * 0.72, y - u[1] * s * 0.72]; })];
  // (e a sombra da manga no braço: ele nasce do escuro, sem corte)
  const Hs = Math.min(H, (F - S * 0.98) * 0.62); // (nunca chega à mão)
  const sb: VItem[] = Array.from({ length: 9 }, (_, k) => [k * 0.13, (k + 1) * 0.13, 0.86 * (1 - k / 9) ** 1.3]).map(([g0, g1, k]): VItem => { const [p, q] = [em(Math.min(F, S * 0.98 + g0 * Hs)), em(Math.min(F, S * 0.98 + g1 * Hs))]; const w = rp * 1.42; const N = [-u[1] * w, u[0] * w]; return { f: [[p[0] + N[0], p[1] + N[1]], [q[0] + N[0], q[1] + N[1]], [q[0] - N[0], q[1] - N[1]], [p[0] - N[0], p[1] - N[1]]], k, x: true }; });
  // (`contorno`: um fio escuro em roda da mão, para ela se separar do braço que agarra)
  const w = o.contorno ?? 0;
  const roda1: Parte[] = w > 0 ? [{ fs: pele[0].fs.map((g) => (e: number) => (e > 0 ? [] : g(w))), k: 0, mudo: true }] : [];
  return [pano, boca, ...roda1, ...pele, { fs: [(e: number) => (e > 0 ? [] : fundo)], k: 0, mudo: true, dep: [...sb, { p: oval(0.97, Math.PI, T, 12), c: true, e: E * 1.25, t: 1 }] }];
};
// a mão que AGARRA o braço de outra: o meio `p`, a direção do braço agarrado `u`; os quatro dedos por cima dele, um ao lado do outro, a palma por baixo. Devolve a pele e onde fica o pulso
export const agarra = (p: P2, u: P2, h: number, aperta = 1): { pele: Parte; pulso: P2 } => {
  const N: P2 = u[0] >= -0.6 ? [u[1], -u[0]] : [-u[1], u[0]]; // (para cima)
  const at = (a: number, b: number): number[] => [p[0] + (u[0] * a + N[0] * b) * h, p[1] + (u[1] * a + N[1] * b) * h];
  const pulso = at(-0.012, -0.056) as P2;
  const fs: Forma[] = [tubo([[...pulso, 0.017 * h], [...at(-0.004, -0.036), 0.023 * h], [...at(0, -0.02), 0.0265 * h]])];
  const dep: VItem[] = [];
  const I = [-1.5, -0.5, 0.5, 1.5];
  const L = [0.024, 0.029, 0.028, 0.022];
  I.forEach((i, k) => fs.push(tubo([[...at(i * 0.0145, -0.02), 0.0085 * h], [...at(i * 0.0145, mix(0, L[k] * 0.6, aperta)), 0.0092 * h], [...at(i * 0.0145 + 0.002, mix(0.012, L[k], aperta)), 0.0084 * h]])));
  // (o polegar, que fecha por baixo)
  fs.push(tubo([[...at(-0.02, -0.03), 0.0085 * h], [...at(-0.034, -0.016), 0.0075 * h], [...at(-0.037, 0.001), 0.0062 * h]]));
  for (const i of [-1, 0, 1]) dep.push({ p: [at(i * 0.0145, -0.014), at(i * 0.0145 + 0.001, 0.034)], apaga: true, e: 0.0034 * h });
  dep.push({ p: [at(-0.0265, -0.02), at(-0.0285, -0.004)], apaga: true, e: 0.0042 * h });
  return { pele: { fs, k: 0.86, dep }, pulso };
};
// o caminho da manga: sai de dentro dos ombros, para o contorno deles seguir direito para o braço
export const daGola = (pesc: P2, b: P2[]): P2[] => [[mix(pesc[0], b[0][0], 0.5), mix(pesc[1], b[0][1], 0.72)], ...b];
// as mangas vazias, penduradas do pano que ninguém veste
export const mangasVazias = (T: P2[][], L: number, r: number): Parte[] => [1, TIRAS - 2].flatMap((i) => { const s = T[i][0][0] < T[(TIRAS - 1) / 2][0][0] ? -1 : 1; const q = [T[i][0], T[i][2], T[i][4], T[i][6]].map((p, k): P2 => [p[0] + s * r * [0, 0.35, 0.5, 0.45][k], p[1] + r * 0.7]); return manga(q, L, r * 0.86, [], { r0: 1 }); });

// ══ O GIZ, E O QUE ELE ESCREVE ══ riscos miúdos que não são glifo nenhum: cada mão tem a sua letra. Um risco atrás do outro, com a hora de cada um; a ponta do giz anda por eles
export interface Letra {
  alt: number; // a altura dos riscos
  vao: number;
  inc: number; // inclinada (tan)
  sobe: number; // a linha sobe (tan)
  sd: number;
}
export interface Risco {
  p: P2[];
  t0: number;
  t1: number;
}
export const escrita = (x: number, y: number, larg: number, L: Letra, ritmo = 6.2, t0 = 0): Risco[] => {
  const o: Risco[] = [];
  let a = 0;
  let k = 0;
  let resta = 3 + Math.floor(hash(L.sd, 1) * 4);
  let t = t0;
  while (a < larg) {
    const h = hash(k * 7 + L.sd, L.sd * 3 + 5);
    const g = hash(k * 11 + 2, L.sd + 9);
    const H = L.alt * (0.55 + 0.6 * h);
    const yb = y - a * L.sobe + (g - 0.5) * L.alt * 0.16;
    const pt = (u: number, v: number): P2 => [x + a + u * L.vao + v * H * L.inc, yb - v * H];
    const p: P2[] = g < 0.34 ? [pt(0.1, 1), pt(0.02, 0.05)] : g < 0.56 ? [pt(-0.05, 0.75), pt(0.2, 0.05), pt(0.62, 0.55)] : g < 0.74 ? [pt(0.45, 0.95), pt(0, 0.5), pt(0.1, 0), pt(0.5, 0.12)] : g < 0.88 ? [pt(-0.1, 0.42), pt(0.6, 0.5)] : [pt(0, 1.12), pt(0.12, 0), pt(0.42, -0.24)];
    const d = (0.55 + 0.5 * h) / ritmo;
    o.push({ p, t0: t, t1: t + d });
    t += d * 1.35;
    a += L.vao * (0.72 + 0.5 * h);
    k++;
    if (--resta <= 0) { a += L.vao * 1.05; t += 0.5 / ritmo; resta = 2 + Math.floor(hash(k, L.sd + 3) * 5); }
  }
  return o;
};
const ao = (p: P2[], u: number): P2 => { const l = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])); let d = l.reduce((a, b) => a + b, 0) * u; for (let i = 0; i < l.length; i++) { if (d <= l[i]) return [mix(p[i][0], p[i + 1][0], d / l[i]), mix(p[i][1], p[i + 1][1], d / l[i])]; d -= l[i]; } return p[p.length - 1]; };
// o que já está escrito ao fim de `t`, e onde vai a ponta do giz
export const escrito = (rs: Risco[], t: number, e = 0.32, tom = 2): VItem[] => rs.filter((r) => t > r.t0).map((r): VItem => { const u = cl((t - r.t0) / (r.t1 - r.t0)); return { p: u >= 1 ? r.p : [r.p[0], ...r.p.slice(1, -1).filter((_, i) => (i + 1) / (r.p.length - 1) < u), ao(r.p, u)], c: r.p.length > 2, e, t: tom }; });
export const ponta = (rs: Risco[], t: number): P2 => {
  let k = 0;
  while (k < rs.length - 1 && t > rs[k].t1) k++;
  const r = rs[k];
  if (t >= r.t0 || k === 0) return ao(r.p, suave((t - r.t0) / (r.t1 - r.t0)));
  const a = rs[k - 1].p[rs[k - 1].p.length - 1];
  const u = suave((t - rs[k - 1].t1) / (r.t0 - rs[k - 1].t1));
  return [mix(a[0], r.p[0][0], u), mix(a[1], r.p[0][1], u)];
};
// o giz entre os dedos: um toco claro, da palma à ponta
export const giz = (a: P2, b: P2, e: number): VItem[] => [{ p: [a, b], apaga: true, e: e * 1.9, reto: true }, { p: [a, b], e, t: 3, reto: true }];
