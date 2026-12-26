// O MURAL A GIZ POR BAIXO DOS CRÉDITOS (docs/cap7/textos.md §5.6, quadro do ponto 3): um desenho mudo por final, no traço das histórias do Contador, que se faz devagar enquanto os nomes sobem.
// `k` (0..1) = o quanto os créditos já subiram: é ele que manda no que já se riscou e no caminho de quem anda; `t` (s) = o relógio: a respiração, o fogo, as mãos. Os quatro desenhos: murais.ts
// e murais2.ts. O desenho encosta-se à direita (os nomes ficam à esquerda) e some-se no preto, ou no branco, para o lado deles.
// BARATO: 12 quadros por segundo; o que já está feito fica guardado (`base`), e cada pessoa tem a folha dela, que só se repinta quando ELA se mexe. Um quadro é copiar, pousar as folhas e dar cor.
import { bayer, hash } from '../../scene/chalkdraw';
import type { FimId } from '../../story/c7textos';
import { cl, guardaGraos, HORA, pintaVivo, riscando, type VGrupo } from '../conto/vivo';
import { absolver, cumprir } from './murais';
import { repetir, secreto } from './murais2';

export interface MuralFinal {
  quadro(t: number, k: number): void;
  solta(): void;
}
type RGB = [number, number, number];
// o que fica: riscado entre `de` e `ate`. `area` = um fundo grande: pinta-se de uma vez, e aparece às riscadas de giz deitado
export interface Peca { de: number; ate: number; g: () => VGrupo[]; area?: boolean }
// o que se mexe: a folha vai de `c` (x0, y0, x1, y1, em unidades), posta em (dx, dy); repinta-se quando `n` muda. `u` 0..1 = quanto já se riscou
export interface Movel { id: string; n: number; c: [number, number, number, number]; g: () => VGrupo[]; dx?: number; dy?: number; u?: number }
export interface Cor {
  papel: RGB; // (o fundo da tela: para onde o desenho se some)
  ceu: [RGB, RGB]; // o fundo do desenho, em cima e embaixo
  tons: Record<number, RGB>; // −1..9 (vivo.ts)
  quente?: Record<number, RGB>; // perto do fogo
  somem: [number, number]; // de x a x: o desenho aparece
}
export interface Desenho {
  cor: Cor;
  fogo?: { x: number; y: number; r: number; forca: (t: number, k: number) => number };
  pecas: Peca[];
  quadro: (t: number, k: number) => Movel[];
}
const DESENHOS: Record<FimId, () => Desenho> = { conf: cumprir, nao: absolver, denovo: repetir, lancar: secreto };
const NADA = -9;
export const PASSOS = 12;

export function criaMural(tela: HTMLCanvasElement, id: FimId): MuralFinal {
  const g = tela.getContext('2d')!;
  const D = DESENHOS[id]();
  guardaGraos(5);
  let W = 0;
  let H = 0;
  let q = { bx: 0, by: 0, sc: 1, cheia: true };
  let img: ImageData | null = null;
  let d32 = new Uint32Array(0);
  let base = new Int8Array(0);
  let folha = new Int8Array(0);
  let fundo = [new Uint32Array(0), new Uint32Array(0)];
  let fora = new Uint8Array(0);
  let calor = new Float32Array(0);
  let ordem = new Float32Array(0); // (0..1: quando cada pixel aparece, às riscadas de giz deitado)
  let feitas = 0; // (quantas peças já estão na base)
  let passo = -1;
  let ultimo = -1;
  const areas = new Map<number, Int8Array>();
  const folhas = new Map<string, { n: number; w: number; h: number; ox: number; oy: number; D: Int8Array }>();
  const cor32 = (c: RGB) => ((255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
  const lut = (T: Record<number, RGB>) => Uint32Array.from({ length: 11 }, (_, i) => cor32(T[i - 1] ?? [255, 255, 255]));
  const LUTS = [lut(D.cor.tons), lut(D.cor.quente ?? D.cor.tons)];
  const mede = () => {
    const linhas = innerHeight >= 600 ? 360 : 210; // (os mesmos pixels dos filmes: FilmeScreen.tsx)
    const s = Math.max(1, Math.round(innerHeight / linhas));
    const w = Math.ceil(innerWidth / s);
    const h = Math.ceil(innerHeight / s);
    if (w === W && h === H) return;
    W = tela.width = w;
    H = tela.height = h;
    const sc = H / 67.5;
    q = { bx: Math.round(W - 120 * sc), by: Math.round(H / 2 - 25 * sc), sc, cheia: true };
    img = g.createImageData(W, H);
    d32 = new Uint32Array(img.data.buffer);
    base = new Int8Array(W * H).fill(NADA);
    folha = new Int8Array(W * H);
    fora = new Uint8Array(W * H);
    calor = new Float32Array(D.fogo ? W * H : 0);
    ordem = new Float32Array(W * H);
    fundo = [new Uint32Array(W * H), new Uint32Array(W * H)];
    feitas = 0;
    areas.clear();
    folhas.clear();
    const [a, b] = D.cor.somem;
    for (let y = 0, i = 0; y < H; y++)
      for (let x = 0; x < W; x++, i++) {
        const X = (x - q.bx) / sc;
        const Y = (y - q.by) / sc;
        const p = bayer(x, y);
        // (a beira do desenho: desfiada, com umas línguas de giz)
        const som = cl((X - a + 5 * Math.sin(Y * 0.21 + 1) + 2.6 * Math.sin(Y * 0.63)) / (b - a));
        // (de um canto ao outro, em faixas tortas, cada uma com as suas falhas)
        ordem[i] = 0.62 * cl((X - 40) / 84) + 0.24 * hash(Math.floor((X * 0.5 + Y) / 2.3), 7) + 0.14 * hash(x * 3 + 1, y * 5 + 2);
        fora[i] = som <= p * 0.96 + 0.02 ? 1 : 0;
        const v = cl((Y + 9) / 68 + (p - 0.5) * 0.24 + (hash(x >> 1, y >> 1) - 0.5) * 0.08);
        const n = Math.floor(v * 5) / 4;
        const c = (k: number): RGB => [0, 1, 2].map((j) => Math.round(D.cor.ceu[0][j] + (D.cor.ceu[1][j] - D.cor.ceu[0][j]) * Math.min(1, n)) + k * [26, 11, -4][j]) as RGB;
        fundo[0][i] = cor32(c(0));
        fundo[1][i] = cor32(c(1));
        if (D.fogo) calor[i] = Math.hypot(X - D.fogo.x, (Y - D.fogo.y) * 1.15) / D.fogo.r + (p - 0.5) * 0.55 + (hash(x, y) - 0.5) * 0.1;
      }
  };
  const aparece = (F: Int8Array, u: number, T: Int8Array) => {
    for (let i = 0; i < F.length; i++) if (F[i] !== NADA && ordem[i] < u * 1.02) T[i] = F[i];
  };
  const pinta = (t: number, k: number) => {
    HORA.t = t;
    // ── o que já está feito ──
    while (feitas < D.pecas.length && k >= D.pecas[feitas].ate) {
      const p = D.pecas[feitas];
      const a = areas.get(feitas);
      if (a && p.area) for (let i = 0; i < a.length; i++) { if (a[i] !== NADA) base[i] = a[i]; }
      else {
        pintaVivo(folha, W, H, { g: p.g() }, q, 0, NADA);
        for (let i = 0; i < folha.length; i++) if (folha[i] !== NADA) base[i] = folha[i];
      }
      areas.delete(feitas++);
    }
    const T = folha;
    const meio: [Int8Array, number][] = [];
    // ── o que se está a riscar ──
    for (let n = feitas; n < D.pecas.length && k > D.pecas[n].de; n++) {
      const p = D.pecas[n];
      const u = cl((k - p.de) / (p.ate - p.de));
      let a = areas.get(n);
      if (!a || !p.area) {
        a ??= new Int8Array(W * H);
        pintaVivo(a, W, H, p.area ? { g: p.g() } : riscando({ g: p.g() }, u), q, 0, NADA);
        areas.set(n, a);
      }
      meio.push([a, p.area ? u : 1]);
    }
    T.set(base);
    for (const [a, u] of meio) aparece(a, u >= 1 ? 2 : u, T);
    // ── quem se mexe ──
    const usadas = new Set<string>();
    for (const m of D.quadro(t, k)) {
      if (m.u !== undefined && m.u <= 0) continue;
      usadas.add(m.id);
      const sc = q.sc;
      const X = Math.round(q.bx + (m.c[0] + (m.dx ?? 0)) * sc);
      const Y = Math.round(q.by + (m.c[1] + (m.dy ?? 0)) * sc);
      const w = Math.ceil(((m.c[2] - m.c[0]) * sc) / 32) * 32; // (poucos tamanhos: o grão do giz guarda-se por tamanho)
      const h = Math.ceil(((m.c[3] - m.c[1]) * sc) / 32) * 32;
      if (X >= W || Y >= H || X + w <= 0 || Y + h <= 0) continue;
      let f = folhas.get(m.id);
      const n = m.u === undefined || m.u >= 1 ? m.n : -1 - Math.round(m.u * 1e4);
      if (!f || f.n !== n || f.w !== w || f.h !== h) {
        if (!f || f.w !== w || f.h !== h) folhas.set(m.id, (f = { n, w, h, ox: 0, oy: 0, D: new Int8Array(w * h) }));
        f.n = n;
        const c = { g: m.g() };
        pintaVivo(f.D, w, h, m.u === undefined || m.u >= 1 ? c : riscando(c, m.u), { bx: -m.c[0] * sc, by: -m.c[1] * sc, sc, cheia: true }, m.n, NADA);
      }
      const F = f.D;
      const xa = Math.max(0, -X);
      const xb = Math.min(w, W - X);
      for (let y = Math.max(0, -Y); y < h && Y + y < H; y++) for (let x = xa, i = y * w + xa, j = (Y + y) * W + X + xa; x < xb; x++, i++, j++) if (F[i] !== NADA) T[j] = F[i];
    }
    for (const c of folhas.keys()) if (!usadas.has(c)) folhas.delete(c);
    // ── a cor ──
    const papel = cor32(D.cor.papel);
    const [L0, L1] = LUTS;
    const [F0, F1] = fundo;
    const abre = (k / 0.035) * 1.02; // (o próprio fundo entra às riscadas)
    const fo = D.fogo ? D.fogo.forca(t, k) : 0;
    for (let i = 0, n = W * H; i < n; i++) {
      if (fora[i]) d32[i] = papel;
      else {
        const v = T[i];
        const quente = fo > 0 && calor[i] < fo;
        d32[i] = v > -2 ? (quente ? L1 : L0)[v + 1] : ordem[i] > abre ? papel : (quente ? F1 : F0)[i];
      }
    }
    g.putImageData(img!, 0, 0);
  };
  return {
    quadro(t, k) {
      const p = Math.floor(t * PASSOS);
      if (p === passo) return;
      passo = p;
      mede();
      const a = performance.now();
      pinta(p / PASSOS, Math.max(ultimo, k)); // (nunca desfaz)
      ultimo = Math.max(ultimo, k);
      if (import.meta.env.DEV) (((globalThis as Record<string, unknown>).__muralMs ??= []) as number[]).push(performance.now() - a);
    },
    solta() {
      areas.clear();
      folhas.clear();
      guardaGraos(1);
      base = folha = new Int8Array(0);
      fora = new Uint8Array(0);
      calor = ordem = new Float32Array(0);
      fundo = [new Uint32Array(0), new Uint32Array(0)];
      d32 = new Uint32Array(0);
      img = null;
      W = H = 0;
      tela.width = tela.height = 1;
    },
  };
}
