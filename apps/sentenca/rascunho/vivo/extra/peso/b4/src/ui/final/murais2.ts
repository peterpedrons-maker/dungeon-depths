// OS MURAIS DOS CRÉDITOS (docs/cap7/textos.md §5.6) · REPETIR: um risco que cai, salta, cai, salta, e nunca chega ao fim da tela. · O SECRETO: a praça da cidade, de dia, com todos; em cima da
// mesa, um dado parado, para que ninguém olha. O motor: mural.ts; as pessoas: ui/conto/gente.ts.
import { hash } from '../../scene/chalkdraw';
import { A_CRIANCA, DA_MANTA, DA_TRANCA, espelha } from '../conto/baldes';
import { braseiro, comNosBracos, corpoDe, despido, OS_CINCO, type Quem } from '../conto/escrivaes';
import { chapa, figura } from '../conto/gente';
import { dado, gx, gy, junta } from '../conto/pecasvivas';
import { lajes } from '../conto/tamanho';
import { passada } from '../conto/tamanho4';
import { cl, de, mix, roda, type Roupa, type VItem } from '../conto/vivo';
import type { Desenho, Movel, Peca } from './mural';
import { casaL, coisa, passo, sombra } from './murais';

const caixa = (P: number[][], k: number, t: number, e = 0.36): VItem[] => [{ f: P, k: 0 }, { f: P, k, t }, { p: [...P, P[0]], e, t: 2 }];

// ══ REPETIR ══ o risco vem de cima, bate, salta, bate. A primeira volta faz as coisas em que ele bate; e depois são sempre as mesmas, pela mesma ordem
const CHAO = 51;
const PASSADA = 27; // (de um toque ao outro)
const RITMO = 1.75; // (s)
const PONTA = 95; // (onde a ponta do risco fica: o mundo é que passa)
const ALTOS = [9, 12.4, 6.4, 15, 10.6, 18.5, 4.6]; // (o alto de cada coisa)
const VOLTA = ALTOS.length;
const alto = (n: number) => ALTOS[((n % VOLTA) + VOLTA) % VOLTA];
const coisaN = (q: number): VItem[] => {
  if (q === 0) { // uma pedra lavrada
    const o: VItem[] = [...caixa([[-6, 0], [-6, -9], [5, -9], [5, 0]], 0.46, 5), ...caixa([[-6, -9], [-4, -10.6], [7, -10.6], [5, -9]], 0.7, 0), ...caixa([[5, 0], [5, -9], [7, -10.6], [7, -1.4]], 0.24, 5)];
    for (let k = 0; k < 9; k++) { const [a, b] = [-5 + 8.6 * hash(k, 3), -1 - 7 * hash(k, 4)]; o.push({ p: [[a, b], [a + 1.1, b - 0.5]], apaga: k % 2 > 0, fino: true, t: 1 }); }
    return o;
  }
  if (q === 1) return braseiro(0, -11.4, 11.4, 5.4);
  if (q === 2) { // três livros, uns por cima dos outros
    return [0, 1, 2].flatMap((k): VItem[] => { const y = -k * 2.1; const [a, b] = [-5.4 + 0.9 * k * (k % 2 ? 1 : -0.3), 5.2 - 0.8 * k]; return [...caixa([[a, y], [a, y - 2.1], [b, y - 2.1], [b, y]], [0.75, 0.4, 0.9][k], k === 1 ? 5 : 1, 0.3), { f: [[b - 0.4, y - 0.4], [b - 0.4, y - 1.7], [a + 2, y - 1.7], [a + 2, y - 0.4]], k: 0.9, t: 3 }, { p: [[a + 2.2, y - 1.05], [b - 0.5, y - 1.05]], apaga: true, fino: true }]; });
  }
  if (q === 3) { // uma porta, fechada, com o arco
    const A = Array.from({ length: 13 }, (_, k) => { const a = Math.PI * (1 - k / 12); return [5.6 * Math.cos(a), -8.6 - 6.2 * Math.sin(a)]; });
    const F = [[-5.6, 0], ...A, [5.6, 0]];
    const D = F.map(([x, y]) => [x * 0.74, Math.min(0, y * 0.88)]);
    return [...caixa(F, 0.4, 5, 0.4), { f: D, k: 0 }, { f: D, k: 0.3, t: 4 }, { p: D, e: 0.3, t: 1 }, ...[-1.5, 1.5].map((x): VItem => ({ p: [[x, 0], [x, -12]], fino: true, t: 1 })), ...[-3, -8.4].map((y): VItem => ({ p: [[-4, y], [4, y]], e: 0.4, t: 0 })), { dot: [2.7, -5.6, 0.5], t: 3 }, ...A.slice(1, -1).map(([x, y]): VItem => ({ p: [[x * 0.78, (y + 8.6) * 0.78 - 8.2], [x, y]], fino: true, t: 1 }))];
  }
  if (q === 4) { // uma mesa, com um prato
    return [...[-6.4, 4.9].flatMap((x) => caixa([[x, 0], [x + 0.2, -9], [x + 1.6, -9], [x + 1.6, 0]], 0.5, 5, 0.28)), ...caixa([[-8, -9], [-8, -10.5], [8, -10.5], [8, -9]], 0.8, 0), ...Array.from({ length: 5 }, (_, k): VItem => ({ p: [[-7 + k * 3, -9.7], [-5.4 + k * 3, -9.8]], apaga: true, fino: true }))];
  }
  if (q === 5) { // três degraus
    return [2, 1, 0].flatMap((k): VItem[] => { const [a, h] = [-15 + k * 6, 6.2 * (k + 1)]; return caixa([[a, 0], [a, -h], [a + 6.1, -h], [a + 6.1, 0]], 0.32 + 0.12 * k, 5).concat(...caixa([[a - 0.4, -h], [a - 0.4, -h + 1.1], [a + 6.3, -h + 1.1], [a + 6.3, -h]], 0.8, 0, 0.26)); });
  }
  const f = chapa([[-5, 0], [-4.4, -2.6], [-1.6, -4.2], [2.4, -4.5], [4.8, -2.4], [5.2, 0]], 2); // um monte de pó de giz
  return [{ f: f(0), k: 0 }, { f: f(0), k: 0.7, t: 1 }, ...Array.from({ length: 34 }, (_, k): VItem => { const x = 14 * (hash(k, 3) - 0.5); return { dot: [x, 0.7 - Math.max(0, 4.2 - 0.17 * x * x) * hash(k, 4), 0.2 + 0.24 * hash(k, 5)], t: k % 3 ? 2 : 3 }; })];
};
// onde vai o risco a `s` toques do princípio (s < 0: ainda cai do alto)
const doRisco = (s: number): number[] => {
  const n = Math.floor(s);
  const u = s - n;
  const [a, b] = [alto(n), alto(n + 1)];
  const sobe = 17 + 6 * hash(((n % VOLTA) + VOLTA) % VOLTA, 5) + 0.35 * Math.abs(a - b);
  return [s * PASSADA, CHAO - mix(a, b, u) - sobe * 4 * u * (1 - u) - 0.5];
};
export const repetir = (): Desenho => {
  let t0 = -1;
  const colunas = (k: number): VItem[] => {
    // um vão da arcada: o pilar e o arco, ao longe; por trás, escuro
    const o: VItem[] = [];
    const A = (r: number, y0: number) => Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (1 - i / 14); return [16 + r * Math.cos(a), y0 - r * 0.95 * Math.sin(a)]; });
    const P = [[-0.1, 52], [-0.1, -11], [32.1, -11], [32.1, 52], [28, 52], ...A(12, 14).reverse(), [4, 52]];
    o.push({ f: P, k: 0.42, t: 4 }, { p: [[4, 52], ...A(12, 14), [28, 52]], e: 0.36, t: 5 });
    for (const x of [-0.6, 27.4]) o.push({ p: [[x, 14.4], [x + 5.2, 14.4]], e: 0.5, t: 5 }, { p: [[x, 48.6], [x + 5.2, 48.6]], e: 0.5, t: 5 });
    for (let i = 0; i < 15; i++) { const a = Math.PI * (i / 14); o.push({ p: [[16 + 12 * Math.cos(a), 14 - 11.4 * Math.sin(a)], [16 + 15 * Math.cos(a), 14 - 14.3 * Math.sin(a)]], fino: true, t: 5 }); }
    for (let i = 0; i < 16; i++) { const [a, b] = [hash(i, k + 3) * 3, 16 + 32 * hash(i, k + 4)]; for (const x of [0.4, 28.6]) o.push({ p: [[x + a * 0.6, b], [x + a * 0.6 + 1.4, b]], fino: true, t: 5 }); }
    return o;
  };
  return {
    cor: {
      papel: [0, 0, 0], ceu: [[5, 6, 14], [16, 20, 38]], somem: [44, 60],
      tons: { [-1]: [150, 158, 178], 0: [146, 156, 180], 1: [174, 182, 202], 2: [206, 212, 222], 3: [240, 242, 244], 4: [36, 42, 70], 5: [80, 90, 124], 6: [255, 200, 110], 7: [170, 214, 236], 8: [220, 120, 70], 9: [255, 255, 255] },
    },
    pecas: [],
    quadro: (t, k) => {
      if (t0 < 0) t0 = t - k * 100; // (aberto no meio: como se viesse desde o princípio)
      const s = (t - t0) / RITMO - 1.6;
      const X0 = PONTA - Math.max(0, s) * PASSADA; // (o mundo, quando já se bateu uma vez)
      const m: Movel[] = [];
      // a arcada, ao longe, devagar: só aparece à segunda volta
      const ar = cl((s - VOLTA + 1.5) / 3);
      const D = Math.max(0, s) * PASSADA * 0.22;
      if (ar > 0) for (let n = Math.floor((D + 10) / 32); n * 32 - D < 92; n++) m.push({ id: `a${n % 4}`, n: 0, u: ar, c: [0, -12, 32.2, 53], dx: 36 + n * 32 - D, g: () => [{ i: colunas(n % 4), ferve: 0 }] });
      // as coisas
      for (let n = Math.max(0, Math.floor(s) - 3); n <= s + 1.4; n++) {
        const x = X0 + n * PASSADA;
        const u = n < VOLTA ? cl((s - n + 0.42) / 0.5) : 1;
        const d = s - n; // (o toque)
        const q = n % VOLTA;
        m.push({ id: `n${n % 6}`, n: q, u, c: [-16, -20, 10.5, 3], dx: x, dy: CHAO, g: () => [{ i: coisaN(q), ferve: 0 }] });
        if (d >= 0 && d < 0.55) m.push({ id: `p${n % 6}`, n: passo(t), c: [-11, -9, 11, 5], dx: x, dy: CHAO - alto(n), g: () => [{ i: Array.from({ length: 16 }, (_, j): VItem => { const v = d / 0.55; const l = hash(j, n % VOLTA) - 0.5; const r = 1 - (1 - v) ** 2; return j < 7 ? { f: roda(l * 15 * r, -0.4 - 1.6 * r * hash(j, 6), 0.7 + 1.5 * v, 9, 0.5 + 0.9 * v), k: 0.75 * (1 - v), t: 2, v: true } : { dot: [l * 17 * r, -13 * r * hash(j, 7) * (1 - 0.7 * v), 0.3 * (1.2 - v)], t: 3 }; }), ferve: 0 }] });
      }
      // o chão, riscado até onde ele já foi
      m.push({ id: 'chao', n: passo(t), c: [40, 49, 122, 60], g: () => [{ i: [{ p: Array.from({ length: 28 }, (_, i) => [40 + i * 3, CHAO + 0.4 + 0.25 * Math.sin(i * 2.1)]), e: 0.4, t: 1 }, ...Array.from({ length: 24 }, (_, i): VItem => { const w = 96; const a = 34 + ((((i * 4 + 3 * hash(i, 2) - Math.max(0, s) * PASSADA) % w) + w) % w); const b = CHAO + 1.6 + 6 * hash(i, 3); return { p: [[a, b], [a + 1 + 2.4 * hash(i, 4), b]], fino: true, t: i % 3 ? 5 : 1 }; })], ferve: 0 }], u: cl((s + 0.2) / 1.2) });
      // o RISCO: a ponta clara, e atrás o giz, que se gasta
      m.push({
        id: 'risco', n: passo(t), c: [40, -13, 104, 53],
        g: () => {
          const i: VItem[] = [];
          const passoS = 0.035;
          const N = 74;
          for (let j = N; j > 0; j--) {
            const [a, b] = [s - j * passoS, s - (j - 1) * passoS];
            if (b <= -1) continue;
            const v = j / N;
            const P = [doRisco(Math.max(-1, a)), doRisco(b)].map(([x, y]) => [X0 + x, y]);
            if (hash(Math.round(a / passoS), 5) < (v - 0.35) * 1.5) continue; // (o rasto desfaz-se em bocados)
            i.push({ p: P, e: mix(0.95, 0.34, v), t: v < 0.12 ? 3 : v < 0.55 ? 2 : 1 });
          }
          const [x, y] = doRisco(Math.max(-1, s));
          i.push({ f: roda(X0 + x, y, 0.95, 12, 0.95), k: 1, t: 9 });
          return [{ i, ferve: 0, treme: 0.05 }];
        },
      });
      return m;
    },
  };
};

// ══ O SECRETO ══ de dia, na praça. Ninguém espera nada: come-se, ri-se, leva-se pão. O dado está na mesa como podia estar uma colher
const MX = 88; // (o meio da mesa)
const MY = 40; // (o tampo, a beira de cá)
const MP = 51; // (os pés dela)
const Q3: Quem = { ...OS_CINCO[2], h: 36 };
const Q4: Quem = { ...OS_CINCO[3], h: 18.5 };
const Q5: Quem = { ...OS_CINCO[4], h: 27.5 };
const mesaS = (): VItem[] => {
  const o: VItem[] = [{ f: roda(MX, MP + 0.3, 17, 20, 1.7), k: 0.5, x: true }];
  for (const [x, y] of [[-11.5, MP - 2.6], [9.6, MP - 2.6], [-13, MP], [11, MP]]) o.push(...caixa([[MX + x, MY + 1], [MX + x + 2, MY + 1], [MX + x + 1.8, y], [MX + x + 0.2, y]], 0.5, 5, 0.3));
  o.push(...caixa([[MX - 14.6, MY], [MX + 14.6, MY], [MX + 14.6, MY + 1.9], [MX - 14.6, MY + 1.9]], 0.55, 5), ...caixa([[MX - 12.2, MY - 4.2], [MX + 12.2, MY - 4.2], [MX + 14.6, MY], [MX - 14.6, MY]], 0.42, 0));
  for (const y of [1.3, 2.7]) o.push({ p: [[MX - 15.6 + y * 0.6, MY - y], [MX + 15.6 - y * 0.6, MY - y]], apaga: true, fino: true });
  // duas tigelas e um jarro
  for (const [x, y, r] of [[-8, -2.1, 1.7], [9.2, -2.6, 1.6]]) o.push({ f: roda(MX + x + 0.4, MY + y + 0.7, r * 1.2, 14, r * 0.4), k: 0.5, x: true }, ...caixa([[MX + x - r, MY + y - 0.5], [MX + x + r, MY + y - 0.5], [MX + x + r * 0.55, MY + y + 0.9], [MX + x - r * 0.55, MY + y + 0.9]], 0.85, 1, 0.24), { f: roda(MX + x, MY + y - 0.5, r, 14, r * 0.34), k: 0 }, { p: roda(MX + x, MY + y - 0.5, r, 14, r * 0.34), c: true, fino: true, t: 3 });
  const j = chapa([[-1, 0], [-1.7, -1.6], [-0.75, -3.5], [-0.95, -4.4], [0.95, -4.4], [0.75, -3.5], [1.7, -1.6], [1, 0]], 2)(0).map(([a, b]) => [MX + 5.2 + a, MY - 1.9 + b]);
  o.push({ f: j, k: 0 }, { f: j, k: 0.75, t: 2 }, { p: [...j, j[0]], e: 0.24, t: 3 }, { p: [[MX + 6.5, MY - 5.7], [MX + 7.9, MY - 5], [MX + 6.7, MY - 3.7]], c: true, e: 0.3, t: 3 });
  // o dado
  o.push({ f: roda(MX - 0.4, MY - 0.6, 3.6, 16, 0.8), k: 0.85, x: true }, { f: roda(MX - 1.6, MY - 2.7, 3, 14), k: 0 }, ...dado(MX - 1.6, MY - 2.6, 1.95, junta(gx(26), gy(-32)), { e: 0.3 }).filter((q) => !('p' in q && q.fino)).map((q): VItem => ('f' in q && q.k ? { ...q, k: 1, t: q.k > 0.7 ? 3 : q.k > 0.45 ? 1 : 0 } : q)));
  return o;
};
const LADO: Partial<Roupa> = { rosto: 1, yaw: 90, ombros: 0.7 };
// (todos desenhados a olhar para a direita; `d` −1 = ao espelho)
interface Gente { id: string; x: number; y: number; h: number; k: number; larg: number; d?: 1 | -1; por?: number; semSombra?: boolean; f: (t: number) => VItem[] }
const GENTE: Gente[] = [
  // atrás da mesa: a da trança e o da manta, um para o outro
  { id: 'tranca', x: 79, y: 41.5, h: 26, k: 0.3, larg: 11, f: (t) => { const r = Math.max(0, Math.sin(t * 0.5)) ** 3; return figura(79, 41.5, 26, { le: [-5, -3], ld: [6, 3], be: [0, 0], bd: [0, 0], inc: 3 + 1.4 * Math.sin(t * 1.1), cab: 2 - 6 * r + 2 * Math.sin(t * 0.8) }, { ...DA_TRANCA, ...LADO, ri: r, vento: 0.12 * Math.sin(t * 1.9), pegaE: [79 + 7.4, 41.5 - 13.6 + 0.9 * Math.sin(t * 2.1), -1], pegaD: [79 + 6.6, 41.5 - 12 - 0.7 * Math.sin(t * 2.1 + 1), -1] }); } },
  { id: 'manta', x: 99, y: 41.5, h: 27, k: 0.44, larg: 12, d: -1, f: (t) => { const r = Math.max(0, Math.sin(t * 0.5 - 0.7)) ** 3; return figura(99, 41.5, 27, { le: [-5, -3], ld: [6, 3], be: [0, 0], bd: [0, 0], inc: 2 - 5 * r + Math.sin(t * 1.3), cab: 3 - 9 * r }, { ...DA_MANTA, ...LADO, ri: r, vento: 0.1 * Math.sin(t * 1.7), pegaE: [99 + 5.4, 41.5 - 12.6 - 0.5 * r, -1], pegaD: [99 + 7, 41.5 - 13.2 - 2.2 * Math.max(0, Math.sin(t * 1.1)), -1] }); } },
  // o altíssimo, dobrado, a ouvir a pequena; e a pequena, que lhe explica o tamanho de uma coisa
  { id: 'alto', x: 105, y: 52, h: 36, k: 0.56, larg: 15, f: (t) => despido(Q3, corpoDe(Q3, 105, 52, { le: [-6, -3], ld: [7, 3], be: [0, 0], bd: [0, 0], inc: 19 + 1.4 * Math.sin(t * 0.9), cab: 17 + 4 * Math.max(0, Math.sin(t * 1.6)) }, { ...LADO, pegaE: [105 + 5.2, 52 - 14.6, -1], pegaD: [105 + 6.4, 52 - 15.4, -1] })) },
  { id: 'pequena', x: 116.8, y: 53.5, h: 18.5, k: 0.66, larg: 9, d: -1, f: (t) => { const a = 0.5 + 0.5 * Math.sin(t * 1.7); return despido(Q4, corpoDe(Q4, 116.8, 53.5, { le: [-5, -3], ld: [6, 3], be: [0, 0], bd: [0, 0], inc: -3, cab: -17 + 3 * Math.sin(t * 2.3) }, { ...LADO, ri: 0.5, pegaE: [116.8 + 4.6, 53.5 - 9.6 + 1.2 * a, -1], pegaD: [116.8 + 4.6, 53.5 - 12.4 - 2 * a, -1] })); } },
  // a criança, à frente da mesa, de costas para o dado: tem um pássaro para ver
  { id: 'crianca', x: 91.5, y: 57.2, h: 15.4, k: 0.38, larg: 9, d: -1, por: 6, f: (t) => { const s = Math.max(0, Math.sin(t * 2.6)) * de(Math.sin(t * 0.33), 0, 0.4); return figura(91.5, 57.2 - 1.3 * s, 15.4, { le: [-6 - 12 * s, -3 - 20 * s], ld: [7 + 8 * s, 3 - 14 * s], be: [0, 0], bd: [0, 0], inc: 2, cab: -8 }, { ...A_CRIANCA, cabeca: 1.12, ...LADO, ri: 0.8 * s, vento: 0.2 * Math.sin(t * 2.4), pegaE: [91.5 + 5, 57.2 - 8.4 - 1.4 * s, -1], pegaD: [91.5 + 4.6, 57.2 - 7.4 - 1.8 * s, -1] }); } },
  // o largo, com os braços cheios de pão
  { id: 'largo', x: 67.5, y: 53, h: 27.5, k: 0.78, larg: 13, f: (t) => { const m = [67.5 + 4.6, 53 - 12.4 + 0.15 * Math.sin(t * 1.6)]; const c = corpoDe(Q5, 67.5, 53, { le: [-7, -4], ld: [7, 4], be: [0, 0], bd: [0, 0], inc: -4 + Math.sin(t * 1.5), cab: 5 + 4 * Math.sin(t * 0.6) }, { ...LADO, cotovelo: true, pegaE: [m[0], m[1], -1], pegaD: [m[0] + 1.6, m[1] + 0.6, -1] }); const b = c.bE[2]; return comNosBracos(c, 27.5, [...coisa('pao', b[0] + 0.7, b[1] - 3.8, 24), ...coisa('pao', b[0] - 0.9, b[1] - 1.7, 26), ...coisa('pao', b[0] + 2.2, b[1] - 1.5, 26)]); } },
];
// quem passa ao fundo
const PASSAM: { r: Roupa; h: number; y: number; v: number; f: number }[] = [
  { r: { saia: 0.24, listras: 2, cabelo: 'pano' }, h: 12.6, y: 35.6, v: 2.1, f: 10 },
  { r: { saia: 0.1, listras: 1, cabelo: 'curto' }, h: 13.4, y: 36.2, v: -1.8, f: 44 },
  { r: { saia: 0.23, listras: 1, cabelo: 'solto', jarro: true }, h: 12.8, y: 35.2, v: -2.4, f: 70 },
];
export const secreto = (): Desenho => {
  const luz = (x: number, y: number) => cl(0.5 + 0.12 * Math.sin(x * 0.07) + (y - 34) * 0.008);
  const casa = (x: number, y: number, w: number, h: number, s: number, g: number): Peca['g'] => () => [{ i: casaL({ x: 0, w, h, y: 0, gente: g, s }, 0).filter((q) => !('v' in q && q.v)), esc: [1.62, 0, 0], dx: x, dy: y, ferve: 0 }];
  const pecas: Peca[] = [
    { de: 0, ate: 0.07, area: true, g: () => [{ i: lajes(36, 128, 34, 66, 88, luz), ferve: 0 }] },
    { de: 0.05, ate: 0.12, g: () => [{ i: [{ f: roda(71, 3, 4.2, 26), k: 1, t: 6 }, ...Array.from({ length: 12 }, (_, k): VItem => { const a = (k / 12) * 6.283; const r = k % 2 ? 8.6 : 7.2; return { p: [[71 + Math.sin(a) * 5.7, 3 - Math.cos(a) * 5.7], [71 + Math.sin(a) * r, 3 - Math.cos(a) * r]], e: 0.4, t: 3 }; }), ...([[90, 1, 1], [112, 6, 0.8]] as const).flatMap(([x, y, s]): VItem[] => [[-3.4, 0.3, 2], [0, -0.7, 2.9], [3.7, 0.2, 2.1], [6.4, 0.6, 1.3]].map(([a, b, r]): VItem => ({ f: roda(x + a * s, y + b * s, r * s, 14, r * 0.62 * s), k: 0.5, t: 2, v: true })))], ferve: 0 }] },
    { de: 0.08, ate: 0.14, g: casa(98, 34.6, 15, 10.5, 4, 9) },
    { de: 0.11, ate: 0.17, g: casa(48, 34.4, 14, 10.2, 1, 9) },
    { de: 0.14, ate: 0.2, g: casa(73.5, 34.2, 13.5, 11.4, 7, 9) },
    // as bandeirinhas, de casa a casa
    { de: 0.19, ate: 0.24, g: () => [{ i: [[58, 17, 82, 15.4], [82, 15.4, 112, 16.6]].flatMap(([a, b, c, d]): VItem[] => { const at = (u: number) => [mix(a, c, u), mix(b, d, u) + 5 * 4 * u * (1 - u) * 0.8]; return [{ p: Array.from({ length: 13 }, (_, k) => at(k / 12)), e: 0.26, t: 3 }, ...Array.from({ length: 8 }, (_, k): VItem[] => { const [x, y] = at((k + 0.6) / 8.2); const f = [[x - 1, y], [x + 1, y + 0.1], [x + 0.1, y + 2.5]]; return [{ f, k: 0 }, { f, k: 1, t: [3, 6, 7, 8][k % 4] }]; }).flat()]; }), ferve: 0 }] },
    { de: 0.22, ate: 0.29, g: () => [{ i: [], ferve: 0 }] },
  ];
  return {
    cor: {
      papel: [244, 242, 255], ceu: [[84, 126, 158], [112, 82, 72]], somem: [47, 62],
      tons: { [-1]: [214, 196, 178], 0: [206, 178, 146], 1: [230, 208, 178], 2: [246, 232, 208], 3: [255, 250, 238], 4: [126, 112, 116], 5: [172, 140, 116], 6: [255, 196, 96], 7: [150, 206, 214], 8: [214, 104, 70], 9: [255, 255, 255] },
    },
    pecas,
    quadro: (t, k) => {
      const m: Movel[] = [];
      if (k > 0.3) for (const [n, p] of PASSAM.entries()) {
        const u = (((p.f + p.v * t) % 96) + 96) % 96;
        const x = 36 + u;
        m.push({ id: `f${n}`, n: passo(t, 8, n * 0.3), u: cl((k - 0.3 - 0.05 * n) / 0.03), c: [-6, -18, 6, 1.5], dx: x, dy: p.y, g: () => { const f = [sombra(0, 0, p.h, 0.4), ...figura(0, 0, p.h, passada(t * Math.abs(p.v), p.h, 1), p.r).map((q): VItem => (('p' in q && q.apaga) || (q.t !== undefined && (q.t > 3 || q.t < 0)) ? q : { ...q, t: 0 }))]; return [{ i: p.v < 0 ? espelha(f, 0) : f, ferve: 0 }]; } });
      }
      const G: Movel[] = GENTE.map((q): Movel => ({ id: q.id, n: passo(t, q.por ?? 4, q.x * 0.37), u: cl((k - q.k) / 0.07), c: [q.x - q.larg, q.y - q.h - 6, q.x + q.larg, q.y + 3], g: () => { const i = [sombra(q.x, q.y, q.h, 0.5), ...q.f(t)]; return [{ i: q.d === -1 ? espelha(i, q.x) : i, ferve: 0, treme: 0.06 }]; } }));
      m.push(...G.slice(0, 2), { id: 'mesa', n: 0, u: cl((k - 0.22) / 0.07), c: [MX - 18, MY - 9, MX + 18, MP + 3], g: () => [{ i: mesaS(), ferve: 0 }] }, ...G.slice(2));
      // o pássaro da criança, no chão, a debicar
      const b = Math.max(0, Math.sin(t * 3.1)) * de(Math.sin(t * 0.7), 0.1, 0.3);
      m.push({ id: 'passaro', n: passo(t, 6), u: cl((k - 0.47) / 0.02), c: [-4, -5, 4, 2], dx: 82.6, dy: 57.6, g: () => [{ i: passaroNoChao(b), ferve: 0 }] });
      return m;
    },
  };
};
const passaroNoChao = (b: number): VItem[] => {
  const c = chapa([[-3, -1.9], [-1, -2.5], [0.7, -2.6 + 0.5 * b], [1.5, -1.9 + 0.5 * b], [0.8, -0.9], [-0.8, -0.8]], 2)(0);
  const h = [1.5 + 0.4 * b, -2.8 + 2 * b];
  return [{ f: roda(0, 0, 2, 10, 0.4), k: 0.5, x: true }, { p: [[-0.1, -0.9], [-0.1, 0]], fino: true, t: 3 }, { p: [[0.5, -0.9], [0.6, 0]], fino: true, t: 3 }, { f: c, k: 0 }, { f: c, k: 0.9, t: 2 }, { f: roda(h[0], h[1], 0.85, 10, 0.8), k: 1, t: 2 }, { p: [[h[0] + 0.7, h[1]], [h[0] + 1.7, h[1] + 0.3 + 0.4 * b]], e: 0.3, t: 6 }];
};
