// A 5ª HISTÓRIA DO CONTADOR, «TAMANHO ÚNICO» · 14: A SOMBRA QUE CHEGA AO OMBRO (7,5 s). As costas do quinto, largas, de capuz; a mão que escreve, a mão que conta. A luz vem de trás de
// nós, e na parede, ao lado dele, entra a sombra de alguém: cabeça e ombros, nada mais. Quem chega nunca se vê. A sombra não tem capuz nem nada que diga quem é.
import { hash } from '../../scene/chalkdraw';
import { chapa, tubo, type Forma } from './gente';
import { poDeGiz } from './perguntar';
import { abasDoManto, bloco, cabecao, capuz, cotovelo, giz, gola, manga, simula, TIRAS, type Gola } from './manto';
import { PAREDE5 } from '../../story/c6contador';
import { aoLongo, desviaJuntas, LETRAS, naParede, pagina, pedaco, ponta5, umaFrase } from './parede5';
import { cam, MANGA, pano4, pedra, type Cam } from './tamanho';
import { pano9 } from './tamanho2';
import { camada, cl, de, mix, roda, suave, type P2, type VCena, type VItem } from './vivo';

export const T14 = { entra: 0.7, para: 3.7, braco: 4.4, chega: 6.1, cala: 6.3, preto: 7.0 };
const X = 63; // (o meio das costas)
const H5 = 100; // (a altura dele, se se visse inteiro)
const RC = 7.3; // (o capuz)
export const CABECA14 = 2.15 * 0.073 * H5 * 0.95; // (a cabeça, por baixo dele)
const vivo14 = (t: number) => 1 - de(t, T14.cala - 0.05, T14.cala + 0.2); // (depois, nem a respiração)
// O QUE ELE ESCREVEU, na letra larga: em cima, «voce abrir porta», «voce colocar livro dentro»; embaixo, «voce ver todos ir», e «voce esperar agora», que escreve à nossa frente. Nenhum
// glifo passa por trás do capuz; o último risco de `agora` cai quando o giz se cala
const LINHA14 = [0.4, 8.7];
const VELHO14 = pedaco([pagina(4, -14, [103], [LINHA14[0]], 66, { ult: 1 }), pagina(4, -14, [52.5], [LINHA14[1]], 66, { ult: 2 })]);
const NOVA = aoLongo(umaFrase(PAREDE5[4][3], 72.4, LINHA14[1], 66, LETRAS[4]), -1.1, T14.cala);
const quando = (t: number) => Math.min(t, T14.cala);
// o corpo respira e acompanha o braço, com peso
const meneio = (t: number) => { const u = quando(t); return { dx: 0.5 * Math.sin(u * 1.5) * vivo14(t) + 0.05 * (ponta5(NOVA, u)[0] - 86), dy: 0.45 * Math.sin(u * 2.1) * vivo14(t) }; };
const gola14 = (t: number): Gola => { const m = meneio(t); return { x: X + m.dx, y: 30.5 + m.dy, rx: 21, rz: 9, yaw: 180, inc: 1.2 * Math.sin(quando(t) * 1.5) * vivo14(t), falta: 0.9 }; };
const pano14 = simula({ pecas: [{ n: TIRAS, L: Array(TIRAS).fill(52), barra: 2, roda: 1.16 }], T: 7.6, antes: 1, ancora: (t) => [gola(gola14(Math.max(0, t))).p], chao: () => 200, sopra: (t, x) => 50 * Math.sin(t * 1.9 + x * 0.12) * vivo14(t) });
// O PANO FEITO ANTES DA HORA: a conta do manto (4, 9 e 14) não pode cair toda no primeiro quadro de um plano. O filme chama isto a cada quadro dos planos anteriores, com os
// milésimos que lhe sobram (4 bastam); devolve `true` quando já não há nada a fazer. Se ninguém o chamar, o pano faz-se à mesma, só até ao instante pedido.
export const adiantaPanos = (ms = 4): boolean => {
  const fim = performance.now() + ms;
  for (const p of [pano4, pano9, pano14]) if (!p.adianta(Math.max(0, fim - performance.now()))) return false;
  return true;
};

// A MÃO, de costas para nós: a palma e os dedos, na mesma massa do braço. `ds` = quanto cada um está aberto (o indicador, o médio, o anelar, o mindinho, o polegar)
const mao = (p: P2, ang: number, s: number, lado: number, ds: number[]): { fs: Forma[]; dep: VItem[] } => {
  const a = (ang * Math.PI) / 180;
  const u: P2 = [Math.sin(a), -Math.cos(a)];
  const n: P2 = [-u[1] * lado, u[0] * lado];
  const at = (c: number, d: number): number[] => [p[0] + (u[0] * c + n[0] * d) * s, p[1] + (u[1] * c + n[1] * d) * s];
  const fs: Forma[] = [tubo([[...at(-1.4, 0), 1.35 * s], [...at(0, 0.02), 1.55 * s], [...at(1.5, 0.05), 1.9 * s], [...at(2.8, 0.02), 1.8 * s]])];
  const dep: VItem[] = [];
  const L = [3.7, 4.1, 3.75, 3];
  for (let k = 0; k < 4; k++) {
    const d = 1.5 - k;
    const v = ds[k];
    const l = mix(0.7, L[k], v);
    const ab = (1.5 - k) * 0.5 * v;
    fs.push(tubo([[...at(3.1, d), 0.5 * s], [...at(3.1 + l * 0.55, d + ab * 0.6), 0.44 * s], [...at(3.1 + l, d + ab), 0.34 * s]]));
    if (k) { const w = Math.min(v, ds[k - 1]); dep.push({ p: [at(2.5, d + 0.5), at(3.4, d + 0.5), at(3.7 + 2.1 * w, d + 0.5 + (1.5 - k + 0.5) * 0.5 * w * 0.6)], apaga: true, e: 0.3 }); }
    dep.push({ p: [at(3.05, d - 0.25), at(3.12, d + 0.25)], apaga: true, fino: true }); // (o nó)
  }
  const v = ds[4];
  // (o polegar: dobrado por cima da palma, do lado de lá, vê-se só a raiz dele)
  fs.push(tubo([[...at(0.3, 1.1), 0.78 * s], [...at(mix(1.9, 1.6, v), mix(1.75, 2.6, v)), 0.6 * s], [...at(mix(2.9, 3, v), mix(1.6, 3.7, v)), 0.46 * s]]));
  return { fs, dep };
};
// ── a sombra ── uma pessoa, e mais nada. `f` = quanto se incha a beira (a luz é redonda: a beira é mole)
const SOMBRA = (t: number): { cab: P2; r: number; om: P2; m: P2; c: P2; b: number } => {
  const e = de(t, T14.entra, T14.para);
  const s = mix(0.62, 1, Math.pow(e, 1.3));
  // (vem aos passos: cada um leva-a um pouco)
  const pas = Math.sin(Math.PI * cl((t - T14.entra) / (T14.para - T14.entra)));
  const x = mix(-24, 14.5, e) + 0.6 * Math.sin((t - T14.entra) * 6.6) * pas;
  const y = mix(27, 12.5, e) + 0.9 * Math.abs(Math.sin((t - T14.entra) * 3.3)) * pas + 0.25 * Math.sin(t * 1.7) * vivo14(t);
  const b = de(t, T14.braco, T14.chega);
  const om: P2 = [x + 13.2 * s, y + 18.5 * s];
  // (a mão sobe por diante do corpo dele, devagar, hesita, e chega-se)
  const h = de(t, T14.braco, 5.25) * 0.72 + de(t, 5.45, T14.chega) * 0.28;
  const m: P2 = [mix(x + 15, 36.4, h), mix(y + 48, 28.4, h) - 2 * Math.sin(Math.PI * h)];
  const c: P2 = [mix(x + 18, 29.5, h), mix(y + 33, 41, h)];
  return { cab: [x, y], r: 7.6 * s, om, m, c, b };
};
const formasDaSombra = (t: number): Forma[] => {
  const q = SOMBRA(t);
  const [x, y] = q.cab;
  const s = q.r / 7.6;
  const at = (a: number, b: number) => [x + a * s, y + b * s];
  const cab: Forma = (d) => { const o = roda(x, y, 5.9 * s + d, 26, 7.7 * s + d); return o.map(([a, b]) => [a - (b > y ? (a - x) * 0.13 * ((b - y) / q.r) : 0), b]); };
  const tronco = chapa([at(-3, 5), at(-3.4, 9.5), at(-9, 12.6), at(-14.6, 15), at(-17.4, 21), at(-18.4, 34), at(-19.5, 70), at(19, 70), at(18, 34), at(17, 21), at(14.4, 15), at(9, 12.6), at(3.4, 9.5), at(3, 5)], 2);
  const r: Forma[] = [cab, tronco];
  if (q.b > 0) {
    const a = Math.atan2(q.m[0] - q.c[0], -(q.m[1] - q.c[1]));
    const u: P2 = [Math.sin(a), -Math.cos(a)];
    // (a mão aberta, um pouco caída, como quem vai pousá-la)
    const g = a + mix(0, 0.75, q.b);
    const v: P2 = [Math.sin(g), -Math.cos(g)];
    const n: P2 = [-v[1], v[0]];
    const M = (c: number, d: number, e: number) => [q.m[0] + v[0] * c + n[0] * d, q.m[1] + v[1] * c + n[1] * d, e];
    r.push(tubo([[q.om[0] - 0.9, q.om[1] + 0.6, 3.5], [...q.c, 3.2], [q.m[0] - u[0] * 1.5, q.m[1] - u[1] * 1.5, 1.8]]), tubo([[...q.m, 1.75], M(1.6, 0, 1.95), M(2.8, 0, 1.75)]));
    [[-1.35, 2.6, -0.5], [-0.45, 3.3, -0.12], [0.45, 3.2, 0.3], [1.3, 2.5, 0.75]].forEach(([d, l, k]) => r.push(tubo([M(2.6, d, 0.56), M(2.8 + l * 0.6, d + k * 0.5, 0.52), M(2.8 + l, d + k, 0.4)])));
    r.push(tubo([M(0.3, -1.2, 0.7), M(1.6, -2.5, 0.56), M(2.7, -3.1, 0.42)]));
  }
  return r;
};
const luz14 = (x: number, y: number) => cl(1.06 - 0.8 * Math.hypot((x - 42) / 74, (y - 24) / 52));
const fundo14 = (): VItem[] => [
  ...pedra(-8, 130, -20, 64, 17, 41, luz14, desviaJuntas(pedaco([VELHO14, NOVA]))),
];
const cam14 = (t: number): Cam => { const u = cl(t / 7.5); return { z: mix(1, 1.13, mix(u, suave(u), 0.5)), x: mix(60, 58, u), y: mix(25, 24, u) }; };

export const aSombra = (t: number, passo: number): VCena => {
  const C = cam14(t);
  const u = quando(t);
  const G = gola14(t);
  const T = pano14(Math.min(t, T14.cala + 0.6))[0];
  const { z } = gola(G);
  const m = meneio(t);
  const pt = ponta5(NOVA, u);
  // ── a mão que escreve ──
  const w: P2 = [pt[0] - 2.6, pt[1] + 7.4];
  // (os ombros, os cotovelos: o braço tem sempre o mesmo comprimento, e dobra)
  const L = MANGA * 89 + 10.5; // (a mesma manga, a esta escala)
  const oD: P2 = [G.x + 17.5, G.y + 3.4];
  const cD = cotovelo(oD, w, 16.5, 15.5, -1);
  const hD = mao(w, -6 + 3 * Math.sin(u * 11), 1.18, -1, [0.42, 0.24, 0.12, 0.08, 0.1]);
  const brD = manga([[G.x + 7, G.y + 1.4], oD, cD, [w[0], w[1] + 1.2]], L, 5, [{ fs: hD.fs, k: 0.86, dep: hD.dep }], { peso: 2.4, bal: 0.5 * Math.sin(u * 4), pulso: 1.8 });
  // ── a mão que conta ── um, dois, três, quatro: cada dedo salta, e a mão dá um toque no ar
  const TD = [0.35, 1.35, 2.35, 3.35];
  const ds = TD.map((a) => { const v = cl((u - a) / 0.2); return v <= 0 ? 0 : 1 + 0.12 * Math.sin(v * Math.PI) - (1 - v) ** 2; });
  const toque = TD.reduce((a, b) => a + Math.max(0, Math.sin(Math.PI * cl((u - b + 0.06) / 0.36))), 0);
  const wE: P2 = [20.6 + m.dx, 40.8 + m.dy - 1.1 * toque];
  const oE: P2 = [G.x - 17.5, G.y + 3.4];
  const cE = cotovelo(oE, wE, 16.5, 14.5, 1);
  const hE = mao(wE, -30 + 3 * toque, 1.04, 1, [...ds, 0]);
  const brE = manga([[G.x - 7, G.y + 1.4], oE, cE, [wE[0] + 0.6, wE[1] + 1]], L, 5, [{ fs: hE.fs, k: 0.86, dep: hE.dep }], { peso: 2.4, bal: 0.4 * Math.sin(u * 3), pulso: 1.7 });
  const ab = abasDoManto(T, z);
  const cz = capuz(G.x + 0.4, 13.2 + m.dy * 1.2, RC, { yaw: 180, ang: 3 + 1.6 * Math.sin(u * 0.9) * vivo14(t), largo: 1.1 });
  const corpo = bloco([...brE, ...brD, ...ab.frente, cabecao({ ...G, rx: 18.5 }, RC), ...cz], H5, 0.0075);
  // (a costura do meio das costas, e a do capuz)
  const mei = T[(TIRAS - 1) / 2];
  const cost: VItem[] = Array.from({ length: 9 }, (_, k): VItem => { const a = mei[Math.min(10, k)]; const b = mei[Math.min(10, k + 1)]; return { p: [[a[0] - 0.7, mix(a[1], b[1], 0.4)], [a[0] + 0.7, mix(a[1], b[1], 0.55)]], fino: true, t: 0 }; }).slice(1);
  // ── as sombras ── a dele (para a direita, porque a luz vem de trás de nós), e a outra
  const dele: VItem[] = [];
  for (const [d, k] of [[1.7, 0.18], [1, 0.22], [0.2, 0.36]]) dele.push({ f: chapa([[G.x - 6, 0], [G.x + 11, -5], [G.x + 21, 5], [G.x + 22, 17], [G.x + 35, 24], [G.x + 41, 38], [G.x + 43, 70], [G.x - 6, 70]], 2)(d), k, x: true });
  const F = t > T14.entra - 0.1 ? formasDaSombra(t) : [];
  const som: VItem[] = [[1.5, 0.16], [1.15, 0.2], [0.8, 0.24], [0.45, 0.32], [0, 0.92]].flatMap(([d, k]) => F.map((f): VItem => ({ f: f(d), k, x: true })));
  const po = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((n) => { const t0 = 0.2 + n * 0.8; const q = ponta5(NOVA, t0); return t > t0 ? poDeGiz(q[0], q[1], t - t0, { n: 6, w: 0.8, ate: () => 90, sd: n * 7 + 11, g: 22 }) : []; });
  // (o pó que anda na luz, e que passa pela frente da sombra)
  const ar: VItem[] = Array.from({ length: 26 }, (_, k): VItem => { const s = 1.2 + 2 * hash(k, 5); const a = (hash(k, 3) * 130 + t * s) % 130 - 5; const b = (hash(k, 4) * 70 + t * 0.9 * hash(k, 6)) % 70 - 9; return { dot: [a + 0.8 * Math.sin(t * 0.8 + k), b, 0.13 + 0.14 * hash(k, 7)], t: luz14(a, b) > 0.6 ? 1 : 5 }; });
  return {
    g: [
      { i: [], pix: camada('t5-14', passo, () => [cam(C, { i: fundo14(), ferve: 0 }), { i: [], pix: naParede([VELHO14], C, 0, (x, y) => 1.1 * luz14(x, y)) }]) },
      cam(C, { i: dele, ferve: 0 }),
      { i: [], pix: naParede([NOVA], C, u, () => 1) },
      cam(C, { i: [...som, ...po, ...ar], ferve: 0 }),
      cam(C, { i: [...corpo, ...cost, ...giz([w[0] + 0.7, w[1] - 4.2], pt, 1.0)], treme: 0.09, ferve: t > T14.cala ? 0 : 1 }),
    ],
    escuro: de(t, T14.preto, 7.42),
  };
};
