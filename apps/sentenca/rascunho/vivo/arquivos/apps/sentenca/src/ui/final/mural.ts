// O MURAL A GIZ DOS CRÉDITOS (DESIGN.md §316; docs/cap7/textos.md §5.6): um desenho mudo por final, no traço das histórias do Contador, mais largo do que a tela. A vista passeia por ele, em planos
// que andam a velocidades diferentes, e os nomes escrevem-se na própria cena, no lugar que cada desenho lhes guarda. Os quatro desenhos: murais.ts e murais2.ts; os nomes: letreiro.ts.
// `t` (s) é um relógio só, o dos créditos: a música, os nomes, a vista e quem anda contam por ele. As medidas: a tela tem 67,5 unidades de alto (y de −8,75 a 58,75) e o x conta-se do meio.
// BARATO: 12 quadros por segundo; cada coisa tem a folha dela, que só se repinta quando ELA muda. Um quadro é pousar as folhas e dar cor.
import { bayer, hash } from '../../scene/chalkdraw';
import type { FimId } from '../../story/c7textos';
import { cl, guardaGraos, HORA, pintaVivo, riscando, type VGrupo } from '../conto/vivo';
import { compoe, pousa, type Folha, type Linha } from './letreiro';
import { absolver, cumprir } from './murais';
import { repetir, secreto } from './murais2';

export interface MuralFinal {
  quadro(agora: number, t: number): void;
  solta(): void;
}
export interface Pag { ini: number; fim: number; linhas: () => Linha[] } // quando começa a escrever-se e quando já não está lá
type RGB = [number, number, number];
export interface Vista { cam: number; meia: number } // para onde se olha (o x do meio, no plano de cá) e meia largura da tela
// uma coisa: a folha vai de `c` (x0, y0, x1, y1, em unidades), posta em (dx, dy); repinta-se quando `n` muda. `u` 0..1 = quanto já se riscou. `f` = quanto anda quando a vista anda (1 = o plano
// de cá; 0,2 = ao longe; 1,5 = à nossa frente)
export interface Movel { id: string; n: number; c: [number, number, number, number]; g: () => VGrupo[]; dx?: number; dy?: number; u?: number; f?: number }
export interface Cor {
  papel: RGB; // (de onde o desenho nasce e para onde se vai)
  fundo: [RGB, RGB]; // a pedra onde se desenha, em cima e embaixo
  ceu?: [RGB, RGB]; // ao ar livre: onde não há nada desenhado, do alto da tela ao horizonte
  tons: Record<number, RGB>; // −1..9 (vivo.ts)
  quente?: Record<number, RGB>; // perto do fogo
  fundoQ?: [RGB, RGB]; // o fundo e o céu, perto do fogo
  ceuQ?: [RGB, RGB];
}
export interface Desenho {
  cor: Cor;
  fogo?: { x: number; y: (t: number) => number; r: number; f: number; forca: (t: number) => number };
  cam: (t: number) => number;
  letras: { f: number; y: [number, number]; larg: number }; // onde os nomes se escrevem: o plano, de que altura a que altura, e até que largura
  quadro: (t: number, v: Vista) => { tras: Movel[]; frente: Movel[] }; // (os nomes ficam entre as duas)
}
const DESENHOS: Record<FimId, (pags: Pag[], total: number) => Desenho> = { conf: cumprir, nao: absolver, denovo: repetir, lancar: secreto };
const NADA = -9;
export const PASSOS = 12;
const VEM_S = 1.15; // (uma página escreve-se)
const ABRE_S = 2.2; // (o desenho nasce, às riscadas de giz deitado)
const FECHA_S = 0.8; // (e vai-se)

export function criaMural(tela: HTMLCanvasElement, id: FimId, pags: Pag[], total: number): MuralFinal {
  const g = tela.getContext('2d')!;
  const D = DESENHOS[id](pags, total);
  guardaGraos(9);
  let W = 0;
  let H = 0;
  let sc = 1;
  let img: ImageData | null = null;
  let d32 = new Uint32Array(0);
  let T = new Int8Array(0);
  let fundo: Uint32Array[] = []; // (o fundo, o fundo quente, o céu, o céu quente)
  let calor = { w: 0, h: 0, d: new Float32Array(0) };
  let ordem = new Float32Array(0); // (0..1: quando cada pixel aparece, às riscadas de giz deitado)
  let ultimo = -1;
  let nasce = -1; // (quando o primeiro quadro ficou pronto: enquanto não está, a tela continua lisa e as folhas pintam-se aos poucos, sem prender o aparelho)
  let prazo = 0;
  let falta = false;
  let marca: Uint8Array | undefined; // (só nos testes: os pixels que são letra)
  const folhas = new Map<string, { n: number; w: number; h: number; D: Int8Array }>();
  const nomes = new Map<number, { chave: string; F: Folha }>();
  const cor32 = (c: RGB) => ((255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0;
  const lut = (Q: Record<number, RGB>) => Uint32Array.from({ length: 11 }, (_, i) => cor32(Q[i - 1] ?? [255, 255, 255]));
  const LUTS = [lut(D.cor.tons), lut(D.cor.quente ?? D.cor.tons)];
  const mede = () => {
    const linhas = innerHeight >= 600 ? 360 : 210; // (os mesmos pixels dos filmes: FilmeScreen.tsx)
    const s = Math.max(1, Math.round(innerHeight / linhas));
    const w = Math.ceil(innerWidth / s);
    const h = Math.ceil(innerHeight / s);
    if (w === W && h === H) return;
    W = tela.width = w;
    H = tela.height = h;
    sc = H / 67.5;
    img = g.createImageData(W, H);
    d32 = new Uint32Array(img.data.buffer);
    T = new Int8Array(W * H);
    ordem = new Float32Array(W * H);
    const C = D.cor;
    const DEG = [C.fundo, C.fundoQ ?? C.fundo, C.ceu ?? C.fundo, C.ceuQ ?? C.ceu ?? C.fundoQ ?? C.fundo];
    fundo = DEG.map(() => new Uint32Array(W * H));
    folhas.clear();
    nomes.clear();
    const esq = D.cam(total) < D.cam(0); // (nasce do lado de onde se vem)
    for (let y = 0, i = 0; y < H; y++)
      for (let x = 0; x < W; x++, i++) {
        const X = ((esq ? W - x : x) / W) * 120;
        const Y = y / sc;
        const p = bayer(x, y);
        // (de um lado ao outro, em faixas tortas, cada uma com as suas falhas)
        ordem[i] = (0.62 * X) / 120 + 0.24 * hash(Math.floor((X * 0.5 + Y) / 2.3), 7) + 0.14 * hash(x * 3 + 1, y * 5 + 2);
        const tr = (p - 0.5) * 0.24 + (hash(x >> 1, y >> 1) - 0.5) * 0.08;
        const v = Math.min(1, Math.floor(cl(Y / 68 + tr) * 7) / 6);
        const z = C.ceu ? Math.min(1, Math.floor(cl((Y / 42) ** 1.7 + tr) * 9) / 8) : v;
        for (let k = 0; k < 4; k++) { const [A, B] = DEG[k]; const u = k > 1 ? z : v; fundo[k][i] = cor32([0, 1, 2].map((j) => Math.round(A[j] + (B[j] - A[j]) * u)) as RGB); }
      }
    if (D.fogo) {
      const n = Math.ceil(D.fogo.r * 1.6 * sc);
      calor = { w: 2 * n, h: 2 * n, d: new Float32Array(4 * n * n) };
      for (let y = 0, i = 0; y < 2 * n; y++) for (let x = 0; x < 2 * n; x++, i++) calor.d[i] = Math.hypot(x - n, (y - n) * 1.15) / sc / D.fogo.r + (bayer(x, y) - 0.5) * 0.55 + (hash(x, y) - 0.5) * 0.1;
    }
  };
  // a folha de uma coisa (pinta-a, se for preciso), posta no quadro
  const poe = (m: Movel, cam: number, usadas: Set<string>, frente: boolean) => {
    if (m.u !== undefined && m.u <= 0) return;
    const X = Math.round(W / 2) - Math.round(cam * (m.f ?? 1) * sc) + Math.round((m.c[0] + (m.dx ?? 0)) * sc);
    const Y = Math.round((m.c[1] + (m.dy ?? 0) + 8.75) * sc);
    const w = Math.ceil(((m.c[2] - m.c[0]) * sc) / 32) * 32; // (poucos tamanhos: o grão do giz guarda-se por tamanho)
    const h = Math.ceil(((m.c[3] - m.c[1]) * sc) / 32) * 32;
    if (X >= W || Y >= H || X + w <= 0 || Y + h <= 0) return;
    usadas.add(m.id);
    let f = folhas.get(m.id);
    const cheia = m.u === undefined || m.u >= 1;
    const n = cheia ? m.n : -1 - Math.round(m.u! * 1e4);
    if (nasce < 0 && (f || performance.now() > prazo)) return void (falta ||= !f);
    if (!f || f.n !== n || f.w !== w || f.h !== h) {
      if (!f || f.w !== w || f.h !== h) folhas.set(m.id, (f = { n, w, h, D: new Int8Array(w * h) }));
      f.n = n;
      const c = { g: m.g() };
      pintaVivo(f.D, w, h, cheia ? c : riscando(c, m.u!), { bx: -m.c[0] * sc, by: -m.c[1] * sc, sc, cheia: true }, m.n, NADA);
    }
    const F = f.D;
    const xa = Math.max(0, -X);
    const xb = Math.min(w, W - X);
    for (let y = Math.max(0, -Y); y < h && Y + y < H; y++) for (let x = xa, i = y * w + xa, j = (Y + y) * W + X + xa; x < xb; x++, i++, j++) if (F[i] !== NADA) {
      if (frente && marca?.[j]) toca(m.id);
      T[j] = F[i];
    }
  };
  // (só nos testes: quem passou por cima de um nome)
  const toca = (quem: string) => { const o = ((globalThis as Record<string, unknown>).__muralToca ??= {}) as Record<string, number>; o[quem] = (o[quem] ?? 0) + 1; };
  const pinta = (t: number, abre: number) => {
    HORA.t = t;
    const cam = D.cam(t);
    const v: Vista = { cam, meia: W / sc / 2 };
    T.fill(-3);
    marca?.fill(0);
    const usadas = new Set<string>();
    const { tras, frente } = D.quadro(t, v);
    for (const m of tras) poe(m, cam, usadas, false);
    // ── os nomes ──
    const L = D.letras;
    pags.forEach((p, k) => {
      if (t < p.ini - 0.3 || t > p.fim + 0.4) return void nomes.delete(k);
      const linhas = p.linhas();
      const chave = JSON.stringify(linhas);
      let q = nomes.get(k);
      const x0 = D.cam((p.ini + p.fim) / 2) * L.f; // (passa pelo meio da tela a meio do tempo dela)
      if (q?.chave !== chave) {
        const anda = Math.abs(D.cam(p.fim) - D.cam(p.ini)) * L.f;
        nomes.set(k, (q = { chave, F: compoe(linhas, Math.min(L.larg, 2 * v.meia - 8 - anda), L.y[1] - L.y[0], sc, VEM_S) }));
      }
      const F = q.F;
      const X = Math.round(W / 2) - Math.round(cam * L.f * sc) + Math.round(x0 * sc - F.w / 2);
      const Y = Math.round(((L.y[0] + L.y[1]) / 2 + 8.75) * sc - F.h / 2);
      pousa(T, W, H, F, X, Y, t - p.ini, p.fim - p.ini - 0.62, marca);
    });
    for (const m of frente) poe(m, cam, usadas, true);
    for (const c of folhas.keys()) if (!usadas.has(c)) folhas.delete(c);
    // ── a cor ──
    const papel = cor32(D.cor.papel);
    const [L0, L1] = LUTS;
    const [F0, F1, C0, C1] = fundo;
    const fecha = (total - t) / FECHA_S;
    const fo = D.fogo ? D.fogo.forca(t) : 0;
    const cx = D.fogo ? Math.round(W / 2) - Math.round(cam * D.fogo.f * sc) + Math.round(D.fogo.x * sc) - calor.w / 2 : 0;
    const cy = D.fogo ? Math.round((D.fogo.y(t) + 8.75) * sc) - calor.h / 2 : 0;
    for (let y = 0, i = 0; y < H; y++) {
      const b = y - cy;
      const ha = fo > 0 && b >= 0 && b < calor.h;
      const linha = b * calor.w - cx;
      const xa = ha ? cl(cx, 0, W) : W;
      const xb = ha ? cl(cx + calor.w, 0, W) : W;
      for (let x = 0; x < W; x++, i++) {
        if (ordem[i] > abre || (fecha < 1 && 0.3 * ordem[i] + 0.7 * hash(x * 3 + 1, y * 5 + 2) > fecha)) { d32[i] = papel; continue; }
        const quente = x >= xa && x < xb && calor.d[linha + x] < fo;
        const c = T[i];
        d32[i] = c > -2 ? (quente ? L1 : L0)[c + 1] : c < -2 ? (quente ? C1 : C0)[i] : (quente ? F1 : F0)[i];
      }
    }
    g.putImageData(img!, 0, 0);
  };
  return {
    quadro(agora, t) {
      const p = Math.floor(agora * PASSOS);
      if (p === ultimo) return;
      ultimo = p;
      mede();
      if (import.meta.env.DEV && (globalThis as Record<string, unknown>).__muralToca) marca = marca?.length === W * H ? marca : new Uint8Array(W * H);
      const a = performance.now();
      prazo = a + 30;
      falta = false;
      pinta(Math.floor(t * PASSOS) / PASSOS, nasce < 0 ? -1 : ((t - nasce) / ABRE_S) * 1.02);
      if (nasce < 0 && !falta) nasce = t;
      if (import.meta.env.DEV) (((globalThis as Record<string, unknown>).__muralMs ??= []) as number[]).push(performance.now() - a);
    },
    solta() {
      folhas.clear();
      nomes.clear();
      guardaGraos(1);
      T = new Int8Array(0);
      ordem = new Float32Array(0);
      calor = { w: 0, h: 0, d: new Float32Array(0) };
      fundo = [];
      d32 = new Uint32Array(0);
      img = null;
      W = H = 0;
      tela.width = tela.height = 1;
    },
  };
}
