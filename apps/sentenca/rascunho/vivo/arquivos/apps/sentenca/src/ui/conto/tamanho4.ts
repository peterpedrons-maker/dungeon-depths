// A 5ª HISTÓRIA DO CONTADOR, «TAMANHO ÚNICO» · 1, 2, 3 e 5: ele cai do buraquinho feito pó, e o pó junta-se; segue a escrita pela parede; ninguém, só um banco que ainda balança; e, já
// preso ao manto, vê a palavra subir pela luz e sair. O lugar inteiro: a parede sem fim, o teto muito alto, com um buraco pequeno, e a roda de luz por baixo dele, no chão.
import { hash } from '../../scene/chalkdraw';
import { giz } from './manto';
import { banco, cam, lajes, leva, pedra, type Cam } from './tamanho';
import { DE_LADO, corpoDe, despido, escrevente, junta1, OS_CINCO, poe } from './escrivaes';
import { aoLongo, atras5, desviaJuntas, grande5, LETRAS, naParede, pagina, pedaco, ponta5, umaFrase, type Texto5 } from './parede5';
import { PAREDE5 } from '../../story/c6contador';
import { chapa } from './gente';
import { poDeGiz } from './perguntar';
import { andando, camada, cl, de, mistura, mix, roda, salta, suave, type P2, type Pose, type VBalao, type VCena, type VGrupo, type VItem } from './vivo';

const Q2 = OS_CINCO[1];
export const GY = 55;
export const passada = (dist: number, h: number, dir: number, f = 0): Pose => { const p = andando((Math.abs(dist) / (0.36 * h)) * (Math.PI / 2) + f, 1); return dir > 0 ? p : espelhada(p); };
export const espelhada = (p: Pose): Pose => { const n = ([a, b]: [number, number]): [number, number] => [-a, -b]; return { le: n(p.ld), ld: n(p.le), be: n(p.bd), bd: n(p.be), inc: -(p.inc ?? 0), cab: -(p.cab ?? 0) }; };

// ══ A LUZ DO BURAQUINHO ══
export const LUZ = { x: 14, y: 54.6, rx: 12.5, ry: 4.2, teto: -44, furo: -54, fx: 3.6, fy: 1.5 };
// a coluna de luz, do teto ao chão, e a roda no chão; `k` = quanto dela há agora
export const coluna = (k: number, a = 1): VItem[] => [1.12, 0.92, 0.66].map((e, n): VItem => ({ f: [[LUZ.x - LUZ.fx * e, LUZ.furo], [LUZ.x + LUZ.fx * e, LUZ.furo], [LUZ.x + LUZ.rx * e, LUZ.y], ...Array.from({ length: 9 }, (_, i) => { const g = (i / 8) * Math.PI; return [LUZ.x + Math.cos(g) * LUZ.rx * e, LUZ.y + Math.sin(g) * LUZ.ry * e]; }), [LUZ.x - LUZ.rx * e, LUZ.y]], k: 0.13 * k * a * (1 + 0.25 * n), t: n > 1 ? 5 : 4, v: true }));
export const poca = (k: number): VItem[] => [[1.25, 0.2, 4], [1.06, 0.42, 5], [0.92, 0.55, 0], [0.7, 0.45, 2]].map(([e, q, t]): VItem => ({ f: roda(LUZ.x, LUZ.y, LUZ.rx * e, 26, LUZ.ry * e), k: q * k, t, v: true }));
export const furo = (k: number): VItem[] => {
  const b = Array.from({ length: 17 }, (_, i) => { const a = (i / 17) * Math.PI * 2; const r = 1 + 0.16 * (hash(i, 4) - 0.5) * 2; return [LUZ.x + Math.sin(a) * LUZ.fx * r, LUZ.furo - Math.cos(a) * LUZ.fy * r]; });
  const M = (e: number) => b.map(([x, y]) => [LUZ.x + (x - LUZ.x) * e, LUZ.furo + (y - LUZ.furo) * e]);
  return [{ f: M(2.7), k: 0.16 * k, t: 4, v: true }, { f: M(1.9), k: 0.3 * k, t: 5, v: true }, { f: M(1.32), k: 0 }, { f: M(1.24), k: 0.5 * k, t: 5 }, { f: b, k: mix(0.25, 1, k), t: 9 }];
};
// a poeira que anda na coluna
export const ar = (t: number, n = 40): VItem[] => Array.from({ length: n }, (_, k): VItem => { const v = (hash(k, 3) + t * (0.012 + 0.02 * hash(k, 5))) % 1; const y = mix(LUZ.furo, LUZ.y, v); const w = mix(LUZ.fx, LUZ.rx, v) * 0.95; return { dot: [LUZ.x + w * (2 * hash(k, 4) - 1) + 0.6 * Math.sin(t * 0.9 + k), y, 0.12 + 0.13 * hash(k, 7)], t: k % 3 ? 1 : 3 }; });
// a parede e o teto: `f` = quanto da parede se vê para lá da coluna
export const luzB = (f: number, k = 1) => (x: number, y: number) => {
  const d = Math.abs(x - LUZ.x);
  const perto = 0.62 * Math.exp(-((d / 17) ** 2)) * mix(0.35, 1, cl((y + 44) / 90));
  const chao = 0.75 * cl(1 - Math.hypot((x - LUZ.x) / 46, (y - 46) / 34));
  return cl(f * (0.86 - 0.62 * Math.hypot((x - 22) / 62, (y - 34) / 46)) + (1 - f) * Math.max(perto, chao) * k);
};
const luzTeto = (k: number) => (x: number, y: number) => 0.85 * k * cl(1 - Math.hypot((x - LUZ.x) / 26, (y - LUZ.furo) / 11)) ** 1.5;
export const lugar = (f: number, k: number, x0: number, x1: number, T: Texto5 | null, alto = true): VItem[] => {
  const L = luzB(f, k);
  return [
    ...pedra(x0, x1, alto ? LUZ.teto : -14, 48, 10.4, 5, L, T ? desviaJuntas(T) : undefined),
    ...(alto ? lajes(x0, x1, LUZ.teto, -74, 40, luzTeto(k)) : []),
    ...lajes(x0, x1, 48, 66, 40, (x, y) => k * cl(1.2 - 0.95 * Math.hypot((x - LUZ.x) / 26, (y - 54) / 7)) + 0.12 * L(x, 40)),
  ];
};

// ══ 1 · O PÓ QUE SE JUNTA ══ a história 4 ao contrário: ali ele desfez-se, aqui é o pó que o faz, dos pés à cabeça. Sem a manta
export const T1 = { cai: 0.25, inteiro: 2.35, frio: 2.45, olha: 3.15, baixa: 4.45, ouve: 4.75 };
export const oPoJunta = (t: number, passo: number): VCena => {
  const u = suave(cl(t / 5.2));
  const z = mix(0.56, 1.22, u);
  const C: Cam = { z, x: mix(22, 16, u), y: 60.2 - 33.75 / z }; // (os pés dele, e a roda de luz, sempre no quadro)
  const frio = de(t, T1.frio, T1.frio + 0.5);
  const cima = de(t, T1.olha, T1.olha + 0.5) * (1 - de(t, T1.baixa, T1.baixa + 0.3));
  const ouve = de(t, T1.ouve, T1.ouve + 0.35);
  const x = LUZ.x;
  const tr = 0.22 * Math.sin(t * 40) * frio * (1 - 0.6 * cima); // (treme)
  const sy = -0.775 * Q2.h;
  const mE: P2 = [mix(-8.2, 5.2, frio) + tr, mix(-20.6, sy + 3.6, frio)];
  const mD: P2 = [mix(8.2, -5.4, frio) + tr, mix(-20.6, sy + 6.2, frio)];
  const c = corpoDe(Q2, 0, 0, { le: [-5, -3], ld: [5, 3], be: [0, 0], bd: [0, 0], inc: 1.2 * Math.sin(t * 1.4) + 3 * ouve, cab: 2 * ouve }, { rosto: 0, yaw: 52 * ouve, serio: true, sobe: 1 * cima - 0.25 * frio * (1 - cima) * (1 - ouve), pontas: cima, cotovelo: true, pegaE: [mE[0], mE[1] - 1.2 * cima, frio > 0.4 ? -1 : 1], pegaD: [mD[0], mD[1] - 1.2 * cima, frio > 0.4 ? 1 : -1], semPiscar: t < 2.6 });
  const g = poe(C, x, GY, { i: despido(Q2, c), treme: 0.1 });
  const pe = 25 + (GY - C.y) * C.z;
  // (o pó que vem do buraco: muito no começo, um fio no fim)
  const po: VItem[] = Array.from({ length: 90 }, (_, k): VItem | null => { const t0 = -0.9 + 2.7 * hash(k, 31) ** 1.1; const s = t - t0; if (s < 0) return null; const y = LUZ.furo + 14 * s + 24 * s * s; if (y > GY - 1) return null; const w = mix(2, 6.5, cl((y - LUZ.furo) / 100)); return { dot: [LUZ.x + w * (2 * hash(k, 32) - 1) + 0.7 * Math.sin(s * 3 + k), y, 0.16 + 0.2 * hash(k, 33)], t: k % 4 ? 3 : 1 }; }).filter((q): q is VItem => !!q);
  const L = 0.92 + 0.08 * Math.sin(t * 1.3);
  return { g: [
    { i: [], pix: camada('t5-1', passo, () => [cam(C, { i: [...lugar(0, 1, -60, 110, null), ...poca(1), ...furo(1)], ferve: 0 })]) },
    cam(C, { i: [...coluna(L), ...(t > T1.cai + 0.5 ? [{ f: roda(x + 1.5, GY + 0.5, 9 * de(t, 0.8, 1.6), 16, 1.6 * de(t, 0.8, 1.6)), k: 0.75, x: true } as VItem] : []), ...ar(t, 46), ...po], ferve: 0 }),
    t < T1.inteiro + 0.1 ? { i: [], pix: junta1([g], t, { t0: T1.cai + 0.35, dura: T1.inteiro - T1.cai - 0.35, pe, alt: 46 * C.z }) } : g,
  ], escuro: 1 - de(t, 0, 0.45) };
};

// ══ 2 · SEGUE A ESCRITA ══ um glifo do tamanho dele, e depois frases em letra pequena, que ele segue com o dedo. À frente a parede continua escrita
const G2 = { x: 8, y: 27.4, u: 7.6 };
const YS2 = [14.1, 19.6, 24.5];
const VOCE2 = grande5(0, G2.x, G2.y, G2.u);
const F1 = PAREDE5[0];
const linha2 = (x: number, y: number, ws: string[][]): Texto5 => { let a = x; return pedaco(ws.map((w) => { const f = umaFrase(w, a, y, 46, LETRAS[0]); a = f.x1 + LETRAS[0].frase * LETRAS[0].u * 46; return f; })); };
// (a 1ª linha continua o glifo grande: «[voce] ver grande sala»)
const TEXTO2 = pedaco([
  linha2(27, YS2[0], [F1[0].slice(1), F1[1], F1[2], F1[3], F1[0], F1[1]]),
  linha2(27, YS2[1], [F1[2], F1[3], F1[0], F1[1], F1[2], F1[3]]),
  linha2(27, YS2[2], [F1[0], F1[1], F1[2], F1[3], F1[0], F1[1]]),
]);
export const T2 = { para: 1.25, anda: 1.75 };
const x2 = (t: number) => -13 + 10 * de(t, -0.6, T2.para) + 8.7 * (Math.max(0, t - T2.anda) ** 2 / (Math.max(0, t - T2.anda) + 0.45));
const luz2 = (x: number, y: number) => cl(0.8 - 0.6 * Math.hypot((x + 8) / 70, (y - 32) / 46));
export const segueAEscrita = (t: number, passo: number): VCena => {
  const x = x2(t);
  const C: Cam = { z: mix(1.12, 1.22, de(t, 0.4, 3.4)), x: x + mix(15, 21, de(t, 1.2, 3.2)), y: mix(29.5, 31.5, de(t, 0.4, 3.4)) };
  const parado = de(t, 0.5, T2.para) * (1 - de(t, T2.anda, T2.anda + 0.35));
  const p = mistura(passada(x + 40, 46, 1), { le: [-5, -3], ld: [7, 4], be: [0, 0], bd: [0, 0], inc: -4, cab: -10 }, parado);
  const sy = GY - 0.775 * 46;
  const le = de(t, T2.anda + 0.1, T2.anda + 0.7); // (o dedo na linha)
  const so = de(t, 0.7, 1.3); // (o outro braço larga o frio e cai)
  const quanto = Math.max(0, t - T2.anda);
  const ded: P2 = [x + 13, YS2[0] + 1.6 + 0.35 * Math.sin(quanto * 6)];
  // (primeiro abraça-se; diante do glifo grande estende a mão e toca-lhe)
  const toca = de(t, 0.75, T2.para);
  const mE: P2 = [mix(mix(x + 3, x + 12.5, toca), ded[0], le), mix(mix(sy + 9, sy + 3, toca), ded[1], le)];
  const c = corpoDe(Q2, x, GY, { ...p, cab: (p.cab ?? 0) - 4 * le }, { ...DE_LADO, serio: true, cotovelo: true, pegaE: [...mE, -1], pegaD: [x + mix(3.2, 0.6 - 2.6 * Math.sin((x + 40) / 5.3), so), sy + mix(8.4, 16.8, so), so < 0.5 ? -1 : 1] });
  return { g: [
    { i: [], pix: camada('t5-2', passo, () => [cam(C, { i: [...pedra(-60, 150, -14, 48, 10.4, 9, luz2, desviaJuntas(pedaco([TEXTO2, VOCE2]))), ...lajes(-60, 150, 48, 66, 20, (a, b) => 0.75 * cl(1 - Math.hypot((a + 40) / 34, (b - 55) / 9)) + 0.14 * luz2(a, 40))], ferve: 0 }), { i: [], pix: naParede([VOCE2, TEXTO2], C, 2, (a, b) => 0.16 + 1.35 * luz2(a, b)) }]) },
    cam(C, { i: [{ f: roda(x + 4, GY + 0.4, 10, 16, 1.4), k: 0.75, x: true }], ferve: 0 }),
    cam(C, { i: despido(Q2, c), treme: 0.1 }),
  ] };
};

// ══ 3 · NINGUÉM ══ o banco ainda balança
export const T3 = { chega: 0.75, bate: [0.42, 1.02, 1.58], assenta: 2.2, gizPara: 1.95, esq: 2.45, dir: 3.05, pano: 3.7, toque: [4.02, 4.38] };
const B3: P2 = [67, 41.5];
export const TEXTO4 = pagina(0, -14, [48, 46.5, 47.5, 48.6], [9.2, 14.1, 19.6, 24.5], 46); // (a mesma parede do plano 4)
export const gira = (i: VItem[], cx: number, cy: number, ang: number): VItem[] => { const a = (ang * Math.PI) / 180; const [c, s] = [Math.cos(a), Math.sin(a)]; const r = (p: number[]) => [cx + (p[0] - cx) * c - (p[1] - cy) * s, cy + (p[0] - cx) * s + (p[1] - cy) * c, ...p.slice(2)]; return i.map((q) => ('f' in q ? { ...q, f: q.f.map(r) } : 'p' in q ? { ...q, p: q.p.map(r) } : 'dot' in q ? { ...q, dot: r(q.dot) as [number, number, number] } : q)); };
// O PANO DOBRADO em cima do banco; `af` = quanto um toque o afunda
export const panoDobrado = (x: number, y: number, af = 0): VItem[] => {
  const o: VItem[] = [];
  const at = (a: number, b: number): number[] => [x + a, y - b * (1 - 0.12 * af) - 0.0 * a];
  const massa = (ps: number[][], k: number, liso = 2) => { const f = chapa(ps, liso); o.push({ f: f(0.44), k: 0 }, { f: f(0.22), k: 0.95, t: 2 }, { f: f(-0.06), k: 0 }, { f: f(-0.06), k, t: 4 }); };
  // o monte: três dobras largas de um pano grosso, moles, umas mais para fora do que as outras; a de cima abate-se no meio
  massa([at(-5.6, -0.1), at(-7.2, 0.7), at(-6.4, 1.9), at(-6.9, 2.9), at(-5.7, 3.8), at(-5.9, 4.6), at(-3.6, 5.5), at(-0.6, 5 - 0.7 * af), at(2.6, 5.4 - 0.4 * af), at(5.2, 4.9), at(5.9, 3.7), at(5.6, 2.8), at(6.7, 1.8), at(6.3, 0.4), at(5.2, -0.1)], 0.17);
  for (const p of [[at(-6.3, 1.9), at(-3, 1.55), at(1, 2.1), at(5.7, 1.6)], [at(-5.7, 3.7), at(-2.6, 3.3 - 0.3 * af), at(1.6, 3.7 - 0.3 * af), at(5.4, 3.2)]]) o.push({ p, c: true, apaga: true, e: 0.55 }, { p, c: true, e: 0.24, t: 2 });
  for (const p of [[at(-5, 1.0), at(-2.6, 0.8)], [at(1.2, 1.2), at(4.8, 0.9)], [at(-4.6, 2.8), at(-1.4, 2.5)], [at(2.4, 2.9), at(4.4, 2.6)], [at(-4.2, 4.6), at(-1.8, 4.4 - 0.4 * af), at(0.6, 4.3 - 0.5 * af)]]) o.push({ p, c: true, fino: true, t: 5 });
  // uma ponta que caiu para a frente, com a barra cosida e o remendo
  massa([at(-1.6, 1.1), at(4.9, 0.8), at(4.4, -2.6), at(3.4, -5.6), at(0.2, -5.1), at(-1.3, -2.2)], 0.2, 1);
  o.push({ p: [at(-0.2, -4), at(1.8, -4.4), at(3.6, -4.5)], c: true, fino: true, t: 0 }, { p: [at(0.6, 0.4), at(0.9, -3.6)], fino: true, t: 5 }, { p: [at(3.1, 0.3), at(2.9, -3.8)], fino: true, t: 5 });
  for (let k = 0; k < 5; k++) o.push({ p: [at(-0.1 + k * 0.75, -4.5 - 0.1 * k), at(0.25 + k * 0.75, -4.55 - 0.1 * k)], fino: true, t: 1 });
  const r = [at(1.3, -0.9), at(3.0, -0.8), at(2.9, -2.6), at(1.2, -2.6)];
  o.push({ f: r, k: 0.5, t: 5 }, { p: [...r, r[0]], apaga: true, fino: true });
  for (let k = 0; k < 4; k++) for (const u of [0.25, 0.75]) { const [a1, b1] = [r[k], r[(k + 1) % 4]]; const c = [mix(a1[0], b1[0], u), mix(a1[1], b1[1], u)]; const m = at(2.1, -1.7); o.push({ p: [[mix(c[0], m[0], 0.25), mix(c[1], m[1], 0.25)], [mix(c[0], m[0], -0.22), mix(c[1], m[1], -0.22)]], fino: true, t: 2 }); }
  return o;
};
const luz3 = (x: number, y: number) => cl(0.86 - 0.62 * Math.hypot((x - 22) / 62, (y - 34) / 46)) * (y < 6 ? 0.8 : 1);
export const ninguem = (t: number, passo: number): VCena => {
  const f = de(t, 2.9, 4.6);
  const C: Cam = { z: mix(1.02, 1.62, f), x: mix(57, 62.5, f), y: mix(24.5, 30.6, f) };
  // ── o banco: três batidas, cada uma mais curta
  const bt = T3.bate;
  let ang = 0;
  const am = [9.5, -6.5, 4, -1.4];
  const cs = [-0.18, ...bt, T3.assenta];
  for (let k = 0; k < 4; k++) if (t >= cs[k] && t < cs[k + 1]) ang = am[k] * Math.sin(Math.PI * cl((t - cs[k]) / (cs[k + 1] - cs[k])));
  const piv = B3[0] + (ang > 0 ? 4.8 : -4.8);
  const toq = T3.toque.reduce((a, q) => a + Math.max(0, Math.sin(Math.PI * cl((t - q + 0.09) / 0.2))), 0);
  const bk = gira([...banco(B3[0], B3[1], 12.4, 5.2), ...panoDobrado(B3[0], B3[1] - 0.5, toq)], piv, B3[1] + 12.4, ang);
  const po = bt.flatMap((q, k) => poDeGiz(B3[0] + (k % 2 ? 4.8 : -4.8), GY - 1.3, t - q, { n: 5, w: 1.2, ate: () => GY, sd: 9 + k }));
  // ── o giz: rola pelo chão e encosta
  const r = cl((t + 0.2) / (T3.gizPara + 0.2));
  const gx = mix(90, 59.5, 1 - (1 - r) ** 2) + (t > T3.gizPara ? 0.7 * Math.exp(-(t - T3.gizPara) * 7) * Math.abs(Math.sin((t - T3.gizPara) * 14)) : 0);
  const ga = ((90 - gx) / 0.9) * (1 - 0) ;
  const gz: VItem[] = [...giz([gx - 0.9, 54.2 - 0.16 * Math.sin(ga)], [gx + 0.9, 54.2 + 0.16 * Math.sin(ga) - 0.15], 0.72)];
  // ── ele: vem com o dedo na linha, e a linha acabou
  const x = mix(34, 47, salta(t, -0.9, T3.chega)) + 3.4 * de(t, 3.35, 3.75);
  const an = 1 - de(t, 0.35, T3.chega);
  const vai = Math.sin(Math.PI * de(t, 3.35, 3.75));
  const esq = de(t, T3.esq, T3.esq + 0.2) * (1 - de(t, T3.dir - 0.12, T3.dir + 0.12));
  const dir = de(t, T3.dir - 0.12, T3.dir + 0.12) * (1 - de(t, 3.42, 3.6));
  const curva = de(t, 3.45, 3.95);
  let p: Pose = mistura({ le: [-5, -3], ld: [6, 3], be: [0, 0], bd: [0, 0], inc: -2.5 * Math.sin(Math.PI * de(t, 0.5, 1.1)), cab: 5 * de(t, 0.9, 1.3) }, passada(x + 40, 46, 1), Math.max(an, 0.8 * vai));
  p = mistura(p, { le: [-3, -12], ld: [18, 0], be: [0, 0], bd: [0, 0], inc: 24, cab: 10 }, curva);
  const sy = GY - 0.775 * 46;
  const cai = de(t, 0.9, 1.5);
  const s2 = Math.sin((p.inc! * Math.PI) / 180) * 35.6;
  let mE: P2 = [mix(x + 13.4, x + 2.6, cai), mix(15.6, sy + 17, cai)];
  mE = [mix(mE[0], 62.4, curva), mix(mE[1], B3[1] - 9.6 + 2.9 * toq, curva)];
  const susto = de(t, 0.7, 0.95) * (1 - de(t, 1.9, 2.3));
  // (vira só a cabeça: para trás, para a frente, outra vez para o banco)
  const yaw = mix(mix(90, -78, esq), 90, dir * 0) ;
  const c = corpoDe(Q2, x, GY, { ...p, cab: (p.cab ?? 0) - 6 * dir }, { rosto: 1, yaw, ombros: 0.66, serio: true, cotovelo: true, pasmo: 0.45 * susto, pegaE: [...mE, -1], pegaD: [x - 1.5 + s2 * 0.8, sy + 17 + 3 * curva, 1], dedoE: curva > 0.4 });
  return { g: [
    { i: [], pix: camada('t5-3', t > 2.85 && t < 4.7 ? passo : t < 3 ? -1 : -2, () => [cam(C, { i: [...pedra(-12, 134, -14, 48, 10.4, 5, luz3, desviaJuntas(TEXTO4)), ...lajes(-12, 134, 48, 66, 40, (a, b) => cl(1.2 - 0.95 * Math.hypot((a - 14) / 26, (b - 54) / 7)) + 0.12 * luz3(a, 40))], ferve: 0 }), { i: [], pix: naParede([TEXTO4], C, 0, (a, b) => 1.25 * luz3(a, b)) }]) },
    cam(C, { i: [{ f: roda(x + 4, GY + 0.4, 10, 16, 1.4), k: 0.75, x: true }, { f: roda(B3[0] + 2, GY - 1.6, 7.5, 16, 1.1), k: 0.8, x: true }, ...po, ...bk, ...gz], ferve: 0 }),
    cam(C, { i: despido(Q2, c), treme: 0.1 }),
  ] };
};

// ══ 5 · A PALAVRA SOBE ══ solta-se da parede, sobe pela luz, sai; um fio de pó cai; ele, com frio, sobe o capuz com a mão livre
export const T5 = { solta: 0.3, sai: 3.0, po: 3.15, capuz: 3.72, posto: 4.2 };
export const ESC2 = escrevente(1, 8);
const VOCE5 = grande5(1, 76.5, 13.6, 3.9);
const JA5 = umaFrase(PAREDE5[1][0].slice(1), 85.4, 14.6, 46, LETRAS[1]);
const NOVO5 = aoLongo(umaFrase(PAREDE5[1][1], JA5.x1 + 5.4, 14.6, 46, LETRAS[1]), -0.4, 9);
export const aPalavraSobe = (t: number, passo: number): VCena => {
  // (a câmera vai com ela até ao teto, e volta com o pó)
  const s = suave(cl((t - 0.45) / 2.35));
  const v = de(t, 3.05, 4.05);
  const C: Cam = { z: mix(mix(1.5, 0.98, s), 1.0, v), x: mix(mix(81, 26, s), 55, v), y: mix(mix(19.4, -30, s), 24, v) };
  // ── a palavra
  const u = cl((t - T5.solta) / (T5.sai - T5.solta));
  const e = u * u * (2.1 - 1.1 * u);
  const w: P2 = [mix(76.5, LUZ.x, suave(cl(u * 1.25))) + 1.3 * Math.sin(u * 9) * (1 - u), mix(13.6, LUZ.furo, e)];
  const [bx, by] = leva(C, w);
  const vivo = t > T5.solta - 0.18 && t < T5.sai + 0.08;
  const b: VBalao[] = vivo ? [{ w: ['voce'], x: bx, y: by, tx: bx, ty: by + 5, s: mix(1.15, 0.42, u ** 2.2), k: cl((t - T5.solta + 0.18) / 0.22), livre: true, fio: [[bx, by + 2.5], [bx + 0.6 * Math.sin(t * 7), by + 4.5]] }] : [];
  // (ao passar no buraco, tapa a luz: ela falha, e volta a tremer)
  const tapa = Math.sin(Math.PI * cl((t - 2.78) / 0.36));
  const k = cl(1 - 0.75 * tapa - 0.2 * de(t, 3.0, 3.1) * Math.exp(-(t - 3) * 2.2) * (0.5 + 0.5 * Math.sin(t * 31)), 0.1, 1);
  const kk = Math.round(k * 6) / 6;
  // ── o pó: um fio, do buraco ao chão
  const po: VItem[] = Array.from({ length: 70 }, (_, n): VItem | null => { const q = t - T5.po - n * 0.02; if (q < 0) return null; const y = LUZ.furo + 26 * q + 60 * q * q; if (y > GY) return null; return { dot: [LUZ.x + (0.4 + 0.02 * (y - LUZ.furo)) * (2 * hash(n, 3) - 1) + 0.4 * Math.sin(q * 5 + n), y, 0.18 + 0.16 * hash(n, 5)], t: n % 4 ? 3 : 1 }; }).filter((q): q is VItem => !!q);
  // ── ele
  const cp = de(t, T5.capuz + 0.12, T5.posto);
  const M = ponta5(NOVO5, t);
  const X5 = atras5(NOVO5, t) - 13.2;
  const vai = de(t, 3.3, T5.capuz + 0.1) * (1 - de(t, T5.posto + 0.02, 4.5));
  const mao: P2 = [M[0] - X5 - 2.2, M[1] - GY + 1.4];
  const c0 = ESC2.corpo(t, mao, undefined, true);
  const livre: P2 = [mix(c0.oE[0] + 1.6, mix(c0.cab[0] - 4.5, c0.cab[0] + 3.2, cp), vai), mix(c0.oE[1] + 12.6, mix(c0.cab[1] + 5.5, c0.cab[1] - 3.2, cp), vai)];
  const chao = t < 0.6 || t > 2.9;
  return { b, g: [
    { i: [], pix: camada('t5-5', passo * 10 + kk * 6, () => [cam(C, { i: [...lugar(0.75, kk, -40, 134, pedaco([TEXTO4, VOCE5, JA5, NOVO5])), ...poca(kk), ...furo(kk)], ferve: 0 }), { i: [], pix: naParede([TEXTO4], C, 0, (a, q) => 1.1 * luzB(0.75)(a, q)) }]) },
    { i: [], pix: naParede([VOCE5], C, 1, () => mix(1, 0.62, de(t, T5.solta - 0.1, T5.solta + 0.3))) },
    { i: [], pix: naParede([JA5, NOVO5], C, t, () => 0.8) },
    cam(C, { i: [...coluna(k), ...ar(t, 40), ...po, ...(chao ? [{ f: roda(X5 + 5, GY + 0.4, 11, 18, 1.5), k: 0.8, x: true } as VItem, ...banco(B3[0], B3[1], 12.4, 5.2)] : [])], ferve: 0 }),
    ...(C.y > -14 ? [poe(C, X5, GY, { i: ESC2.desenha(t, mao, { livre, cap: cp, troca: true }), treme: 0.1 }) as VGrupo, cam(C, { i: giz([M[0] - 1.8, M[1] + 1], M, 0.72), ferve: 0 })] : []),
  ] };
};
