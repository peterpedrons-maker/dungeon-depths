// OS MURAIS DOS CRÉDITOS (docs/cap7/textos.md §5.6) · REPETIR: um risco que cai, salta, cai, salta, e nunca chega ao fim da tela. · O SECRETO: a praça da cidade, de dia, com todos; em cima da
// mesa, um dado parado, para que ninguém olha. O motor: mural.ts; as pessoas: ui/conto/gente.ts.
import { hash } from '../../scene/chalkdraw';
import { A_CRIANCA, DA_MANTA, DA_TRANCA, espelha, passaro } from '../conto/baldes';
import { braseiro, comNosBracos, corpoDe, despido, OS_CINCO, type Quem } from '../conto/escrivaes';
import { chapa, figura } from '../conto/gente';
import { dado, gx, gy, junta } from '../conto/pecasvivas';
import { lajes } from '../conto/tamanho';
import { passada } from '../conto/tamanho4';
import { andando, cl, de, mix, roda, suave, type Pose, type Roupa, type VItem } from '../conto/vivo';
import type { Desenho, Movel, Pag } from './mural';
import { aoLongo, aoPe, casaL, coisa, contagem, guarda, passeio, passo, sombra } from './murais';

const caixa = (P: number[][], k: number, t: number, e = 0.36): VItem[] => [{ f: P, k: 0 }, { f: P, k, t }, { p: [...P, P[0]], e, t: 2 }];

// ══ REPETIR ══ o risco vem de cima, bate, salta, bate. A primeira volta faz as coisas em que ele bate; e depois são sempre as mesmas, pela mesma ordem
const CHAO = 53.4;
const PASSADA = 27; // (de um toque ao outro)
const RITMO = 1.75; // (s)
const PONTA = 20; // (onde a ponta do risco fica: o mundo é que passa)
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
  const sobe = 15 + 5 * hash(((n % VOLTA) + VOLTA) % VOLTA, 5) + 0.35 * Math.abs(a - b);
  return [s * PASSADA, CHAO - mix(a, b, u) - sobe * 4 * u * (1 - u) - 0.5];
};
const VAO_L = 32; // (de um pilar ao outro)
const colunas = (n: number): VItem[] => {
  // um vão da arcada, ao longe: o arco, e por cima dele o friso liso onde os nomes se escrevem
  const Y0 = 27.5;
  const o: VItem[] = [];
  const A = (r: number) => Array.from({ length: 17 }, (_, i) => { const a = Math.PI * (1 - i / 16); return [16 + r * Math.cos(a), Y0 - r * 0.95 * Math.sin(a)]; });
  const P = [[-0.1, 54], [-0.1, -10], [32.1, -10], [32.1, 54], [28, 54], ...A(12).reverse(), [4, 54]];
  o.push({ f: P, k: 0 }, { f: P, k: 0.62, t: 4 }, { p: [[4, 54], ...A(12), [28, 54]], e: 0.42, t: 5 });
  // o friso, em pedras compridas; e a cornija
  for (const [y, s] of [[-3.4, 0], [4.8, 1]]) o.push({ p: [[-0.1, y], [32.1, y]], apaga: true, e: 0.3 }, { p: [[-0.1, y + 0.45], [32.1, y + 0.45]], fino: true, t: 5 }, { p: [[s ? 9 : 22, y], [s ? 9 : 22, y + 8.2]], apaga: true, e: 0.3 });
  o.push({ p: [[-0.1, 13], [32.1, 13]], e: 0.4, t: 5 }, { p: [[-0.1, 14.1], [32.1, 14.1]], apaga: true, e: 0.4 });
  for (let i = 0; i < 17; i++) { const a = Math.PI * (i / 16); o.push({ p: [[16 + 12 * Math.cos(a), Y0 - 11.4 * Math.sin(a)], [16 + 14.6 * Math.cos(a), Y0 - 13.2 * Math.sin(a)]], fino: true, t: 5 }); }
  for (const x of [-0.6, 27.4]) o.push({ p: [[x, Y0], [x + 5.2, Y0]], e: 0.5, t: 5 }, { p: [[x, 50.4], [x + 5.2, 50.4]], e: 0.5, t: 5 });
  for (let y = Y0 + 5; y < 50; y += 5) for (const [a, b] of [[0, 4], [28, 32]]) o.push({ p: [[a, y], [b, y]], fino: true, t: 5 });
  for (let i = 0; i < 30; i++) { const [a, b] = [hash(i, n + 3) * 32, -8 + 20 * hash(i, n + 4)]; o.push({ p: [[a, b], [a + 1.4, b]], fino: true, t: 5 }); }
  return o;
};
// a galeria de trás, vista pelos arcos: mais pequena, e a andar mais devagar
const galeria = (): VItem[] => {
  const A = Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1 - i / 10); return [8 + 5 * Math.cos(a), 34 - 5 * Math.sin(a)]; });
  return [{ f: [[-0.1, 47], [-0.1, 22], [16.1, 22], [16.1, 47], [13, 47], ...A.slice().reverse(), [3, 47]], k: 0.26, t: 4 }, { p: [[3, 47], ...A, [13, 47]], e: 0.26, t: 4 }, { p: [[-0.1, 47], [16.1, 47]], fino: true, t: 4 }];
};
export const repetir = (): Desenho => {
  const quando = (t: number) => t / RITMO - 1.6; // (a quantos toques vai: < 0, ainda cai do alto)
  const cam = (t: number) => Math.max(0, quando(t)) * PASSADA - PONTA;
  return {
    cor: {
      papel: [0, 0, 0], fundo: [[6, 7, 16], [17, 21, 40]],
      tons: { [-1]: [150, 158, 178], 0: [146, 156, 180], 1: [174, 182, 202], 2: [206, 212, 222], 3: [242, 243, 245], 4: [34, 40, 68], 5: [76, 86, 120], 6: [255, 200, 110], 7: [170, 214, 236], 8: [226, 122, 66], 9: [255, 255, 255] },
    },
    cam,
    letras: { f: 0.22, y: [-6.6, 12], larg: 124 },
    quadro: (t, v) => {
      const s = quando(t);
      const D = v.cam;
      const tras: Movel[] = [];
      const m: Movel[] = [];
      for (const n of aoLongo(D, v.meia, 0.12, 16, 0, 16)) tras.push({ id: `g${n}`, n: 0, f: 0.12, c: [0, 21, 16.2, 48], dx: n * 16, g: () => [{ i: galeria(), ferve: 0 }] });
      for (const n of aoLongo(D, v.meia, 0.22, VAO_L, -5, 32)) {
        tras.push({ id: `a${n}`, n: 0, f: 0.22, c: [0, -10, 32.2, 55], dx: n * VAO_L, g: () => [{ i: colunas(n), ferve: 0 }] });
        // nos pilares, alguém conta: em cada um há mais riscos do que no de trás
        const q = 4 + 3 * (n + 4);
        tras.push({ id: `t${n}`, n: 0, f: 0.22, c: [-4, 28, 4.6, 50], dx: n * VAO_L, g: () => [{ i: Array.from({ length: Math.ceil(q / 10) }, (_, k) => contagem(-3.2, 31.6 + k * 2.9, Math.min(10, q - 10 * k), 0.62)).flat().map((i): VItem => ({ ...i, t: 0 })), ferve: 0 }] });
      }
      // o chão
      m.push({ id: 'chao', n: 0, f: 0, c: [-v.meia - 1, CHAO - 0.4, v.meia + 1, 60], g: () => [{ i: [{ f: [[-90, CHAO], [90, CHAO], [90, 62], [-90, 62]], k: 0 }, { p: Array.from({ length: 60 }, (_, i) => [-88 + i * 3, CHAO + 0.4 + 0.25 * Math.sin(i * 2.1)]), e: 0.4, t: 1 }], ferve: 0 }] });
      for (const n of aoLongo(D, v.meia, 1, 24, 0, 28)) m.push({ id: `c${n}`, n: 0, c: [0, CHAO, 28, 60], dx: n * 24, g: () => [{ i: Array.from({ length: 8 }, (_, i): VItem => { const [a, b] = [24 * hash(i, n + 60), CHAO + 1.4 + 4 * hash(i, n + 61)]; return { p: [[a, b], [a + 1 + 2.4 * hash(i, 4), b]], fino: true, t: i % 3 ? 5 : 1 }; }), ferve: 0 }] });
      // as coisas
      for (let n = Math.max(0, Math.floor((D - v.meia - 16) / PASSADA)); n <= s + 1.6 + v.meia / PASSADA; n++) {
        const d = s - n; // (o toque)
        const u = n < VOLTA ? cl((d + 0.42) / 0.5) : 1;
        const q = n % VOLTA;
        m.push({ id: `n${n}`, n: q, u, c: [-16, -20, 10.5, 1], dx: n * PASSADA, dy: CHAO, g: () => [{ i: coisaN(q), ferve: 0 }] });
        if (d >= 0 && d < 0.55) m.push({ id: `p${n}`, n: passo(t), c: [-11, -9, 11, 5], dx: n * PASSADA, dy: CHAO - alto(n), g: () => [{ i: Array.from({ length: 16 }, (_, j): VItem => { const w = d / 0.55; const l = hash(j, n % VOLTA) - 0.5; const r = 1 - (1 - w) ** 2; return j < 7 ? { f: roda(l * 15 * r, -0.4 - 1.6 * r * hash(j, 6), 0.7 + 1.5 * w, 9, 0.5 + 0.9 * w), k: 0.75 * (1 - w), t: 2, v: true } : { dot: [l * 17 * r, -13 * r * hash(j, 7) * (1 - 0.7 * w), 0.3 * (1.2 - w)], t: q === 1 ? (j % 2 ? 6 : 8) : 3 }; }), ferve: 0 }] });
      }
      // o RISCO: a ponta clara, e atrás o giz, que se gasta
      const PX = Math.max(-1, s) * PASSADA;
      m.push({
        id: 'risco', n: passo(t), c: [-74, 10, 4, 55], dx: PX,
        g: () => {
          const i: VItem[] = [];
          const passoS = 0.035;
          const N = 74;
          for (let j = N; j > 0; j--) {
            const [a, b] = [s - j * passoS, s - (j - 1) * passoS];
            if (b <= -1) continue;
            const w = j / N;
            const P = [doRisco(Math.max(-1, a)), doRisco(b)].map(([x, y]) => [x - PX, y]);
            if (hash(Math.round(a / passoS), 5) < (w - 0.35) * 1.5) continue; // (o rasto desfaz-se em bocados)
            i.push({ p: P, e: mix(1, 0.36, w), t: w < 0.12 ? 3 : w < 0.55 ? 2 : 1 });
          }
          const [x, y] = doRisco(Math.max(-1, s));
          i.push({ f: roda(x - PX, y, 1, 12, 1), k: 1, t: 9 });
          return [{ i, ferve: 0, treme: 0.05 }];
        },
      });
      return { tras, frente: m };
    },
  };
};

// ══ O SECRETO ══ de dia, na praça, com as casas enfeitadas. A vista vai pela rua com quem vai para a mesa. Lá ninguém espera nada: come-se, ri-se, leva-se pão. O dado está na mesa como podia estar
// uma colher. (A mesa e a gente estão desenhadas à volta de MX; no quadro, MX é o x = 0)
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
// `vem`: chega a andar, de `lado` (1 = da direita), a `v` por segundo, e entra na tela em `t0` (< 0: contado de quando a vista chega à mesa); `anda` = ele a andar, com `s` já andados
interface Gente { id: string; x: number; y: number; h: number; larg: number; d?: 1 | -1; por?: number; f: (t: number) => VItem[]; vem?: { lado: 1 | -1; t0: number; v: number; anda: (t: number, s: number) => VItem[] } }
const comPao = (t: number, p: Pose): VItem[] => { const m = [67.5 + 4.6, 53 - 12.4 + 0.15 * Math.sin(t * 1.6)]; const c = corpoDe(Q5, 67.5, 53, p, { ...LADO, cotovelo: true, pegaE: [m[0], m[1], -1], pegaD: [m[0] + 1.6, m[1] + 0.6, -1] }); const b = c.bE[2]; return comNosBracos(c, 27.5, [...coisa('pao', b[0] + 0.7, b[1] - 3.8, 24), ...coisa('pao', b[0] - 0.9, b[1] - 1.7, 26), ...coisa('pao', b[0] + 2.2, b[1] - 1.5, 26)]); };
const GENTE: Gente[] = [
  // atrás da mesa: a da trança e o da manta, um para o outro
  { id: 'tranca', x: 79, y: 41.5, h: 26, larg: 11, f: (t) => { const r = Math.max(0, Math.sin(t * 0.5)) ** 3; return figura(79, 41.5, 26, { le: [-5, -3], ld: [6, 3], be: [0, 0], bd: [0, 0], inc: 3 + 1.4 * Math.sin(t * 1.1), cab: 2 - 6 * r + 2 * Math.sin(t * 0.8) }, { ...DA_TRANCA, ...LADO, ri: r, vento: 0.12 * Math.sin(t * 1.9), pegaE: [79 + 7.4, 41.5 - 13.6 + 0.9 * Math.sin(t * 2.1), -1], pegaD: [79 + 6.6, 41.5 - 12 - 0.7 * Math.sin(t * 2.1 + 1), -1] }); } },
  { id: 'manta', x: 99, y: 41.5, h: 27, larg: 12, d: -1, f: (t) => { const r = Math.max(0, Math.sin(t * 0.5 - 0.7)) ** 3; return figura(99, 41.5, 27, { le: [-5, -3], ld: [6, 3], be: [0, 0], bd: [0, 0], inc: 2 - 5 * r + Math.sin(t * 1.3), cab: 3 - 9 * r }, { ...DA_MANTA, ...LADO, ri: r, vento: 0.1 * Math.sin(t * 1.7), pegaE: [99 + 5.4, 41.5 - 12.6 - 0.5 * r, -1], pegaD: [99 + 7, 41.5 - 13.2 - 2.2 * Math.max(0, Math.sin(t * 1.1)), -1] }); } },
  // o altíssimo, dobrado, a ouvir a pequena; e a pequena, que lhe explica o tamanho de uma coisa
  { id: 'alto', x: 105, y: 52, h: 36, larg: 15, f: (t) => despido(Q3, corpoDe(Q3, 105, 52, { le: [-6, -3], ld: [7, 3], be: [0, 0], bd: [0, 0], inc: 19 + 1.4 * Math.sin(t * 0.9), cab: 17 + 4 * Math.max(0, Math.sin(t * 1.6)) }, { ...LADO, pegaE: [105 + 5.2, 52 - 14.6, -1], pegaD: [105 + 6.4, 52 - 15.4, -1] })),
    vem: { lado: 1, t0: 4.2, v: 10.4, anda: (t, s) => despido(Q3, corpoDe(Q3, 105, 52, { ...passada(s, 36, 1), cab: 6 + 3 * Math.sin(t * 0.8) }, LADO)) } },
  { id: 'pequena', x: 116.8, y: 53.5, h: 18.5, larg: 9, d: -1, f: (t) => { const a = 0.5 + 0.5 * Math.sin(t * 1.7); return despido(Q4, corpoDe(Q4, 116.8, 53.5, { le: [-5, -3], ld: [6, 3], be: [0, 0], bd: [0, 0], inc: -3, cab: -17 + 3 * Math.sin(t * 2.3) }, { ...LADO, ri: 0.5, pegaE: [116.8 + 4.6, 53.5 - 9.6 + 1.2 * a, -1], pegaD: [116.8 + 4.6, 53.5 - 12.4 - 2 * a, -1] })); },
    vem: { lado: 1, t0: 4.2, v: 10.4, anda: (t, s) => despido(Q4, corpoDe(Q4, 116.8, 53.5, { ...passada(s, 18.5, 1), cab: -12 + 4 * Math.sin(t * 1.1) }, LADO)) } },
  // a criança, à frente da mesa, de costas para o dado: tem um pássaro para ver
  { id: 'crianca', x: 91.5, y: 57.2, h: 15.4, larg: 9, d: -1, por: 6, f: (t) => { const s = Math.max(0, Math.sin(t * 2.6)) * de(Math.sin(t * 0.33), 0, 0.4); return figura(91.5, 57.2 - 1.3 * s, 15.4, { le: [-6 - 12 * s, -3 - 20 * s], ld: [7 + 8 * s, 3 - 14 * s], be: [0, 0], bd: [0, 0], inc: 2, cab: -8 }, { ...A_CRIANCA, cabeca: 1.12, ...LADO, ri: 0.8 * s, vento: 0.2 * Math.sin(t * 2.4), pegaE: [91.5 + 5, 57.2 - 8.4 - 1.4 * s, -1], pegaD: [91.5 + 4.6, 57.2 - 7.4 - 1.8 * s, -1] }); },
    vem: { lado: 1, t0: 1, v: 12.5, anda: (t, s) => figura(91.5, 57.2 - 0.5 * Math.abs(Math.sin(s * 0.28)), 15.4, { ...andando(s * 0.28, 1, 0.55), cab: -10 }, { ...A_CRIANCA, cabeca: 1.12, ...LADO, ri: 0.6, vento: -0.5 + 0.2 * Math.sin(t * 9) }) } },
  // o largo, com os braços cheios de pão
  { id: 'largo', x: 67.5, y: 53, h: 27.5, larg: 13, f: (t) => comPao(t, { le: [-7, -4], ld: [7, 4], be: [0, 0], bd: [0, 0], inc: -4 + Math.sin(t * 1.5), cab: 5 + 4 * Math.sin(t * 0.6) }),
    vem: { lado: -1, t0: -4.5, v: 9.5, anda: (t, s) => comPao(t, { ...passada(s, 27.5, 1), inc: -3 }) } },
];
// quem passa ao fundo, ao pé das casas
const PASSAM: { r: Roupa; h: number; y: number; v: number; x: number }[] = [
  { r: { saia: 0.24, listras: 2, cabelo: 'pano' }, h: 9.4, y: 38.6, v: 2.1, x: 62 },
  { r: { saia: 0.1, listras: 1, cabelo: 'curto' }, h: 9.8, y: 39.2, v: -1.8, x: 150 },
  { r: { saia: 0.23, listras: 1, cabelo: 'solto', jarro: true }, h: 9.4, y: 38.4, v: -2.4, x: 106 },
  { r: { saia: 0.12, listras: 1, cabelo: 'coque' }, h: 9.2, y: 38.8, v: 1.7, x: -66 },
];
const BASE = 37.4; // (o pé das casas)
const E_C = 1.06;
const RUA = [[-80, 15, 10, 3], [-58, 16, 10.6, 0], [-36, 14, 9.6, 9], [-14, 15, 10.8, 9], [9, 14, 9.8, 9], [31, 15, 10.4, 3], [56, 15, 9.8, 1], [90, 16, 10.8, 0], [112, 14, 9.6, 2], [134, 15, 10.6, 4], [156, 14, 10, 1]] as const;
const LAJES: () => VItem[] = guarda(() => lajes(-90, 190, BASE - 1, 66, 48, (x, y) => cl(0.44 + 0.1 * Math.sin(x * 0.07) + (y - 34) * 0.004)));
// as bandeirinhas, de um mastro ao outro
const bandeiras = (t: number, n: number): VItem[] => {
  const at = (u: number) => [26 * u, 18.4 + (4.6 + 0.4 * Math.sin(t * 1.3 + n)) * 4 * u * (1 - u) * 0.9];
  const b = 0.35 * Math.sin(t * 2.2 + n);
  return [{ p: [[0, 17.6], [0, BASE + 0.8]], e: 0.4, t: 1 }, { dot: [0, 17.4, 0.6], t: 6 }, { p: Array.from({ length: 13 }, (_, k) => at(k / 12)), e: 0.26, t: 3 }, ...Array.from({ length: 9 }, (_, k): VItem[] => { const [x, y] = at((k + 0.65) / 9.3); const f = [[x - 1, y], [x + 1, y + 0.1], [x + 0.1 + b, y + 2.6]]; return [{ f, k: 0 }, { f, k: 1, t: [3, 6, 7, 8][(k + n + 40) % 4] }]; }).flat()];
};
export const secreto = (pags: Pag[]): Desenho => {
  const mesa = pags[pags.length - 1].ini + 0.4; // (quando a vista chega à mesa)
  const cam = passeio(pags, 104, 0, mesa);
  return {
    cor: {
      papel: [244, 242, 255], fundo: [[92, 92, 112], [116, 90, 82]], fundoQ: [[140, 108, 92], [154, 110, 74]], ceu: [[48, 98, 148], [146, 176, 186]], ceuQ: [[84, 124, 158], [240, 196, 142]],
      tons: { [-1]: [214, 196, 178], 0: [206, 178, 146], 1: [230, 208, 178], 2: [246, 232, 208], 3: [255, 251, 240], 4: [122, 106, 112], 5: [172, 140, 116], 6: [255, 200, 98], 7: [150, 206, 214], 8: [214, 104, 70], 9: [255, 255, 255] },
      quente: { [-1]: [226, 200, 164], 0: [222, 184, 134], 1: [242, 212, 164], 2: [255, 236, 196], 3: [255, 250, 230], 4: [176, 130, 100], 5: [200, 152, 110], 6: [255, 206, 104], 7: [176, 212, 200], 8: [226, 106, 62], 9: [255, 255, 255] },
    },
    fogo: { x: -30, y: () => 21, r: 44, f: 0.04, forca: () => 1 },
    cam,
    letras: { f: 0.08, y: [-6.6, 13.4], larg: 124 },
    quadro: (t, v) => {
      const D = v.cam;
      const M = v.meia;
      const m: Movel[] = [];
      m.push({ id: 'sol', n: passo(t, 3), f: 0.04, c: [-11, -11, 11, 11], dx: -30, dy: 24.5, g: () => [{ i: [{ f: roda(0, 0, 4.8, 28), k: 1, t: 6 }, ...Array.from({ length: 14 }, (_, k): VItem => { const a = (k / 14) * 6.283; const r = (k % 2 ? 9.6 : 8.2) + 0.4 * Math.sin(t * 2 + k * 2); return { p: [[Math.sin(a) * 6.4, -Math.cos(a) * 6.4], [Math.sin(a) * r, -Math.cos(a) * r]], e: 0.4, t: 3 }; })], ferve: 0 }] });
      // os telhados de trás, e a rua entre eles
      m.push({ id: 'muro', n: 0, f: 0, c: [-M - 1, 28, M + 1, BASE + 1], g: () => [{ i: caixa([[-M - 4, 29.5], [M + 4, 29.5], [M + 4, BASE + 2], [-M - 4, BASE + 2]], 0.6, 4, 0.26), t: 5, ferve: 0 }] });
      for (const n of aoLongo(D, M, 0.55, 25, -2, 26)) m.push({ id: `t${n}`, n: 0, f: 0.55, c: [-2, 17, 26, BASE + 1], dx: n * 25 + 5 * hash(n, 3), dy: 2.4 * hash(n, 4), g: () => [{ i: [...caixa([[1, 40], [1, 29], [19, 29], [19, 40]], 0.5, 4, 0.3), ...caixa([[-0.6, 29.2], [4, 22], [16, 22], [20.6, 29.2]], 0.72, 4, 0.3), { p: [[2.4, 25.4], [17.6, 25.4]], fino: true, t: 5 }].map((q): VItem => ('p' in q ? { ...q, t: 5 } : q)), ferve: 0 }] });
      for (let n = -2; n < 4; n++) m.push({ id: `l${n}`, n: 0, c: [n * 56, BASE - 1, n * 56 + 56, 59], g: () => [{ i: LAJES(), ferve: 0 }] });
      for (const [n, [x, w, h, g]] of RUA.entries()) m.push({ id: `c${n}`, n: g < 5 ? passo(t, 4, n * 0.4) : 0, c: [-3, -22, g === 1 ? 33 : 21, 2], dx: x, dy: BASE, g: () => [{ i: casaL({ x: 0, w, h, y: 0, gente: g, s: n * 5 + g }, t).filter((q) => !('f' in q && q.v && q.f[0][1] < -20.5)), esc: [E_C, 0, 0], ferve: 0, treme: 0.08 }] });
      for (const [n, p] of PASSAM.entries()) m.push({ id: `f${n}`, n: passo(t, 6, n * 0.3), c: [-5, -14, 5, 1.5], dx: p.x + p.v * t, dy: p.y, g: () => { const f = [sombra(0, 0, p.h, 0.4), ...figura(0, 0, p.h, passada(t * Math.abs(p.v), p.h, 1), p.r).map((q): VItem => (('p' in q && q.apaga) || (q.t !== undefined && (q.t > 3 || q.t < 0)) ? q : { ...q, t: 0 }))]; return [{ i: p.v < 0 ? espelha(f, 0) : f, ferve: 0 }]; } });
      for (const n of aoLongo(D, M, 1, 26, -1, 27)) m.push({ id: `b${n}`, n: passo(t, 4, n * 0.3), c: [-1, 16.5, 27, BASE + 1], dx: n * 26 - 13, g: () => [{ i: bandeiras(t, n), ferve: 0 }] });
      // a gente da mesa: dois já lá estão, os outros vêm a andar
      let menina = { x: 0, falta: 1e3 };
      const G = GENTE.map((q): Movel | null => {
        const c: Movel['c'] = [q.x - q.larg, q.y - q.h - 6, q.x + q.larg, q.y + 3];
        const lado = (i: VItem[], d: number) => [{ i: [sombra(q.x, q.y, q.h, 0.5), ...(d < 0 ? espelha(i, q.x) : i)], ferve: 0, treme: 0.06 }];
        const por = passo(t, q.por ?? 4, q.x * 0.37);
        let dx = -MX;
        if (q.vem) {
          const { lado: l, v: vel, anda } = q.vem;
          const t0 = q.vem.t0 > 0 ? q.vem.t0 : mesa + q.vem.t0;
          if (t < t0) return null;
          const dist = Math.abs(cam(t0) + l * (M + q.larg) + (q.id === 'pequena' ? 20 : 0) - (q.x - MX));
          const falta = Math.max(0, dist - (t - t0) * vel);
          dx += l * falta;
          if (q.id === 'crianca') menina = { x: q.x + dx, falta };
          if (falta > 0) return { id: q.id, n: 1e6 + passo(t), c, dx, g: () => lado(anda(t, 400 - falta), -l) };
        }
        return { id: q.id, n: por, c, dx, g: () => lado(q.f(t), q.d ?? 1) };
      });
      const poe = (q: (Movel | null)[]) => q.forEach((x) => x && m.push(x));
      poe(G.slice(0, 2));
      m.push({ id: 'mesa', n: 0, c: [MX - 18, MY - 9, MX + 18, MP + 3], dx: -MX, g: () => [{ i: mesaS(), ferve: 0 }] });
      poe(G.slice(2));
      // o pássaro: foge à frente dela, e pousa
      const b = Math.max(0, Math.sin(t * 3.1)) * de(Math.sin(t * 0.7), 0.1, 0.3);
      if (menina.falta <= 0) m.push({ id: 'passaro', n: passo(t, 6), c: [-4, -5, 4, 2], dx: -5.4, dy: 57.6, g: () => [{ i: passaroNoChao(b), ferve: 0 }] });
      else if (menina.falta < 900) { const p = suave(1 - menina.falta / 22); m.push({ id: 'voa', n: passo(t), c: [-8, -8, 8, 8], dx: mix(menina.x - 13 + 2 * Math.sin(t * 1.3), -5.4, p), dy: mix(43 + 2.4 * Math.sin(t * 2.1), 56.4, p), g: () => [{ i: passaro(0, 0, 4.6, -1, 1, Math.sin(t * 15), t), ferve: 0 }] }); }
      // à nossa frente
      for (const [k, [x, q]] of ([[212, 2], [146, 2]] as const).entries()) m.push({ id: `o${k}`, n: 0, f: 1.5, c: [-10, 46, 19, 60], dx: x, g: () => [{ i: aoPe(q), ferve: 0 }] });
      return { tras: [], frente: m };
    },
  };
};
const passaroNoChao = (b: number): VItem[] => {
  const c = chapa([[-3, -1.9], [-1, -2.5], [0.7, -2.6 + 0.5 * b], [1.5, -1.9 + 0.5 * b], [0.8, -0.9], [-0.8, -0.8]], 2)(0);
  const h = [1.5 + 0.4 * b, -2.8 + 2 * b];
  return [{ f: roda(0, 0, 2, 10, 0.4), k: 0.5, x: true }, { p: [[-0.1, -0.9], [-0.1, 0]], fino: true, t: 3 }, { p: [[0.5, -0.9], [0.6, 0]], fino: true, t: 3 }, { f: c, k: 0 }, { f: c, k: 0.9, t: 2 }, { f: roda(h[0], h[1], 0.85, 10, 0.8), k: 1, t: 2 }, { p: [[h[0] + 0.7, h[1]], [h[0] + 1.7, h[1] + 0.3 + 0.4 * b]], e: 0.3, t: 6 }];
};
