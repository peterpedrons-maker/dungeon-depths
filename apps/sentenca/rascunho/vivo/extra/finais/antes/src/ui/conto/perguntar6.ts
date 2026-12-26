// A 4ª HISTÓRIA DO CONTADOR (cap. 6; docs/cap6/historia4.md): os planos 7 (o ponto parte-se em dois, e a cidade vira-se para a Casa), 8 (perguntam a uma pedra: nada; um fio de pó) e 10 (do lugar da
// palavra: a cidade abre-se ao meio como um pano, e ele, que não viu nada, vem contente pelo caminho). A Casa é escura e parada: nem fogo, nem luz.
import { hash } from '../../scene/chalkdraw';
import { HISTORIA4_PAREDE } from '../../story/c6contador';
import { A_CRIANCA, DA_MANTA, DA_TRANCA } from './baldes';
import { FILA, graosNoAr } from './baldes4';
import { cidade3d, DADO, pontoCasa } from './cidadeviva';
import { sopro } from './diaviva';
import { ceu, nuvens } from './estrelaviva';
import { baque, capa, frase, muro, onde, poDeGiz, type PontoSolto } from './perguntar';
import { andando, camada, cl, congela, de, EM_PE, figura, mistura, mix, roda, suave, type Pose, type Roupa, type VCena, type VGrupo, type VItem } from './vivo';

const RP = [FILA[1], FILA[7], FILA[6], FILA[5], FILA[2], FILA[3], FILA[8]];

// ══ 7 · A MARCA NOVA ══
export const T7P = { treme: 0.35, parte: 1.12, toca: 1.4, toca2: 1.5, olham: 1.95, viram: 3.2 };
const U7 = 6.1;
const P7 = onde(HISTORIA4_PAREDE.pergunta, U7);
const X7 = 60 - P7.w / 2;
const Y7 = 15.6;
interface Um { x: number; y: number; h: number; r: Roupa; v: number; o: number; a: number } // (y = o alto da cabeça; v = quando se vira; o = para que lado olha primeiro; a = atraso)
const CABECAS: Um[] = [
  // (os de trás, mais perto da parede, menores)
  { x: 6, y: 30.6, h: 52, r: RP[3], v: 0.95, o: 1, a: 0.2 }, { x: 27, y: 29.8, h: 53, r: RP[0], v: 1.3, o: -1, a: 0.32 }, { x: 47, y: 30.8, h: 52, r: RP[6], v: 0.55, o: 1, a: 0.05 }, { x: 68, y: 30.2, h: 52, r: RP[1], v: 0.42, o: -1, a: 0.16 }, { x: 89, y: 30, h: 53, r: RP[2], v: 0.2, o: -1, a: 0.3 }, { x: 110, y: 30.8, h: 52, r: RP[5], v: 0.7, o: 1, a: 0.12 },
  // (os da frente)
  { x: 15, y: 36.4, h: 78, r: { ...FILA[3], cheio: 0.42 }, v: 1.12, o: 1, a: 0.1 }, { x: 39, y: 37.4, h: 75, r: DA_TRANCA, v: 0.8, o: -1, a: 0 }, { x: 80, y: 36.2, h: 78, r: { ...FILA[6], cheio: 0.36 }, v: 0, o: 1, a: 0.08 }, { x: 105, y: 37.6, h: 75, r: { ...FILA[2], cheio: 0.5 }, v: 0.33, o: -1, a: 0.02 },
];
const parede7 = (): VGrupo[] => [
  { i: muro({ x0: -12, x1: 132, y0: -4.5, y1: 66, sd: 61, dentes: true, falhas: [[118, 32, 4], [4, 44, 3]], apagadas: [[60, 30, 60, 8]], limpo: [-20, 140] }), ferve: 0 },
  { i: capa(-12, 132, -4.5, 3, 31), ferve: 0 },
];
export const aMarcaNova = (t: number): VCena => {
  const tr = de(t, T7P.treme, T7P.parte) * (t < T7P.parte ? 1 : 0);
  const m = P7.x.length - 1;
  const lado = (l: number, chega: number): PontoSolto => {
    const u = cl((t - T7P.parte) / (chega - T7P.parte));
    const s = t - chega;
    const e = u ** 1.7 + (s > 0 ? 0.06 * Math.exp(-s * 10) * Math.sin(s * 34) : 0);
    // (antes de se partir, incha e treme: os dois lá dentro já puxam, um para cada lado)
    return { a: l * (e + 0.13 * tr * (0.5 + 0.5 * Math.sin(t * 37))) + 0.05 * tr * Math.sin(t * 47), b: -1 - 0.22 * Math.sin(u * Math.PI) + 0.03 * tr * Math.sin(t * 59), grande: true, rasto: [0, -1, u * (1 - 0.4 * de(t, 2, 4))] };
  };
  const pts = [lado(-1, T7P.toca), lado(1, T7P.toca2)];
  const g: VGrupo[] = [{ i: [], pix: congela('4-7', parede7) }, { i: [], pix: frase({ ws: HISTORIA4_PAREDE.pergunta, x: X7, y: Y7, u: U7, sem: { [m]: [0, 2] }, soltos: { [m]: pts } }) }];
  const XM = X7 + P7.x[m];
  const chao = () => 70;
  g.push({ i: [...poDeGiz(XM, Y7 - U7 + 1.6, t - T7P.parte, { n: 30, w: 1.8, ate: chao, sd: 15 }), ...poDeGiz(XM - U7, Y7 - U7 + 1.6, t - T7P.toca, { n: 22, w: 1.8, ate: chao, sd: 25 }), ...poDeGiz(XM + U7, Y7 - U7 + 1.6, t - T7P.toca2, { n: 22, w: 1.8, ate: chao, sd: 35 }), ...baque(XM - U7, Y7 - U7, t - T7P.toca, 2.3, 0.7), ...baque(XM + U7, Y7 - U7, t - T7P.toca2, 2.3, 0.7)] });
  const um = (q: Um, n: number): VItem[] => {
    const v0 = T7P.viram + q.v;
    const vi = de(t, v0, v0 + 0.46);
    const o0 = T7P.olham + q.a;
    const ol = de(t, o0, o0 + 0.3) * (1 - 2 * de(t, o0 + 0.62 + q.a, o0 + 0.98 + q.a) * (n % 2) - de(t, o0 + 0.62 + q.a, o0 + 0.95 + q.a) * (1 - (n % 2)));
    const susto = Math.exp(-(((t - T7P.toca - 0.08 - q.a * 0.5) / 0.16) ** 2));
    // (180 = de costas; para a direita, desce até 78)
    const yaw = mix(180 - 82 * q.o * ol, 80, vi);
    const yn = yaw > 180 ? yaw - 360 : yaw;
    const corpo = vi > 0.62 ? 1 : 2;
    const pes = q.y + 0.972 * q.h;
    return figura(q.x + 1.2 * vi, pes + 0.25 * susto, q.h, { ...EM_PE, be: [-11, -5], bd: [11, 5], inc: -1.6 * q.o * ol + 0.5 * Math.sin(t * 1.1 + n) + (corpo === 1 ? -2 : 0), cab: 3 * q.o * ol + (corpo === 1 ? -7 : 0) + 2 * susto }, { ...q.r, rosto: corpo as 1 | 2, yaw: yn, vento: 0.3 * sopro(t, q.x) });
  };
  g.push({ i: CABECAS.slice(0, 6).flatMap(um), ferve: 3 }, { i: CABECAS.slice(6).flatMap((q, n) => um(q, n + 6)), ferve: 3 });
  return { g };
};

// ══ 8 · PERGUNTAR A UMA PEDRA ══ todos de costas para nós, virados para ela. Nada. Uma folha atravessa a rua. Do canto partido escorre um fio de pó; alguém dá um passo atrás
export const T8P = { folha: 0.7, po: 3.4, passo: 4.05 };
const CAM8 = { p: [-0.4, 5.6, 5] as [number, number, number], yaw: 2, pitch: -4.5, f: 62 };
const cidade8 = () => cidade3d(300, CAM8, -99, { dano: 1, so: true, semMesa: true, semFumaca: true, sinoQuieto: true });
let CANTO8: { x: number; y: number } | null = null;
const GENTE8: [number, number, number, number][] = [[33, 34.6, 11, 2], [43, 33.8, 10.4, 0], [55, 34.2, 10.8, 5], [65, 33.6, 10.4, 1], [77, 34.4, 11, 3], [24, 39, 16, 4], [37, 38.4, 15.4, 6], [49, 39.4, 16, 3], [71, 39, 16, 0], [83, 38.4, 15.6, 2], [95, 39.4, 16.4, 5], [12, 46.6, 24, 1], [29, 47.4, 25, 5], [46, 46.8, 24, 2], [75, 47.2, 25, 6], [92, 46.8, 24, 4], [109, 47.6, 25, 0]];
export const perguntarAUmaPedra = (t: number): VCena => {
  if (!CANTO8) CANTO8 = cidade8().L.ponto(pontoCasa(0, 0, 0.53 * DADO.s))!; // (o ponto mais baixo da beira partida, na quina virada para nós)
  const c = CANTO8;
  const g: VGrupo[] = [{ i: [...ceu(t + 30, { ate: 40, esc: 1.2, anda: 0.25 }), ...nuvens(t + 110)], ferve: 3 }, { i: [], pix: congela('4-8', () => cidade8().cena.g.slice(1)) }];
  // ── o fio de pó ── fino, que desce pela face e se desfaz no meio
  const s = t - T8P.po;
  const po: VItem[] = [];
  if (s > 0) for (let k = 0; k < 90; k++) {
    const v = s - 0.017 * k * (1 + 0.3 * hash(k, 1)) ;
    if (v < 0) continue;
    const y = c.y - 0.3 + 3.4 * v + 4.2 * v * v;
    const fim = c.y + 7 + 5 * hash(k, 2);
    if (y > fim) continue;
    const x = c.x + 1 * cl((y - c.y) / 2) + 0.12 * Math.sin(y * 0.9) + (hash(k, 3) - 0.5) * (0.35 + 2.6 * cl((y - c.y - 2) / 9));
    if (hash(k, 6) > 0.6 * cl((y - c.y) / 11)) po.push({ dot: [x, y, 0.22 + 0.2 * hash(k, 4)], t: k % 3 ? 3 : 9 });
  }
  g.push({ i: po });
  // ── eles ── quietos. Só o vento nos panos
  const ge = GENTE8.map(([x, y, h, r], k): VItem[] => figura(x, y, h, { ...EM_PE, be: [-9, -4], bd: [9, 4], inc: 0.5 * Math.sin(t * 0.9 + k), cab: -1 + 1.5 * Math.sin(t * 0.7 + k * 2) }, { ...RP[r], rosto: 2, vento: 0.5 * sopro(t, x) }));
  g.push({ i: [], pix: camada('4-8g', Math.floor(t * 6 + 1e-6), () => [{ i: ge.slice(0, 11).flat(), ferve: 3 }]) }, { i: ge.slice(11).flat(), ferve: 3 });
  // (a primeira fila: a da trança com a criança pela mão, o barbudo; um deles recua)
  const bk = de(t, T8P.passo, T8P.passo + 0.42);
  const pas = Math.sin(bk * Math.PI);
  const hb = 36;
  const frente: [number, number, number, Roupa, number][] = [[20, 55.4, 38, { ...FILA[6], cheio: 0.36 }, 0], [86, 52.4, hb, FILA[3], 1], [44, 55, 37, DA_TRANCA, 0], [104, 55.8, 39, RP[1], 0], [2, 55.8, 38.4, RP[2], 0]];
  const fr = frente.flatMap(([x, y, h, r, quem], k): VItem[] => {
    const b = quem ? bk : 0;
    return [{ f: roda(x + 1.5, y + 4 * b, 0.2 * h, 14, 0.03 * h), k: 0.5, x: true }, ...figura(x, y + 3 * b - 0.8 * (quem ? pas : 0), h * (1 + 0.075 * b), { ...EM_PE, ld: quem ? [6 + 16 * pas, 3 - 26 * pas] : [6, 3], be: [-10 - 8 * b, -5 - 12 * b], bd: [10 + 9 * b, 5 + 14 * b], inc: (quem ? 4 * pas : 0) + 0.6 * Math.sin(t * 0.8 + k), cab: 1.5 * Math.sin(t * 0.6 + k) }, { ...r, rosto: 2, vento: 0.5 * sopro(t, x), ...(r === DA_TRANCA ? { pegaD: [x + 0.17 * h, y - 0.4 * h, 1] } : {}) })];
  });
  const hc = 24;
  const xc = 55;
  g.push({ i: [...fr.slice(0), ...figura(xc, 55, hc, { ...EM_PE, inc: 0.6 * Math.sin(t * 1.3), cab: 2 * Math.sin(t * 0.9) - 4 }, { ...A_CRIANCA, rosto: 2, vento: 0.5 * sopro(t, xc), pegaE: [44 + 0.17 * 37 + 0.4, 55 - 0.4 * 37, -1] })], ferve: 3 });
  // ── a folha ── atravessa a rua aos saltos
  const f = (t - T8P.folha) / 3.1;
  if (f > 0 && f < 1.05) {
    const x = mix(-8, 130, f);
    const pulo = Math.abs(Math.sin(f * 11));
    const y = 45 - 6 * pulo * (0.5 + 0.5 * Math.sin(f * 5)) + 2 * Math.sin(f * 3);
    const a = f * 26;
    const w = 2.3;
    const em = (p: number, q: number) => [x + (p * Math.cos(a) - q * Math.sin(a)) * w, y + (p * Math.sin(a) + q * Math.cos(a)) * w * 0.7];
    const p = [em(-1, 0), em(-0.3, -0.55), em(0.5, -0.4), em(1.1, 0), em(0.5, 0.45), em(-0.3, 0.5)];
    g.push({ i: [{ f: p.map(([u, v]) => [x + (u - x) * 1.4, y + (v - y) * 1.5]), k: 0 }, { f: p, k: 1, t: 3 }, { p: [em(-0.8, 0), em(0.9, 0)], apaga: true, fino: true }, { p: [em(-1, 0), em(-1.7, 0.2)], fino: true, t: 3 }] });
  }
  g.push({ i: graosNoAr(t, 22, 14, 12) });
  return { g };
};

// ══ 10 · DO LUGAR DA PALAVRA ══ a cidade de frente: cada fila lê, leva a mão ao peito, recua e abre-se para os lados; no fundo, ele, na ponta dos pés. O caminho fica aberto. Contente, vem
export const T10P = { le: 0.75, fila: 0.5, abre: 0.95, ve: 3.3, anda: 3.75 };
const HOR = 7.2;
const pe10 = (h: number) => HOR + 1.3 * h;
interface Fil { x: number; h: number; r: Roupa; f: number; s: number; k: number }
const FILAS: Fil[] = (() => {
  const o: Fil[] = [];
  // [a altura, onde estão]
  const L: [number, number[]][] = [[36.5, [3, 25, 46, 75, 95, 117]], [29, [-4, 14, 32, 50, 69, 87, 105, 124]], [23.5, [4, 19, 35, 48, 60, 73, 88, 102, 116]], [19.6, [-2, 11, 24, 37, 47, 57, 67, 78, 90, 103, 116]]];
  L.forEach(([h, xs], f) => xs.forEach((x, n) => { const k = f * 20 + n; o.push({ x: x + 2.4 * (hash(k, 1) - 0.5), h: h * (1 + 0.07 * (hash(k, 2) - 0.5)), r: RP[(n * 3 + f * 2) % RP.length], f, s: x < 60 ? -1 : 1, k }); }));
  o[1].r = DA_TRANCA;
  return o;
})();
const chao10 = (): VGrupo[] => { const g = cidade3d(260, { p: [-0.9, 4.6, -3], yaw: 0, pitch: -17, f: 62 }, -99, { so: true, semMesa: true, casa: () => [], semFumaca: true, sinoQuieto: true }).cena.g.slice(1); for (const q of g) q.i = q.i.filter((v) => !((v as { t?: number }).t === 6 && 'f' in v && v.f.some((a) => a[1] > 26))); g.push({ i: [{ f: [[-8, 34], [47, 34], [29, 64], [-8, 64]], k: 0 }, ...[40, 47, 55].map((y): VItem => ({ p: [[-8, y], [mix(43, 34, (y - 40) / 15), y]], fino: true, t: 5 }))], ferve: 0 }); return g; }; // (sem a casa baixa da esquerda nem as portas acesas de perto: puxariam o olho)
export const oCaminhoAberto = (t: number): VCena => {
  const g: VGrupo[] = [{ i: [...ceu(t + 45, { ate: 30, esc: 1.2, anda: 0.3 }), ...nuvens(t + 140)], ferve: 3 }, { i: [], pix: congela('4-10', chao10) }];
  const um = (q: Fil): VItem[] => {
    const at = 0.3 * hash(q.k, 4);
    const l0 = T10P.le + q.f * T10P.fila + at * 0.6;
    const m = de(t, l0, l0 + 0.32); // (a mão ao peito)
    const a0 = T10P.abre + 0.12 + q.f * T10P.fila + at;
    const u = cl((t - a0) / 0.95);
    // (um passo atrás, e outro para o lado: dois tempos, com o peso em cada um)
    const w = u < 0.5 ? suave(u * 2) * 0.55 : 0.55 + 0.45 * suave(u * 2 - 1);
    const d = Math.abs(q.x - 60);
    const x1 = 60 + q.s * Math.max(d + 2, 0.5 * q.h + 0.66 * d + (q.f ? 3 : 4));
    const x = mix(q.x, x1, w);
    const h = q.h * (1 - 0.05 * w);
    const ps = u > 0 && u < 1 ? Math.sin(u * 2 * Math.PI) : 0;
    const y = pe10(h) - 0.012 * h * Math.abs(ps);
    const l = q.s;
    const mao = q.k % 5 === 3 ? { pegaD: [x + 0.012 * h, y - 0.815 * h, 1] } : q.k % 2 ? { pegaE: [x + 0.02 * h, y - 0.66 * h, -1] } : { pegaD: [x - 0.02 * h, y - 0.66 * h, 1] };
    // (já do lado: olham de esguelha para o meio, onde não ficou ninguém)
    const es = de(t, a0 + 1, a0 + 1.4);
    const p: Pose = { ...EM_PE, le: [-6 + 9 * Math.max(0, ps) * l, -2 - 16 * Math.max(0, ps)], ld: [6 + 9 * Math.max(0, -ps) * l, 3 - 16 * Math.max(0, -ps)], inc: l * (4.5 * Math.sin(u * Math.PI)) + 0.6 * Math.sin(t * 1.1 + q.k), cab: -l * 3 * Math.sin(u * Math.PI) + 3 * (hash(q.k, 7) - 0.5) };
    return figura(x, y, h, p, { ...q.r, rosto: 0, yaw: -l * 40 * es, sobe: 0.4 * (1 - m * 0.4) - 0.5 * es, serio: true, pasmo: q.k % 3 === 0 ? 0.45 * m * (1 - es) : 0, vento: 0.3 * sopro(t, x), ...(m > 0.05 ? Object.fromEntries(Object.entries(mao).map(([c, v]) => [c, [mix(x + (c === 'pegaE' ? -0.14 : 0.14) * h, v[0], m), mix(y - 0.44 * h, v[1], m), v[2]]])) : {}) });
  };
  // ── ele ──
  const an = de(t, T10P.anda, T10P.anda + 0.35);
  const s = Math.max(0, t - T10P.anda);
  const vai = cl((s - 0.05) / 2.75) ** 1.12;
  const h = mix(17, 35, vai);
  const alegre = de(t, T10P.ve + 0.05, T10P.ve + 0.35);
  const estica = 1 - de(t, T10P.ve - 0.25, T10P.ve + 0.05); // (na ponta dos pés, a esticar-se para um lado e para o outro)
  const fase = s * 8.2;
  const x = 60 + 1.6 * estica * Math.sin(t * 2.6) + 0.35 * an * Math.sin(fase);
  const y = pe10(h) - 0.018 * h * an * Math.abs(Math.sin(fase));
  const ds = andando(fase, 0.34);
  const pz: Pose = mistura({ ...EM_PE, inc: 5 * estica * Math.sin(t * 2.6), cab: 9 * estica * Math.sin(t * 2.6 + 0.6) }, { le: [ds.le[0] - 4, ds.le[1]], ld: [ds.ld[0] + 4, ds.ld[1]], be: [ds.be[0] * 0.8 - 11, ds.be[1] - 5], bd: [ds.bd[0] * 0.8 + 11, ds.bd[1] + 5], inc: 1.6 * Math.sin(fase), cab: 3 * Math.sin(fase * 0.5) }, an);
  const olha = de(t, T10P.ve - 0.1, T10P.ve + 0.12) * (1 - de(t, T10P.anda - 0.12, T10P.anda + 0.15));
  const ele: VItem[] = [{ f: roda(x + 0.8, y, 0.19 * h, 14, 0.035 * h), k: 0.6, x: true }, ...figura(x, y, h, pz, { ...DA_MANTA, rosto: 0, yaw: 38 * olha * Math.sin((t - T10P.ve) * 9), pontas: estica * (0.75 + 0.25 * Math.sin(t * 5)), sobe: 0.3 * estica + 0.22 * alegre * (1 - olha), ri: 0.62 * alegre, dentes: true, vento: 0.3 * sopro(t, x) })];
  // ── por filas, do fundo para nós ── as duas do fundo repintam-se ora uma, ora outra
  const da = (f: number) => FILAS.filter((q) => q.f === f).flatMap(um);
  const onde0 = h < 19.6 ? 3 : h < 23.5 ? 2 : h < 29 ? 1 : 0;
  if (onde0 === 3) g.push({ i: ele, ferve: 3 });
  g.push({ i: [], pix: camada('4-10c', Math.floor(t * 6 + 1e-6), () => [{ i: da(3), ferve: 3 }]) });
  if (onde0 === 2) g.push({ i: ele, ferve: 3 });
  g.push({ i: [], pix: camada('4-10b', Math.floor(t * 6 + 0.5 + 1e-6), () => [{ i: da(2), ferve: 3 }]) });
  if (onde0 === 1) g.push({ i: ele, ferve: 3 });
  g.push({ i: da(1), ferve: 3 });
  if (onde0 === 0) g.push({ i: ele, ferve: 3 });
  g.push({ i: da(0), ferve: 3 });
  return { g };
};
