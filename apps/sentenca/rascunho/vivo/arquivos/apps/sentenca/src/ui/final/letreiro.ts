// OS NOMES, NA PRÓPRIA PAREDE (DESIGN.md §316): uma página dos créditos escrita a giz no desenho. Faz-se uma folha com a HORA em que o giz passa em cada pixel, e um quadro é só comparar; à volta
// das letras o grão da pedra limpa-se (lê-se sempre, seja qual for o fundo). No fim a mão passa por cima, linha a linha: o giz arrasta-se, vira pó e sai. A letra: letra.ts.
import { bayer, hash } from '../../scene/chalkdraw';
import { escreve, type Risco } from './letra';

export type Linha = { s: string | string[]; papel: 'titulo' | 'nome' | 'nota' | 'jogo' | 'fala' }; // (uma lista de nomes: junta-se com um ponto no meio e reparte-se pelas linhas)
const CAP = { titulo: 3, nome: 4.7, nota: 2.7, jogo: 8.4, fala: 4 }; // o alto de uma maiúscula (unidades: a tela tem 67,5 de alto)
const MIUDO = { ...CAP, titulo: 3.5, nota: 3.3, fala: 4.2 }; // (no celular, em poucos pixels, a letra pequena é maior)
const TOM = { titulo: 6, nome: 3, nota: 2, jogo: 3, fala: 3 };
const RESTO = 0.62; // (as pernas e os acentos, entre duas linhas: em maiúsculas)
export const APAGA = 0.62; // (s) a mão a passar

export interface Folha { w: number; h: number; hora: Float32Array; tom: Int8Array; lim: Uint8Array; col: Uint8Array; linhas: { x0: number; x1: number; y0: number; y1: number }[] }

// reparte as palavras em `n` linhas, a mais comprida o mais curta possível
const reparte = (L: number[], vao: number, n: number): number[] => {
  const T = L.length;
  const larg = (a: number, b: number) => { let s = 0; for (let k = a; k < b; k++) s += L[k] + (k > a ? vao : 0); return s; };
  let melhor: number[] = [];
  let m = 1e9;
  const tenta = (de: number, falta: number, cortes: number[], pior: number) => {
    if (pior >= m) return;
    if (falta === 1) { const p = Math.max(pior, larg(de, T)); if (p < m) { m = p; melhor = cortes; } return; }
    for (let k = de + 1; k <= T - falta + 1; k++) tenta(k, falta - 1, [...cortes, k], Math.max(pior, larg(de, k)));
  };
  tenta(0, Math.min(n, T), [], 0);
  return melhor;
};
const quebra = (l: Linha, cap: number, larg: number, n: number): string[] => {
  const pal = typeof l.s === 'string' ? l.s.split(' ') : l.s;
  const junta = typeof l.s === 'string' ? ' ' : '  ·  ';
  const W = pal.map((p) => (escreve(p).w * cap) / 10);
  const vao = ((typeof l.s === 'string' ? 9 : 23) * cap) / 10;
  for (let k = 1; k <= n; k++) {
    const c = [0, ...reparte(W, vao, k), pal.length];
    const o = c.slice(1).map((b, i) => pal.slice(c[i], b).join(junta));
    if (o.every((s) => (escreve(s).w * cap) / 10 <= larg)) return o;
    if (k >= pal.length) break;
  }
  return [];
};

// `larg` × `alt` = o lugar que o desenho guarda para ela (unidades); `sc` = pixels por unidade; `vem` = em quantos segundos se escreve
export function compoe(ls: Linha[], larg: number, alt: number, sc: number, vem: number): Folha {
  const caps = sc < 4 ? MIUDO : CAP;
  let e = 1;
  let R: { s: string; cap: number; tom: number; papel: Linha['papel'] }[] = [];
  let tot = 0;
  const vao = (a: Linha['papel'], b: Linha['papel']) => (a === 'jogo' ? 2 : a === b ? 1.5 : 1.7);
  for (; e > 0.3; e *= 0.94) {
    R = [];
    let cabe = true;
    for (const l of ls) {
      const cap = caps[l.papel] * e;
      const q = quebra(l, cap, larg, l.papel === 'nome' || l.papel === 'fala' ? 3 : 1);
      if (!q.length) { cabe = false; break; }
      R.push(...q.map((s) => ({ s, cap, tom: TOM[l.papel], papel: l.papel })));
    }
    if (!cabe) continue;
    tot = R.reduce((a, r, k) => a + r.cap + (k ? R[k - 1].cap * RESTO * 0.62 + vao(R[k - 1].papel, r.papel) * e : 0), R[0].papel === 'jogo' ? 1.5 : 0); // (a brasa, em cima do nome do jogo)
    if (tot <= alt) break;
  }
  const M = Math.ceil(2.2 * sc); // (a margem: o limpo à volta das letras)
  const miudo = (r: { cap: number }) => r.cap * sc < 12;
  const E = R.map((r) => escreve(r.s, miudo(r) ? (r.cap * sc) / 10 : 0));
  const cx = Math.max(...R.map((r, k) => (E[k].w * r.cap) / 10)) / 2;
  const w = Math.ceil(2 * cx * sc) + 2 * M;
  const h = Math.ceil((tot + 1.4) * sc) + 2 * M;
  const F: Folha = { w, h, hora: new Float32Array(w * h).fill(1e9), tom: new Int8Array(w * h), lim: new Uint8Array(w * h), col: new Uint8Array(w * h), linhas: [] };
  let y = R[0].papel === 'jogo' ? 1.5 : 0;
  const comeca = R.map((_, k) => (R.length > 1 ? (0.36 * vem * k) / (R.length - 1) : 0));
  R.forEach((r, k) => {
    if (k) y += R[k - 1].cap * RESTO * 0.62 + vao(R[k - 1].papel, r.papel) * e;
    y += r.cap;
    const s = (r.cap * sc) / 10;
    const X = Math.round(M + (cx - (E[k].w * r.cap) / 20) * sc);
    const Y = Math.round(M + y * sc);
    // (a grossura do giz: a letra pequena, um pixel; a grande, giz deitado)
    const g = Math.max(r.cap * sc > 10.8 ? 2 : 1, Math.round(r.cap * sc * (r.papel === 'jogo' ? 0.15 : 0.115)));
    const L = E[k].r.reduce((a, q) => a + q.l + 1.2, 0) || 1;
    const dura = vem - comeca[k];
    let ja = 0;
    E[k].r.forEach((q, i) => {
      const brasa = r.papel === 'jogo' && i >= E[k].r.length - 2; // (o último A do nome do jogo: o ACENDER, em ouro, com a brasa em cima)
      risca(F, q, X, Y, s, g, r.papel === 'jogo' && brasa ? 6 : r.tom, comeca[k] + (dura * ja) / L, (dura * q.l) / L, k);
      ja += q.l + 1.2;
    });
    if (r.papel === 'jogo') {
      const a = E[k].r[E[k].r.length - 2].p[1]; // (o vértice)
      ponto(F, X + a[0] * s, Y + a[1] * s, g * 1.25, 8, vem, k);
    }
    F.linhas.push({ x0: X - M, x1: X + Math.ceil(E[k].w * s) + M, y0: Math.round(Y - r.cap * sc * 1.2), y1: Math.round(Y + r.cap * sc * 0.35) });
  });
  // o limpo: 2 px cheios à volta de cada risco, e depois desfiado
  const r1 = Math.max(1, Math.round(0.36 * sc));
  const r2 = Math.max(2, Math.round(1.1 * sc));
  const V: [number, number, number][] = [];
  for (let b = -r2; b <= r2; b++) for (let a = -r2; a <= r2; a++) { const d = Math.hypot(a, b); if (d && d <= r2 + 0.3) V.push([a, b, d <= r1 + 0.3 ? 2 : 1]); }
  const H0 = F.hora.slice();
  for (let j = r2; j < h - r2; j++) for (let i = r2; i < w - r2; i++) {
    const q = j * w + i;
    if (H0[q] > 1e8 || (H0[q - 1] < 1e8 && H0[q + 1] < 1e8 && H0[q - w] < 1e8 && H0[q + w] < 1e8)) continue;
    for (const [a, b, m] of V) {
      const t = q + b * w + a;
      if (H0[t] < 1e8) continue;
      if (F.lim[t] < m) F.lim[t] = m;
      if (F.hora[t] > H0[q]) { F.hora[t] = H0[q]; F.col[t] = F.col[q]; }
    }
  }
  return F;
}
const ponto = (F: Folha, x: number, y: number, r: number, tom: number, t: number, k: number) => {
  for (let b = Math.floor(y - r); b <= y + r; b++) for (let a = Math.floor(x - r); a <= x + r; a++) if ((a - x) ** 2 + (b - y) ** 2 <= r * r && a >= 0 && b >= 0 && a < F.w && b < F.h) { const q = b * F.w + a; F.hora[q] = Math.min(F.hora[q], t); F.tom[q] = tom; F.col[q] = k; }
};
const risca = (F: Folha, q: Risco, X: number, Y: number, s: number, g: number, tom: number, t0: number, dt: number, k: number) => {
  let ja = 0;
  for (let i = 1; i < q.p.length; i++) {
    const [a, b] = [q.p[i - 1], q.p[i]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.ceil(l * s * 2));
    for (let j = 0; j <= n; j++) {
      const u = j / n;
      const x = Math.round(X + (a[0] + (b[0] - a[0]) * u) * s - (g > 1 ? g / 2 : 0));
      const y = Math.round(Y + (a[1] + (b[1] - a[1]) * u) * s - (g > 1 ? g / 2 : 0));
      const t = t0 + dt * ((ja + l * u) / q.l);
      for (let d = 0; d < g; d++) for (let c = 0; c < g; c++) {
        const [px, py] = [x + c, y + d];
        if (px < 0 || py < 0 || px >= F.w || py >= F.h) continue;
        const z = py * F.w + px;
        const h = hash(px * 7 + 3, py * 13 + 1);
        if (g > 2 && h < 0.05) continue; // (a falha do giz, só onde ele é grosso)
        if (F.hora[z] > t) F.hora[z] = t;
        F.tom[z] = tom > 3 ? tom : Math.max(1, h < 0.16 ? tom - 1 : tom);
        F.col[z] = k;
      }
    }
    ja += l;
  }
};

// pousa a página no quadro `T` (tons, W × H), com o canto em (X, Y). `u` = segundos desde que ela começou; `fim` = quando a mão começa a apagá-la
export function pousa(T: Int8Array, W: number, H: number, F: Folha, X: number, Y: number, u: number, fim: number, marca?: Uint8Array) {
  const e = u - fim;
  if (u <= 0 || e > APAGA + 0.35) return;
  const { w, h, hora, tom, lim, col } = F;
  for (let y = Math.max(0, -Y); y < h && Y + y < H; y++) {
    for (let x = Math.max(0, -X), i = y * w + x, j = (Y + y) * W + X + x; x < w && X + x < W; x++, i++, j++) {
      if (hora[i] > u) {
        // (enquanto a mão arrasta, o giz da letra ao lado passa por aqui)
        if (e <= 0) continue;
      }
      let p = 0;
      if (e > 0) {
        // a mão: uma linha para um lado, a seguinte para o outro
        const k = col[i];
        const a = k & 1 ? 1 - x / w : x / w;
        p = (e - 0.1 * k - 0.3 * a - 0.03 * bayer(x, y)) / 0.17;
        if (p > 0) {
          const d = (k & 1 ? -1 : 1) * Math.round(p * 0.05 * h);
          const s = i - d;
          const veio = x - d >= 0 && x - d < w && !lim[s] && hora[s] < 1e8;
          const r = hash(x * 5 + 1, y * 3 + 7);
          if (p < 1 ? veio && r < 0.75 - 0.6 * p : veio && r < 0.1 * (1 - (e - 0.4) / 0.5)) { T[j] = p < 0.5 ? 1 : p < 1 ? 0 : 5; continue; }
          if (p > 0.6 || lim[i] === 0) continue; // (a pedra volta ao que era)
        }
        if (hora[i] > 1e8) continue;
      }
      if (lim[i]) { if (T[j] > -3 && (lim[i] > 1 || bayer(X + x, Y + y) < 0.62)) T[j] = -2; } // (no céu não há grão para limpar)
      else { T[j] = u - hora[i] < 0.12 && tom[i] < 4 ? 9 : tom[i]; if (marca) marca[j] = 1; }
    }
  }
  // o pó que cai de onde o giz está a riscar, e de onde a mão passa
  for (let k = 0; k < F.linhas.length; k++) {
    const L = F.linhas[k];
    for (let n = 0; n < 14; n++) {
      const [a, b, c] = [hash(n, k * 3 + 1), hash(n, k * 3 + 2), hash(n, k * 3 + 5)];
      const t0 = e > -0.1 ? fim + 0.1 * k + 0.3 * (k & 1 ? 1 - a : a) + 0.1 : 0.15 + a * 1.1;
      const q = (u - t0) / 0.7;
      if (q < 0 || q > 1 || c < q * 0.8) continue;
      const x = Math.round(X + L.x0 + (L.x1 - L.x0) * a + 3 * (b - 0.5));
      const y = Math.round(Y + L.y1 + (e > -0.1 ? -(L.y1 - L.y0) * b * 0.6 : 0) + (1 + 9 * q * q) * (h / 60));
      if (x >= 0 && y >= 0 && x < W && y < H) T[y * W + x] = q < 0.4 ? 1 : 5;
    }
  }
}
