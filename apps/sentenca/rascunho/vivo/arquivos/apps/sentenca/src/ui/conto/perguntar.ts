// A 4ª HISTÓRIA DO CONTADOR, «PERGUNTAR NÃO OFENDE» (cap. 6; o roteiro aprovado: docs/cap6/historia4.md): A PAREDE DAS ACUSAÇÕES (um muro claro, com as frases a giz,
// grandes, e o ponto que se mexe nelas) e o plano 9. O 5 está em perguntar2.ts, o 12 em perguntar3.ts. O Juiz nunca aparece (nem mão, nem sombra). Nenhum fogo na Casa.
import { hash, rnd } from '../../scene/chalkdraw';
import { HISTORIA4_PAREDE } from '../../story/c6contador';
import { glyphsOf, type GlyphDef } from '../../story/lexicon';
import { ceu, nuvens } from './estrelaviva';
import { cl, de, mix, roda, suave, type VCena, type VGrupo, type VItem, type VPix } from './vivo';

// ══ OS GLIFOS NA PAREDE ══ os do léxico (`glyphsOf`), pela mesma conta dos balões (telaviva.ts `glifoPx`), em pixels inteiros; só o traço é mais grosso, porque são grandes.
// Todos na MESMA GRADE: a fila de cima, a do meio e a de baixo de um glifo estão à altura das dos outros, e por isso o ponto de BOATO e o de ALGUÉM descem o mesmo degrau
const NADA = -9;
const meioTraco = (u: number) => Math.max(1, Math.round(u * 0.055));
const raioDe = (g: GlyphDef, u: number, i: number) => Math.max(1, Math.round(u * (g.big.includes(i) ? 0.38 : g.s ? 0.2 : 0.27)));
// a tinta de um glifo para os lados do meio da grade: [à esquerda, à direita]
const lados = (g: GlyphDef, u: number): [number, number] => {
  let a = 1e9;
  let b = -1e9;
  const j = (x: number, r: number) => { a = Math.min(a, x - r); b = Math.max(b, x + r); };
  if (g.F) for (const l of [-1, 1]) j(l * Math.round(u * 1.65), meioTraco(u));
  for (const i of g.p) j(((i % 3) - 1) * u, raioDe(g, u, i));
  for (const l of g.l) for (const i of l) j(((i % 3) - 1) * u, meioTraco(u));
  return [a, b];
};
type Poe = (x: number, y: number) => void;
// `m` = quanto a mais de cada lado (o escuro em volta do giz)
const disco = (put: Poe, x: number, y: number, r: number) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * 0.8) put(x + a, y + b); };
const glifoG = (put: Poe, g: GlyphDef, ox: number, oy: number, u: number, m = 0) => {
  const w = meioTraco(u) + m;
  const linha = (x0: number, y0: number, x1: number, y1: number) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let k = 0; k <= n; k++) { const x = Math.round(x0 + ((x1 - x0) * k) / n); const y = Math.round(y0 + ((y1 - y0) * k) / n); for (let b = -w; b <= w; b++) for (let a = -w; a <= w; a++) put(x + a, y + b); }
  };
  const cel = (i: number): [number, number] => [ox + ((i % 3) - 1) * u, oy + (Math.floor(i / 3) - 1) * u];
  const h = Math.round(u * 1.65);
  const [L, R, T, B] = [ox - h, ox + h, oy - h, oy + h];
  const F = g.F ?? '';
  if ('full N R L'.split(' ').includes(F)) linha(L, T, R, T);
  if ('full U R L'.split(' ').includes(F)) linha(L, B, R, B);
  if ('full U N R V'.split(' ').includes(F)) linha(L, T, L, B);
  if ('full U N L V'.split(' ').includes(F)) linha(R, T, R, B);
  for (const [a, b] of g.l) linha(...cel(a), ...cel(b));
  for (const i of g.p) disco(put, ...cel(i), raioDe(g, u, i) + m);
};
// um PONTO que se mexe, em casas da grade (a = para a direita, b = para baixo; 0, 0 = o meio do glifo); `grande` = o das marcas. `de` = de onde ele veio: o giz que ficou no caminho
export interface PontoSolto { a: number; b: number; grande?: boolean; rasto?: [number, number, number] } // (rasto: [a, b, quanto])
export interface Frase {
  ws: string[];
  x: number; // o começo da frase (unidades do desenho)
  y: number; // a fila do meio
  u: number; // o passo da grade (unidades)
  dx?: number; // a câmera corre: a frase (e a parede) anda isto para o lado
  sem?: Record<number, number[]>; // no glifo n, as casas cujo ponto não se desenha (é o que se mexe)
  soltos?: Record<number, PontoSolto[]>;
  so?: [number, number]; // só do glifo n ao m
}
const defs = (ws: string[]) => ws.flatMap((w) => glyphsOf(w).map((g, j) => ({ g, j })));
// onde fica cada glifo: o meio da grade dele (unidades, a partir do começo da frase), e o comprimento de tudo. As marcas ocupam todas o mesmo lugar
export const onde = (ws: string[], u: number): { x: number[]; w: number } => {
  const x: number[] = [];
  let w = 0;
  defs(ws).forEach(({ g, j }, i, t) => { if (i) w += u * (j ? 0.75 : 1.7); const [a, b] = i === t.length - 1 ? [-1.27 * u, 1.27 * u] : lados(g, 1000).map((v) => (v / 1000) * u); x.push(w - a); w += b - a; });
  return { x, w };
};
export const frase = (f: Frase): VPix => {
  let D: Int8Array | null = null;
  return (X, Y, Q) => {
    if (!D) {
      const { bx, by, sc, W, H } = Q;
      D = new Int8Array(W * H).fill(NADA);
      const M = D;
      const u = 2 * Math.round((f.u * sc) / 2);
      const pos = onde(f.ws, f.u).x;
      const ox = pos.map((v) => Math.round(bx + (f.x + v) * sc) + Math.round((f.dx ?? 0) * sc));
      const oy = Math.round(by + f.y * sc);
      const d0 = Math.round((f.dx ?? 0) * sc);
      const gs = defs(f.ws).map(({ g }, n) => { const s = f.sem?.[n]; return s ? { ...g, p: g.p.filter((i) => !s.includes(i)), big: g.big.filter((i) => !s.includes(i)) } : g; });
      const vale = (n: number) => !f.so || (n >= f.so[0] && n <= f.so[1]);
      const em = (c: (x: number, y: number) => number): Poe => (x, y) => { if (x >= 0 && y >= 0 && x < W && y < H) { const v = c(x, y); if (v !== NADA) M[y * W + x] = v; } };
      const esc = em(() => -2);
      // (o giz: cheio, com uns grãos que falham; o grão é da parede, e anda com ela)
      const giz = em((x, y) => { const h = hash((x - d0) * 7 + 5, y * 13 + 3); return h < 0.03 ? 5 : h < 0.24 ? 1 : h < 0.5 ? 2 : 3; });
      const m = Math.max(1, Math.round(u * 0.045));
      gs.forEach((g, n) => vale(n) && glifoG(esc, g, ox[n], oy, u, m));
      gs.forEach((g, n) => vale(n) && glifoG(giz, g, ox[n], oy, u));
      for (const [k, ps] of Object.entries(f.soltos ?? {})) for (const p of ps) {
        const r = Math.max(1, Math.round(u * (p.grande ? 0.38 : 0.27)));
        const cx = ox[+k];
        const px = Math.round(cx + p.a * u);
        const py = Math.round(oy + p.b * u);
        if (p.rasto && p.rasto[2] > 0) {
          // (o que o giz deixou por onde passou: uma mancha rala, mais larga onde ele estava)
          const [ra, rb, rk] = p.rasto;
          const n = Math.max(1, Math.round(Math.hypot(p.a - ra, p.b - rb) * u));
          const po = em((x, y) => (hash((x - d0) * 3 + 1, y * 5 + 7) < 0.4 * rk ? 1 : NADA));
          const v = new Set<number>();
          for (let q = 0; q <= n; q++) disco((x, y) => { const c = y * W + x; if (!v.has(c)) { v.add(c); po(x, y); } }, Math.round(mix(cx + ra * u, px, q / n)), Math.round(mix(oy + rb * u, py, q / n)), Math.round(r * mix(0.9, 0.6, q / n)));
        }
        disco(esc, px, py, r + m);
        disco(giz, px, py, r);
      }
    }
    return D[Y * Q.W + X];
  };
};

// ══ A PAREDE ══ um muro caiado, claro na noite, com o alto de pedra; a cal gasta nas beiras, os tijolos à mostra, as manchas de outras frases já apagadas. `x0`..`x1`, do alto `y0`
// ao pé `y1`; `falha` = os buracos da cal: [x, y, tamanho]
export interface Muro { x0: number; x1: number; y0: number; y1: number; sd: number; falhas?: [number, number, number][]; apagadas?: [number, number, number, number][]; dentes?: boolean; quebra?: number[][] } // (quebra: a ponta direita do muro, caída, de cima para baixo)
export const muro = (o: Muro): VItem[] => {
  const { x0, x1, y0, y1 } = o;
  const i: VItem[] = [];
  const q = rnd(o.sd * 97 + 11);
  const f = [[x0, y0], ...(o.quebra ?? [[x1, y0], [x1, y1]]), [x0, y1]];
  i.push({ f, k: 0 }, { f, k: 0.96, t: 5 });
  // (a claridade da noite, que vem do alto: a cal mais branca em cima)
  const H = y1 - y0;
  for (const [a, b, k] of [[0, 0.2, 0.2], [0, 0.4, 0.17], [0, 0.62, 0.14], [0, 0.84, 0.1]]) i.push({ f: [[x0, y0 + a * H], [x1, y0 + a * H], [x1, y0 + b * H], [x0, y0 + b * H]].map(([x, y], n) => [x, y + (n > 1 ? 2 * Math.sin(x * 0.1 + b * 9) : 0)]), k, t: 0, v: true });
  // (manchas largas, de cal nova por cima da velha)
  for (let k = 0; k < Math.round((x1 - x0) / 11); k++) { const x = mix(x0, x1, q()); const y = mix(y0 + 4, y1 - 5, q()); const w = 6 + 11 * q(); const h = 2 + 3.4 * q(); const p = Array.from({ length: 15 }, (_, n) => { const a = (n / 14) * 6.2832; const r = 1 + 0.2 * Math.sin(a * 3 + k); return [x + Math.cos(a) * w * r, y + Math.sin(a) * h * r]; }); i.push({ f: p, k: 0.07 + 0.09 * q(), t: k % 3 ? 0 : 4, v: true }); }
  // (as frases que já houve ali, passadas a pano: só o giz espalhado)
  for (const [x, y, w, h] of o.apagadas ?? []) for (let k = 0; k < 9; k++) { const a = x + (q() - 0.5) * w; const b = y + (q() - 0.5) * h; const l = 3 + 5 * q(); i.push({ f: [[a - l, b + 1.4], [a - l * 0.7, b - 0.5], [a + l * 0.8, b - 1.5], [a + l, b], [a + l * 0.4, b + 1.3]], k: 0.12 + 0.12 * q(), t: 1, v: true }); }
  // (as rachas finas da cal)
  for (let k = 0; k < Math.round((x1 - x0) / 17); k++) { let x = mix(x0 + 4, x1 - 4, (k + q()) / Math.round((x1 - x0) / 17)); let y = q() < 0.55 ? y0 + 3 : y1 - 2; const d = y < (y0 + y1) / 2 ? 1 : -1; const p = [[x, y]]; const n = 3 + Math.floor(q() * 4); for (let m = 0; m < n; m++) { x += (q() - 0.45) * 2.6; y += d * (0.9 + 1.6 * q()); p.push([x, y]); } i.push({ p, apaga: true, fino: true }); if (q() < 0.6) { const c = p[Math.floor(n / 2)]; i.push({ p: [c, [c[0] + 2.2 * (q() - 0.5) * 2, c[1] + d * 1.6]], apaga: true, fino: true }); } }
  // (onde a cal caiu: os tijolos)
  for (const [x, y, r] of o.falhas ?? []) {
    // (lascas retas, em degraus de tijolo, e não uma mancha redonda)
    const T = 1.75; // (a altura de um tijolo)
    const n = Math.max(2, Math.round((2 * r) / T));
    const fi = Array.from({ length: n }, (_, k) => { const m = Math.sqrt(Math.max(0.12, 1 - (((k + 0.5) / n) * 2 - 1) ** 2)) * r * 1.5; const s = Math.round(x * 3 + y * 7); return [x - m * (0.6 + 0.6 * hash(k, s)), x + m * (0.6 + 0.6 * hash(k + 9, s))]; });
    const ya = y - (n * T) / 2;
    const p = [...fi.flatMap(([a], k) => [[a + 0.3, ya + k * T], [a, ya + k * T + T * 0.7]]), ...fi.map(([, b], k) => [b, k] as const).reverse().flatMap(([b, k]) => [[b - 0.2, ya + (k + 1) * T], [b, ya + (k + 0.3) * T]])];
    i.push({ f: p, k: 0 });
    fi.forEach(([a, b], k) => { for (let c = a + (k % 2 ? 0.2 : -1.3); c < b; c += 3) { const c0 = Math.max(a + 0.15, c); const c1 = Math.min(b - 0.15, c + 2.7); if (c1 - c0 > 0.5) i.push({ f: [[c0, ya + k * T + 0.2], [c1, ya + k * T + 0.2], [c1, ya + (k + 1) * T - 0.2], [c0, ya + (k + 1) * T - 0.2]], k: 0.3 + 0.28 * hash(k * 5 + Math.round(c * 2), 3), t: 5 }); } });
    i.push({ p: p.slice(n * 2), fino: true, t: 1 }, { p: [p[p.length - 1], ...p.slice(0, 2)], fino: true, t: 1 });
  }
  if (o.dentes) { const n = Math.round((x1 - x0) / 1.7); i.push({ p: Array.from({ length: n + 1 }, (_, k) => [x0 + (k * (x1 - x0)) / n, y0 + (k % 2 ? 2.1 : 3.5)]), apaga: true, e: 0.42 }, { p: [[x0, y0 + 4.6], [x1, y0 + 4.6]], apaga: true, fino: true }); }
  return i;
};
// o alto do muro: pedras chatas, cada uma do seu tamanho, com a beira clara
export const capa = (x0: number, x1: number, y: number, h: number, sd: number): VItem[] => {
  const i: VItem[] = [];
  const q = rnd(sd * 31 + 5);
  for (let x = x0; x < x1; ) { const w = Math.min(x1 - x, 6 + 5 * q()); const a = 0.5 * (q() - 0.5); const p = [[x + 0.2, y - h + a], [x + w * 0.5, y - h - 0.3 + a], [x + w - 0.2, y - h + a * 0.4], [x + w - 0.1, y], [x + 0.1, y]]; i.push({ f: p, k: 0 }, { f: p, k: 0.6 + 0.2 * q(), t: 0 }, { p: [...p, p[0]], e: 0.42, t: 1 }); if (q() < 0.5) i.push({ p: [[x + w * 0.3, y - h * 0.7], [x + w * 0.4, y - h * 0.3], [x + w * 0.36, y]], apaga: true, fino: true }); x += w; }
  i.push({ f: [[x0, y], [x1, y], [x1, y + 1.2], [x0, y + 1.2]], k: 0.6, x: true });
  return i;
};
// o PÓ DE GIZ que cai de onde o ponto passou: `t` = os segundos desde então; `ate` = onde ele para (o chão, um ombro)
export const poDeGiz = (x: number, y: number, t: number, o: { n: number; w: number; ate: (x: number) => number; sd: number; g?: number; dura?: number }): VItem[] => {
  const i: VItem[] = [];
  if (t < 0) return i;
  for (let k = 0; k < o.n; k++) {
    const s = t - 0.5 * hash(k, o.sd) ** 2;
    if (s < 0) continue;
    const a = x + (hash(k, o.sd + 1) - 0.5) * 2 * o.w;
    const px = a + (hash(k, o.sd + 2) - 0.5) * 3.2 * Math.min(1, s) + 0.35 * Math.sin(s * 5 + k);
    const py = y + (hash(k, o.sd + 3) - 0.3) * o.w + 2 * s + 0.5 * (o.g ?? 26) * (0.5 + 0.7 * hash(k, o.sd + 4)) * s * s;
    const fim = o.ate(px);
    const r = 0.15 + 0.24 * hash(k, o.sd + 5) ** 2;
    if (py < fim) i.push(k % 4 === 0 ? { p: [[px, py - 0.9 - 0.5 * s], [px, py]], fino: true, t: 3 } : { dot: [px, py, r], t: k % 3 ? 3 : 1 });
    else if (hash(k, o.sd + 6) < 0.55) i.push({ dot: [px, fim - 0.12, r * 0.9], t: k % 3 ? 3 : 1 }); // (fica)
  }
  return i;
};
// a nuvem miúda do toque: abre-se e some
export const baque = (x: number, y: number, t: number, r: number, k = 1): VItem[] => {
  if (t < 0 || t > 0.7) return [];
  const u = t / 0.7;
  return Array.from({ length: 13 }, (_, n): VItem => { const a = (n / 13) * 6.2832 + 0.2; const d = r * (1.15 + 1.1 * (1 - (1 - u) ** 3)); return { f: roda(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8 + 2.4 * u * u, r * (0.26 + 0.42 * u), 8, r * (0.22 + 0.34 * u)), k: 0.6 * k * (1 - u), t: 2, v: true }; });
};

// ══ 9 · O PONTO QUE DESCE ══ a parede, de perto, e ninguém. No começo da frase, a moldura com o ponto no alto: ele treme, desce um degrau, e para no meio. O resto não muda. A câmera
// corre até o fim: os dois pontos da marca juntam-se num só, outra vez em cima
export const T9 = { treme: 0.55, solta: 1.42, para: 1.8, corre: 2.45, chega: 3.5, junta: 4.2 };
const U9 = 7.3;
const Y9 = 24;
const PE9 = 47.5;
const P9 = onde(HISTORIA4_PAREDE.voce, U9);
const DX9 = [47 - P9.x[0], 74 - P9.x[P9.x.length - 1]]; // (onde a câmera está no começo e no fim)
const chao9 = (dx: number): VItem[] => {
  const o: VItem[] = [];
  const f = [[-8, PE9], [128, PE9], [128, 64], [-8, 64]];
  o.push({ f, k: 0 }, { f, k: 0.2, t: 5 });
  // (as lajes: as juntas correm para um ponto, longe, à altura dos olhos)
  for (let k = -12; k < 26; k++) { const x = k * 13 + dx; o.push({ p: [[x, PE9], [60 + (x - 60) * 1.5, 64]], fino: true, t: 5 }); }
  for (const y of [49.6, 53, 58]) o.push({ p: [[-8, y], [128, y]], fino: true, t: 5 });
  const q = rnd(909);
  for (let k = 0; k < 60; k++) { const x = -20 + q() * 290 + dx; const u = q(); const y = PE9 + 1 + 13 * u; if (x > -8 && x < 128) o.push({ p: [[x, y], [x + 0.8 + 2 * u, y + 0.1]], fino: true, t: k % 3 ? 4 : 5 }); }
  // (o pé da parede: a sombra, o mato que nasce na junta, uns cacos de cal)
  o.push({ f: [[-8, PE9], [128, PE9], [128, PE9 + 1.7], [-8, PE9 + 1.7]], k: 0.75, x: true });
  for (let k = 0; k < 34; k++) { const x = -20 + hash(k, 3) * 290 + dx; if (x < -8 || x > 128) continue; if (k % 3) for (const l of [-1, -0.3, 0.5]) o.push({ p: [[x, PE9 + 0.4], [x + l * 1.1, PE9 - 1.1 - 1.6 * hash(k, l * 10 + 20)]], fino: true, t: 1 }); else { const s = 0.5 + 0.8 * hash(k, 5); const c = [[x - s, PE9 + 1.4], [x - 0.5 * s, PE9 + 0.7], [x + 0.7 * s, PE9 + 0.8], [x + s, PE9 + 1.4]]; o.push({ f: c, k: 0 }, { f: c, k: 0.85, t: 1 }); } }
  return o;
};
// o que há por cima do muro: telhados de outras ruas, sem ninguém, e o céu
const atras9 = (dx: number): VItem[] => {
  const o: VItem[] = [];
  const q = rnd(414);
  for (let x = -20; x < 190; ) { const w = 11 + 12 * q(); const h = 2.4 + 4.6 * q(); const a = x + dx * 0.5; const f = [[a, 6], [a, 3.4 - h], [a + w, 3.4 - h], [a + w, 6]]; if (a < 130 && a + w > -10) { o.push({ f, k: 0 }, { f, k: 0.14, t: 4 }, { p: f, fino: true, t: 5 }, { p: Array.from({ length: Math.round(w) + 1 }, (_, k) => [a + (k * w) / Math.round(w), 3.4 - h + (k % 2 ? 0.7 : 1.5)]), fino: true, t: 5 }); if (q() < 0.6) { const j = a + w * (0.3 + 0.4 * q()); const z = [[j, 4.7 - h + 1], [j + 1.7, 4.7 - h + 1], [j + 1.7, 7.4 - h], [j, 7.4 - h]]; o.push({ p: [...z, z[0]], fino: true, t: 5 }); } } x += w + (q() < 0.4 ? 5 * q() : 0); }
  return o;
};
export const oPontoDesce = (t: number): VCena => {
  const dx = mix(DX9[0], DX9[1], suave((t - T9.corre) / (T9.chega - T9.corre)));
  const g: VGrupo[] = [{ i: [...ceu(t, { ate: 6, esc: 1.2, anda: 0.3 }), ...nuvens(t + 71)], ferve: 3 }, { i: atras9(dx), ferve: 0 }];
  const pa = muro({ x0: -34 + dx, x1: P9.w + 60 + dx, y0: 3, y1: PE9, sd: 9, dentes: true, falhas: [[-14 + dx, 43.6, 4.4], [-22 + dx, 13, 2.4], [P9.x[1] + dx - 14, 45.3, 2.4], [P9.x[2] + dx + 7, 44.6, 3], [P9.x[4] + dx + 27, 43, 5], [P9.x[4] + dx + 33, 12.4, 3]], apagadas: [[P9.x[0] + dx, 39.5, 30, 3], [P9.x[2] + dx, 40.5, 34, 4], [P9.x[4] + dx + 20, 26, 14, 9]] });
  g.push({ i: pa, ferve: 0 }, { i: capa(-34 + dx, P9.w + 60 + dx, 3, 2.7, 9), ferve: 0 }, { i: chao9(dx), ferve: 0 });
  // ── o ponto de ALGUÉM ── treme, cada vez mais; solta-se; cai um degrau; para
  const tr = de(t, T9.treme, T9.solta) * (t < T9.solta ? 1 : 0);
  const u = cl((t - T9.solta) / (T9.para - T9.solta));
  const bt = t - T9.para;
  const cai = u ** 2.1 - (bt > 0 ? 0.07 * Math.exp(-bt * 9) * Math.abs(Math.sin(bt * 19)) : 0);
  const p0: PontoSolto = { a: 0.05 * tr * Math.sin(t * 43), b: -1 + cai + 0.03 * tr * Math.sin(t * 57), rasto: [0, -1, de(t, T9.solta, T9.para) * (1 - 0.35 * de(t, 2, 5))] };
  // ── a marca ── os dois pontos de PERGUNTA, um de cada lado, juntam-se num só, em cima: BOATO
  const ju = cl((t - T9.junta + 0.42) / 0.42) ** 1.8;
  const t2 = de(t, T9.chega - 0.1, T9.junta - 0.42) * (ju > 0 ? 0 : 1);
  const m = P9.x.length - 1;
  const nJ = 1 - ju;
  const mk = (l: number): PontoSolto => ({ a: l * nJ + 0.04 * t2 * Math.sin(t * 47 + l), b: -1 + 0.03 * t2 * Math.sin(t * 53 + l * 2), grande: true, rasto: [l, -1, de(t, T9.junta - 0.42, T9.junta)] });
  g.push({ i: [], pix: frase({ ws: HISTORIA4_PAREDE.voce, x: 0, y: Y9, u: U9, dx, sem: { 0: [4], [m]: [1] }, soltos: { 0: [p0], [m]: [mk(-1), mk(1)] } }) });
  // ── o pó ──
  const X0 = P9.x[0] + dx;
  const XM = P9.x[m] + dx;
  const chao = (x: number) => PE9 + 0.7 + 1.1 * hash(Math.round(x * 7), 3);
  g.push({ i: [
    ...poDeGiz(X0, Y9 - U9 + 2, t - T9.treme - 0.35, { n: 12, w: 1.6, ate: chao, sd: 4 }),
    ...poDeGiz(X0, Y9 + 1.5, bt, { n: 60, w: 2.6, ate: chao, sd: 21 }),
    ...baque(X0, Y9, bt, 2.4),
    ...poDeGiz(XM, Y9 - U9 + 2, t - T9.junta, { n: 26, w: 2.6, ate: chao, sd: 57 }),
    ...baque(XM, Y9 - U9, t - T9.junta, 2.6, 0.6),
  ] });
  // (o toque é de pedra: a parede inteira sente)
  const sa = bt > 0 && bt < 0.35 ? 0.42 * Math.exp(-bt * 11) * Math.sin(bt * 75) : 0;
  if (sa) for (const x of g.slice(1)) x.dy = sa;
  return { g };
};
// o desenho que fica no muro do Contador: a moldura com o ponto no meio
export const vocesNoMuro = (): VCena => ({ g: [{ i: [], pix: frase({ ws: ['voce'], x: 60 - onde(['voce', 'conf'], 10).x[0], y: 25, u: 10 }) }] });
