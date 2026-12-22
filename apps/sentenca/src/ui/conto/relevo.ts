// O RELEVO (DESIGN.md §265; pedido do Pedro, 22/12: o rosto «muito redondo», a mão «bem estranha»): o que se vê de MUITO perto (o rosto, a mão, o dado na
// mão) não cabe em formas chapadas. Aqui um corpo em 3D de verdade (superfícies em grade) vira um desenho a giz: a luz calculada em cada ponto diz quanto
// de giz ele leva; onde uma coisa passa na frente da outra, um fio escuro; em volta de tudo, o contorno claro de sempre. O pintor (vivo.ts) põe o grão.
// Os pontos vêm em unidades do desenho: x para a direita, y para BAIXO, z para nós.
import type { VItem } from './vivo';

export interface Relevo {
  x: number; // o canto (unidades)
  y: number;
  r: number; // pontos por unidade
  W: number;
  H: number;
  k: Float32Array; // quanto de giz (< 0 = nada aqui; > 1 = brilho)
  t: Int8Array; // o tom do fundo quando o giz falha (-2 = o escuro)
}
export interface Malha {
  p: number[][][]; // [linha][coluna] = [x, y, z]
  cor?: (i: number, j: number) => number; // quanto de giz a matéria tem (1 = pele clara)
  id: number; // coisas diferentes têm um fio escuro entre elas
  mole?: number; // a que distância de profundidade nasce o fio escuro (padrão 0,9)
  brilho?: number; // 0..1: molhado, liso
  fecha?: boolean; // a última coluna encosta na primeira
  vazado?: boolean; // só tapa e é tapado: quem o desenha é outro (o dado a giz, por baixo); aqui fica um buraco com a forma dele
  cru?: boolean; // `cor` já é a luz pronta (o cabelo)
}
export interface LuzRelevo {
  l?: number[]; // de onde vem a luz (y para baixo)
  base?: number;
  forca?: number;
  chapado?: number; // a matéria do corpo das figuras: sem sombra nenhuma; o número é a grossura (unidades) do fio escuro entre as partes (o contorno é `linha`)
}

export function relevo(cx: [number, number, number, number], r: number, ms: Malha[], L: LuzRelevo = {}, linha = 0.36): { it: VItem; z: (x: number, y: number) => number } {
  const [x0, y0, x1, y1] = cx;
  const W = Math.max(2, Math.ceil((x1 - x0) * r));
  const H = Math.max(2, Math.ceil((y1 - y0) * r));
  const n = W * H;
  const Z = new Float32Array(n).fill(-1e9);
  const K = new Float32Array(n).fill(-1);
  const I = new Int16Array(n);
  const M = new Float32Array(n);
  const T = new Int8Array(n).fill(-2);
  let [lx, ly, lz] = L.l ?? [-0.42, -0.62, 0.66];
  const ll = Math.hypot(lx, ly, lz);
  lx /= ll;
  ly /= ll;
  lz /= ll;
  // (o meio caminho entre a luz e nós: o brilho)
  const hl = Math.hypot(lx, ly, lz + 1);
  const base = L.base ?? 0.2;
  const forca = L.forca ?? 0.86;
  const oco = new Set(ms.filter((m) => m.vazado).map((m) => m.id));
  for (const m of ms) {
    const nv = m.p.length;
    const nu = m.p[0].length;
    const X = new Float32Array(nv * nu);
    const Y = new Float32Array(nv * nu);
    const zz = new Float32Array(nv * nu);
    const kk = new Float32Array(nv * nu);
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const q = j * nu + i;
        const p = m.p[j][i];
        X[q] = (p[0] - x0) * r;
        Y[q] = (p[1] - y0) * r;
        zz[q] = p[2];
        const c = m.cor ? m.cor(i, j) : 1;
        if (m.cru) {
          kk[q] = c;
          continue;
        }
        const a = m.p[j][m.fecha ? (i + nu - 2) % (nu - 1) : Math.max(0, i - 1)];
        const b = m.p[j][m.fecha ? (i + 1) % (nu - 1) : Math.min(nu - 1, i + 1)];
        const d = m.p[Math.max(0, j - 1)][i];
        const e = m.p[Math.min(nv - 1, j + 1)][i];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
        const vx = e[0] - d[0], vy = e[1] - d[1], vz = e[2] - d[2];
        let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        const nl = Math.hypot(nx, ny, nz) || 1;
        const s = nz < 0 ? -1 / nl : 1 / nl;
        nx *= s;
        ny *= s;
        nz *= s;
        // (a luz do céu dá a volta: nunca preto de todo; e a beira que foge de nós escurece um pouco)
        const li = Math.max(0, (nx * lx + ny * ly + nz * lz) * 0.82 + 0.18);
        let v = c * (base + forca * li * (0.72 + 0.28 * nz));
        if (m.brilho) v += m.brilho * Math.max(0, (nx * lx + ny * ly + nz * (lz + 1)) / hl) ** 26;
        kk[q] = v;
      }
    const ml = m.mole ?? 0.9;
    const tri = (a: number, b: number, c: number) => {
      const ax = X[a], ay = Y[a], bx = X[b], by = Y[b], gx = X[c], gy = Y[c];
      const D = (bx - ax) * (gy - ay) - (gx - ax) * (by - ay);
      if (Math.abs(D) < 1e-7) return;
      const xa = Math.max(0, Math.ceil(Math.min(ax, bx, gx) - 0.5));
      const xb = Math.min(W - 1, Math.floor(Math.max(ax, bx, gx) - 0.5));
      const ya = Math.max(0, Math.ceil(Math.min(ay, by, gy) - 0.5));
      const yb = Math.min(H - 1, Math.floor(Math.max(ay, by, gy) - 0.5));
      for (let y = ya; y <= yb; y++)
        for (let x = xa; x <= xb; x++) {
          const px = x + 0.5 - ax;
          const py = y + 0.5 - ay;
          const u = (px * (gy - ay) - (gx - ax) * py) / D;
          const w = ((bx - ax) * py - px * (by - ay)) / D;
          if (u < -1e-4 || w < -1e-4 || u + w > 1.0002) continue;
          const z = zz[a] + (zz[b] - zz[a]) * u + (zz[c] - zz[a]) * w;
          const q = y * W + x;
          if (z <= Z[q]) continue;
          Z[q] = z;
          K[q] = kk[a] + (kk[b] - kk[a]) * u + (kk[c] - kk[a]) * w;
          I[q] = m.id;
          M[q] = ml;
        }
    };
    for (let j = 0; j + 1 < nv; j++)
      for (let i = 0; i + 1 < nu; i++) {
        const q = j * nu + i;
        tri(q, q + 1, q + nu);
        tri(q + 1, q + nu + 1, q + nu);
      }
  }
  // ── o escuro onde uma coisa encosta na outra: quem tem algo mais perto de nós em volta perde luz ──
  const O = new Float32Array(n);
  const viz: [number, number, number][] = [];
  for (const [d, w] of [[0.55, 1], [1.3, 0.8], [2.4, 0.5]]) for (let g = 0; g < 8; g++) viz.push([Math.round(Math.cos((g + d) * 0.785) * d * r), Math.round(Math.sin((g + d) * 0.785) * d * r), w]);
  // (num ponto de cada quatro: a sombra é mole, os vizinhos herdam)
  for (let y = 0; y < H; y += 2)
    for (let x = 0; x < W; x += 2) {
      const q = y * W + x;
      let s = 0;
      const z0 = Math.max(Z[q], x + 1 < W ? Z[q + 1] : -1e9, y + 1 < H ? Z[q + W] : -1e9);
      if (z0 < -1e8) continue;
      for (const [a, b, w] of viz) {
        const u = x + a;
        const v = y + b;
        if (u < 0 || v < 0 || u >= W || v >= H) continue;
        const d = Z[v * W + u] - z0 - 0.5;
        if (d > 0) s += w * Math.min(1, d / 1.6) * (d > 9 ? 0.5 : 1);
      }
      s = Math.min(0.62, s * 0.065);
      O[q] = s;
      if (x + 1 < W) O[q + 1] = s;
      if (y + 1 < H) { O[q + W] = s; if (x + 1 < W) O[q + W + 1] = s; }
    }
  for (let q = 0; q < n; q++) if (K[q] >= 0) K[q] = Math.max(0, K[q] * (1 - (L.chapado ? 0 : O[q])));
  // ── os fios: escuro onde algo passa na frente; claro na beira de tudo ──
  const e = Math.max(1, Math.round(linha * r));
  const es = Math.max(1, Math.round(L.chapado ? L.chapado * r : e * 0.62));
  const anel = (m: number) => { const o: [number, number, number][] = []; for (let b = -Math.ceil(m); b <= m; b++) for (let a = -Math.ceil(m); a <= m; a++) if ((a || b) && a * a + b * b <= m * m + 0.5) o.push([a, b, b * W + a]); return o; };
  const A1 = anel(es);
  const m = 2 * e + 1;
  const F = new Uint8Array(n); // 1 = fio escuro; 2 = o contorno claro; 3 = o vão em volta
  const fora = anel(e).map((q) => q[2]);
  const vao = anel(2 * e).map((q) => q[2]);
  for (let y = m; y < H - m; y++)
    for (let x = m; x < W - m; x++) {
      const q = y * W + x;
      const z = Z[q];
      if (z < -1e8) continue;
      // (na beira: risca para fora)
      if (!oco.has(I[q]) && (Z[q - 1] < -1e8 || Z[q + 1] < -1e8 || Z[q - W] < -1e8 || Z[q + W] < -1e8)) {
        for (const d of fora) if (Z[q + d] < -1e8) F[q + d] = 2;
        for (const d of vao) if (Z[q + d] < -1e8 && !F[q + d]) F[q + d] = 3;
      }
      for (const [, , d] of A1) {
        const j = q + d;
        const h = Z[j] - z;
        // (a mão, id >= 20: a palma e o polegar são uma carne só; dois dedos lado a lado, id >= 30, sempre têm um fio entre eles)
        const a = I[j];
        const b = I[q];
        if (h > (a === b ? M[j] * 1.6 : a >= 30 && b >= 30 ? 0 : a >= 20 && b >= 20 ? M[j] * 1.1 : M[j] * 0.32)) {
          F[q] = 1;
          break;
        }
      }
    }
  for (let q = 0; q < n; q++) if (F[q]) K[q] = F[q] === 2 ? 0.98 : 0;
    else if (oco.size && oco.has(I[q]) && Z[q] > -1e8) K[q] = -1;
  const rel: Relevo = { x: x0, y: y0, r, W, H, k: K, t: T };
  return { it: { rel }, z: (x, y) => { const a = Math.floor((x - x0) * r); const b = Math.floor((y - y0) * r); return a < 0 || b < 0 || a >= W || b >= H ? -1e9 : Z[b * W + a]; } };
}

// ── um tubo por uma linha de pontos 3D, cada um com o seu raio; `lado` = o eixo da dobra (o de lado); `ach` = quanto é achatado de frente para trás
export function tubo3(ps: number[][], raio: (u: number) => number, o: { nu?: number; ach?: number; lado?: number[]; gomo?: (u: number, a: number) => number } = {}): number[][][] {
  const nu = o.nu ?? 20;
  const out: number[][][] = [];
  const nv = ps.length;
  let lado = o.lado ?? [1, 0, 0];
  for (let j = 0; j < nv; j++) {
    const a = ps[Math.max(0, j - 1)];
    const b = ps[Math.min(nv - 1, j + 1)];
    const t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const tl = Math.hypot(t[0], t[1], t[2]) || 1;
    for (let k = 0; k < 3; k++) t[k] /= tl;
    // (o lado, sempre perpendicular ao caminho; passa de um anel para o outro, sem torcer)
    const d = lado[0] * t[0] + lado[1] * t[1] + lado[2] * t[2];
    let s = [lado[0] - t[0] * d, lado[1] - t[1] * d, lado[2] - t[2] * d];
    const sl = Math.hypot(s[0], s[1], s[2]) || 1;
    s = s.map((c) => c / sl);
    lado = s;
    const f = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]];
    const u = j / (nv - 1);
    const linha: number[][] = [];
    for (let i = 0; i <= nu; i++) {
      const g = (i / nu) * Math.PI * 2;
      const rr = raio(u) * (o.gomo ? o.gomo(u, g) : 1);
      const c = Math.cos(g) * rr;
      const e = Math.sin(g) * rr * (o.ach ?? 1);
      linha.push([ps[j][0] + s[0] * c + f[0] * e, ps[j][1] + s[1] * c + f[1] * e, ps[j][2] + s[2] * c + f[2] * e]);
    }
    out.push(linha);
  }
  return out;
}
// uma linha lisa por poucos pontos (Catmull-Rom), `n` pontos em cada pedaço
export function liso3(ps: number[][], n = 6): number[][] {
  const out: number[][] = [];
  for (let i = 0; i + 1 < ps.length; i++) {
    const [a, b, c, d] = [ps[Math.max(0, i - 1)], ps[i], ps[i + 1], ps[Math.min(ps.length - 1, i + 2)]];
    for (let k = 0; k < n; k++) {
      const u = k / n;
      out.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u)));
    }
  }
  out.push([...ps[ps.length - 1]]);
  return out;
}
