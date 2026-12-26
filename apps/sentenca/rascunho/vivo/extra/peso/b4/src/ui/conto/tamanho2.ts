// A 5ª HISTÓRIA DO CONTADOR, «TAMANHO ÚNICO» · 9: O GIZ E O MANTO PASSAM PARA O DAS BOTAS (5,5 s). O capuz vira-se, e dentro só há escuro; estende o giz; o alto pega nele, como quem
// segura uma coisa a alguém; e o manto escorrega sozinho de uns ombros e sobe pelos outros. É o mesmo pano: ao de camisa chegava-lhe aos pés, a este fica-lhe pelos joelhos.
import { chapa, tubo, type Corpo, type Parte } from './gente';
import { DA_MANTA } from './baldes';
import { poDeGiz } from './perguntar';
import { abasDoManto, ancas, bloco, bracoDe, cabecao, capuz, daGola, estica, giz, gola, guarda, manga, mangasVazias, maoDe, pedacos, porFora, semBracos, simula, TIRAS, type Gola } from './manto';
import { desviaJuntas, grande5, naParede, pagina, ponta5 } from './parede5';
import { cam, em, lajes, MANGA, pedra, type Cam } from './tamanho';
import { cl, congela, de, mistura, mix, suave, type P2, type Pose, type Roupa, type VCena, type VItem } from './vivo';

export const T9 = { vira: 0.3, estende: 1.15, pega: 1.75, solta: 2.25, meio: 3.0, sobe: 3.4, veste: 3.72, capuz: 4.36, parede: 4.4 };
const GY = 72;
const HA = 55; // o de camisa
const HB = 76; // o alto
const PANO = 0.735 * HA; // (o mesmo comprimento do plano 4, à escala dele)
const RC = 4.5; // (o capuz é o mesmo nos dois)
const V = { x: 84.5, y: 15.4, u: 4.4 };
const VOCE9 = grande5(2, V.x, V.y, V.u); // (na letra do alto: estreita, inclinada)
const caneta9 = (k: number) => ponta5(VOCE9, k);
const CAM: Cam = { z: 0.95, x: 60, y: 26 };
const vai = (a: P2, b: P2, u: number, alto = 0): P2 => [mix(a[0], b[0], u), mix(a[1], b[1], u) - alto * Math.sin(Math.PI * u)];

// ── o de camisa ── parado diante da parede; vira-se; dá o giz; fica sem o manto, e recua, com frio
const quemA = (t: number): { x: number; p: Pose; r: Roupa } => {
  const vira = 0.46 * de(t, T9.vira, 0.72) + 0.08 * cl((t - 0.6) / 0.35) + 0.46 * de(t, 0.88, 1.25); // (a meio, fica um instante virado para nós: lá dentro não há ninguém)
  const yaw = mix(90, -86, vira);
  const livre = de(t, T9.solta, 2.75);
  const rec = de(t, 2.7, 4.2);
  const x = 68 + 1.5 * vira + 29 * rec;
  const f = rec * Math.PI * 3;
  const an = Math.sin(Math.PI * rec);
  let p: Pose = { le: [-5, -4], ld: [6, 3], be: [-10, -6], bd: [10, 6], inc: mix(3, -4, vira), cab: mix(-4, 4, vira) };
  p = { ...p, le: [p.le[0] + 17 * Math.sin(f) * an, p.le[1] + 17 * Math.sin(f) * an + 14 * an * Math.max(0, Math.cos(f))], ld: [p.ld[0] - 17 * Math.sin(f) * an, p.ld[1] - 17 * Math.sin(f) * an + 14 * an * Math.max(0, -Math.cos(f))] };
  p.inc = p.inc! + 7 * Math.sin(Math.PI * de(t, 2.25, 2.7)) - 3 * livre + 0.7 * Math.sin(t * 34) * de(t, 4.3, 4.6);
  const sy = GY - 0.775 * HA;
  // a mão do giz: na parede; desce; estende-o; larga-o; e abraça-se
  let mD = vai([79, 11.5], [x + 2.4, sy + 16.5], de(t, 0.18, 0.6));
  mD = vai(mD, [x - 13.8, sy + 3.6], de(t, T9.estende, 1.6), 1);
  mD = vai(mD, [x - 11, sy + 9], de(t, 1.95, 2.5));
  const frio = de(t, 3.1, 4.1);
  mD = vai(mD, [x - 3.6, sy + 7.4], frio);
  let mE: P2 = [x - 3, sy + 15];
  mE = vai(mE, [x - 2.6, sy + 10], frio);
  const lado = yaw > 45 ? 1 : yaw < -45 ? -1 : 0;
  return { x, p, r: { ...DA_MANTA, manta: false, listras: 0, cheio: 0.62, cotovelo: t > 2.6, rosto: lado, yaw, ombros: mix(1, 0.66, cl(Math.abs(yaw) / 90)), pegaE: [...mE, lado < 0 ? 1 : -1], pegaD: [...mD, lado > 0 ? -1 : 1], pasmo: 0.75 * de(t, 2.5, 2.7) * (1 - de(t, 3.3, 3.8)) } };
};
const corpoA = guarda((t) => { const q = quemA(t); return pedacos(q.x, GY, HA, q.p, q.r); });

// ── o alto ── acaba de lhe tocar no ombro; pega no giz; o manto sobe-lhe pelas costas; a mão já está na parede
const kB = (t: number) => 0.3 * de(t, T9.parede + 0.05, 5.05) + 0.14 * cl((t - 5.05) / 0.45);
const quemB = (t: number): { x: number; p: Pose; r: Roupa } => {
  const k = kB(t);
  const v = caneta9(k);
  const par = de(t, 4.02, T9.parede);
  const x = 34 + 3 * de(t, 1.2, 1.75) - 2.5 * de(t, 2.1, 2.6) + 20.5 * de(t, 3.75, T9.parede) + 2 * de(t, 4.9, 5.5);
  const pas = Math.sin(Math.PI * de(t, 3.75, T9.parede));
  let p: Pose = { le: [-4, -3], ld: [6, 3], be: [-6, 4], bd: [8, 10], inc: 5, cab: 12 };
  p = mistura(p, { le: [-22, -26], ld: [22, 4], be: p.be, bd: p.bd, inc: 9, cab: 4 }, pas);
  p.inc = mix(5, 12, de(t, 1.1, 1.7) * (1 - de(t, 2.0, 2.6))) - 3 * Math.sin(Math.PI * de(t, 3.0, 3.8)) + 12 * par;
  p.cab = 12 - 8 * de(t, 2.3, 2.7) - 5 * par + 2 * Math.sin(t * 1.4);
  const sy = GY - 0.775 * HB;
  // (a mão que tocou no ombro ainda recua; depois aceita o giz, e fica com ele no ar, à espera de o devolver)
  let m: P2 = vai([x + 26, sy + 15], [x + 11, sy + 19], de(t, 0.05, 0.5));
  m = vai(m, [55.2, GY - 0.775 * HA + 3.4], de(t, 1.15, T9.pega), 1);
  m = vai(m, [x + 9.5, sy + 13.5], de(t, 1.95, 2.45), 1);
  m = vai(m, [v[0] - 2.2, v[1] + 1.4], par * par, 2);
  return { x, p, r: { saia: 0.1, cabelo: 'curto', barba: true, cheio: 0.36, rosto: 1, yaw: 90, ombros: 0.66, cabeca: 0.9, pegaE: [...m, -1], pegaD: [x + mix(7, -1, de(t, 3.7, 4.1)), sy + 27, 1], pasmo: 0.8 * de(t, 3.2, 3.5) } };
};
const FINO = 0.86;
const corpoB = guarda((t) => { const q = quemB(t); return estica(pedacos(q.x, GY, HB, q.p, { ...q.r, pegaE: [q.x + (q.r.pegaE![0] - q.x) / FINO, q.r.pegaE![1], q.r.pegaE![2]] }), q.x, FINO); });
// as botas: de cano alto, até ao joelho, com a dobra
const botas = (c: Corpo): Parte[] => [c.pD, c.pE].map(([, j, b]): Parte => {
  const r = 0.043 * HB * FINO;
  const at = (u: number, l: number): number[] => { const d = [b[0] - j[0], b[1] - j[1]]; const L = Math.hypot(d[0], d[1]); return [j[0] + d[0] * u - (d[1] / L) * l, j[1] + d[1] * u + (d[0] / L) * l]; };
  return { fs: [tubo([[...at(0.1, 0), r * 1.12], [...at(0.4, 0), r], [...b, r * 0.8]])], k: 0.2, t: 0, dep: [{ p: [at(0.17, r * 1.1), at(0.2, 0), at(0.17, -r * 1.1)], c: true, e: 0.5, t: 2 }, { p: [at(0.3, r * 0.5), at(0.5, r * 0.35), at(0.8, r * 0.4)], fino: true, c: true, t: 1 }] };
});

// ── a gola, de uns ombros para os outros ──
// (primeiro escorrega-lhe dos ombros: a gola desce pelos braços, a camisa aparece, as mangas vão-se franzindo até aos pulsos; só depois sai do corpo)
const desce9 = (t: number) => de(t, 2.26, 2.72);
const golaDe = (c: Corpo, yaw: number, inc: number, k: number): Gola => ({ x: (c.oE[0] + c.oD[0]) / 2, y: (c.oE[1] + c.oD[1]) / 2 - 0.5, rx: 0.135 * HA * k, rz: 0.112 * HA * k, yaw, inc });
const gola9 = (t: number, A: Corpo, B: Corpo): Gola => {
  const qa = quemA(t);
  const dono = t < T9.meio;
  const g = dono ? golaDe(A, qa.r.yaw!, qa.p.inc ?? 0, 1) : golaDe(B, 90, quemB(t).p.inc ?? 0, 1.04);
  // (escorrega: desce pelas costas de um, atravessa rente ao chão da mão estendida, sobe pelas costas do outro)
  const a: P2 = [(A.oE[0] + A.oD[0]) / 2, (A.oE[1] + A.oD[1]) / 2];
  const b: P2 = [(B.oE[0] + B.oD[0]) / 2, (B.oE[1] + B.oD[1]) / 2 - 0.4];
  const P: P2[] = [[69.5, 38], [67, 33], [57, 19.5], [42, 18.5], [b[0] - 4, b[1] + 5], b];
  if (dono && t < 2.8) P[0] = [a[0], a[1] + 9.5];
  const u = cl((t - 2.6) / (T9.veste - 0.1 - 2.6)) * (P.length - 1);
  const i = Math.min(P.length - 2, Math.floor(u));
  const f = u - i;
  const q = (k: number) => P[cl(k, 0, P.length - 1)];
  const cr = (c: 0 | 1) => { const [p0, p1, p2, p3] = [q(i - 1)[c], q(i)[c], q(i + 1)[c], q(i + 2)[c]]; return 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f); };
  if (dono) { const d = desce9(t); g.y += 9.5 * d; g.rx *= 1 + 0.12 * d; g.rz *= 1 + 0.35 * d; }
  return { ...g, solto: de(t, 2.6, 2.84) * (1 - de(t, T9.sobe, T9.veste)), sx: cr(0), sy: cr(1), larg: 9.5 - 2.5 * Math.sin(Math.PI * de(t, 2.6, 3.8)) };
};
export const pano9 = simula({
  pecas: [{ n: TIRAS, L: Array(TIRAS).fill(PANO), barra: 2, roda: 1.42 }],
  T: 5.6,
  antes: 1.2,
  ancora: (t) => em(t, () => { const u = Math.max(0, t); return [gola(gola9(u, corpoA(u), corpoB(u))).p]; }),
  chao: () => GY + 0.3,
  fora: (t) => em(t, () => { const u = Math.max(0, t); if (u > 2.68 && u < 3.55) return []; const [A, B] = [corpoA(u), corpoB(u)]; return porFora(gola9(u, A, B), u < 3 ? A : B); }),
  trava: (t) => (t > T9.solta && t < 4.3 ? 0.95 : 0.978),
  forma: (t) => 0.012 * de(t, 2.65, 2.9) + 0.033 * de(t, 3.48, 3.66) - 0.045 * de(t, 4.3, 4.7),
  sopra: (t, x, y) => 44 * Math.sin(t * 2.1 + x * 0.16 + y * 0.05),
});
const luz9 = (x: number, y: number) => cl(0.82 - 0.62 * Math.hypot((x - 40) / 74, (y - 20) / 48)) * (y < 0 ? 0.85 : 1);
// o que o de camisa escreveu, na letra dele: acaba em «voce esperar sino», «voce fazer grande mesa»
const TEXTO9 = pagina(1, -12, [50.8, 77, 76, 73.5], [6, 11.7, 19, 24.7], HA, { quantas: [4, 6, 6, 5], pula: [[1, 50.8, 62.4]] });
const fundo9 = (): VItem[] => [
  ...pedra(-6, 126, -18, 66, 13, 23, luz9, desviaJuntas(TEXTO9)),
  ...lajes(-6, 126, 66, 80, 40, (x) => 0.3 * luz9(x, 40)),
];

export const oMantoPassa = (t: number): VCena => {
  const A = corpoA(t);
  const B = corpoB(t);
  const qa = quemA(t);
  const qb = quemB(t);
  const G = gola9(t, A, B);
  const T = pano9(t)[0];
  const { z } = gola(G);
  const solto = G.solto! > 0.5;
  const noA = !solto && t < T9.meio;
  const noB = !solto && t >= T9.meio;
  const ab = abasDoManto(T, z, { remendo: true, tudo: solto });
  const bal = 0.6 * Math.sin(t * 5.5);
  const cd = cabecao(G, A.HR);
  const L = MANGA * HA; // (a mesma manga nos dois: ao alto mal lhe passa do cotovelo)
  const r = 0.041 * HA;
  // ── o de camisa ──
  const sa = semBracos(A);
  const ea = bracoDe(A, 1, !noA);
  const da = bracoDe(A, -1, !noA);
  const yaw = qa.r.yaw!;
  let ga: VItem[];
  const d9 = desce9(t);
  if (noA && d9 > 0.02) {
    const cz = capuz(A.cab[0] + 7, A.cab[1] + 7.5 + 9.5 * d9, RC * 0.85, { yaw, ang: A.ang + 50 + 40 * d9 });
    // (a manga de cada braço, a partir do sítio aonde o ombro do pano já desceu)
    const mg = (la: 1 | -1) => {
      const [o, k, w] = la > 0 ? A.bE : A.bD;
      const [l1, l2] = [Math.hypot(k[0] - o[0], k[1] - o[1]), Math.hypot(w[0] - k[0], w[1] - k[1])];
      const s = 0.8 * d9 * (l1 + l2);
      const at = (q: number): P2 => (q < l1 ? [mix(o[0], k[0], q / l1), mix(o[1], k[1], q / l1)] : [mix(k[0], w[0], (q - l1) / l2), mix(k[1], w[1], (q - l1) / l2)]);
      return manga([at(s), at(mix(s, l1 + l2, 0.5)), w], Math.min(L, (l1 + l2 - s) * 0.9), r * (1 + 0.15 * d9), maoDe(A, la), { peso: 0.04 * HA * (1 + d9), bal: bal * la, r0: 1.05, pulso: 0.0155 * HA });
    };
    ga = bloco([...ab.tras, ...cz, ...bracoDe(A, 1, true), ...mg(1), ...sa.baixo, ...sa.tronco, ...ab.frente, ...sa.tronco.slice(0, 1), ...sa.cabeca, ...bracoDe(A, -1, true), ...mg(-1)], HA, 0.0105, 0.0052);
  } else if (noA) {
    // (o capuz: cobre-lhe a cabeça; ao soltar-se, cai para trás)
    const cai = de(t, T9.solta - 0.28, T9.solta + 0.02);
    const cz = capuz(A.cab[0] + 7 * cai, A.cab[1] + 7.5 * cai, RC * (1 - 0.15 * cai), { yaw, ang: A.ang + 50 * cai });
    const esc = yaw > 45;
    const mg = (la: 1 | -1) => manga(daGola(A.pesc, la > 0 ? A.bE : A.bD), L, r, maoDe(A, la), { peso: 0.04 * HA, bal: bal * la, pulso: 0.0155 * HA });
    const [bra, outro] = [mg(-1), mg(1)];
    const fr = Math.abs(yaw) < 45;
    ga = bloco([...ab.tras, ...(esc ? bra : fr ? [] : outro), ...sa.baixo, ...(fr ? sa.tronco : [ancas(A)]), ...ab.frente, cd, ...(cai > 0.35 ? [...cz, ...sa.tronco.slice(0, 1), ...sa.cabeca] : [...sa.tronco.slice(0, 1), ...sa.cabeca, ...cz]), ...(esc ? outro : fr ? [...outro, ...bra] : bra)], HA, 0.0105, 0.0052);
  } else ga = bloco([...(qa.r.rosto === -1 ? ea : []), ...sa.baixo, ...sa.tronco, ...sa.cabeca, ...(qa.r.rosto === -1 ? [] : ea), ...da], HA);
  // ── o alto ──
  const sb = semBracos(B);
  const eb = bracoDe(B, 1, !noB);
  const db = bracoDe(B, -1, !noB);
  const bt = botas(B);
  let gb: VItem[];
  if (noB) {
    const s = de(t, 4.0, T9.capuz); // (o capuz sobe pela nuca e cai-lhe por cima dos olhos)
    const cz = capuz(B.cab[0] - 6.5 * (1 - s), B.cab[1] + 8 * (1 - s) - 2.6 * Math.sin(Math.PI * s), RC * mix(0.85, 1.06, s), { yaw: 90, ang: B.ang - 55 * (1 - s) });
    const mb = (la: 1 | -1) => manga(daGola(B.pesc, la > 0 ? B.bE : B.bD), L, r * 1.04, maoDe(B, la), { peso: 0.04 * HA, bal: bal * la, pulso: 0.0155 * HB });
    gb = bloco([...ab.tras, ...mb(-1), ...sb.baixo, ancas(B), ...bt, ...ab.frente, cd, ...(s < 0.5 ? [...cz, ...sb.tronco.slice(0, 1), ...sb.cabeca] : [...sb.tronco.slice(0, 1), ...sb.cabeca, ...cz]), ...mb(1)], HB, 0.0085, 0.004);
  } else gb = bloco([...db, ...sb.baixo, ...bt, ...sb.tronco, ...sb.cabeca, ...eb], HB, 0.0085);
  // ── o pano sozinho, com a bolsa do capuz pendurada ──
  const mg = T[(TIRAS - 1) / 2];
  const bolsa: Parte = { fs: [chapa([[mg[0][0] - 4.6, mg[0][1] - 0.8], [mg[0][0] + 4.6, mg[0][1] - 0.8], [mg[2][0] + 4.2, mg[1][1] + 2], [mg[2][0], mg[2][1] + 1.6], [mg[2][0] - 4.2, mg[1][1] + 2]], 2)], k: 0.42, t: 4, mudo: true, dep: [{ p: [[mg[0][0] - 4.4, mg[0][1] + 0.4], [mg[2][0] - 3.7, mg[1][1] + 1.6], [mg[2][0], mg[2][1] + 1.2], [mg[2][0] + 3.7, mg[1][1] + 1.6], [mg[0][0] + 4.4, mg[0][1] + 0.4]], c: true, fino: true, t: 1 }] };
  const pano = solto ? bloco([...mangasVazias(T, L, r), ...ab.frente, bolsa], HA) : [];
  // ── o giz ──
  const mao = t < T9.pega ? qa.r.pegaD! : qb.r.pegaE!;
  const k = kB(t);
  const v = caneta9(k);
  const p0: P2 = [mao[0] + (t < T9.pega && yaw < 0 ? -0.4 : 0.4), mao[1] - 0.2];
  const vira = suave(cl((90 - yaw) / 176));
  const p1: P2 = t >= T9.parede ? v : t < T9.pega ? [mao[0] + mix(2.2, -3.2, vira), mao[1] - 1.2] : [mao[0] + 2.4, mao[1] - 1.4];
  const po = [0, 1, 2].flatMap((n) => { const t0 = T9.parede + 0.12 + n * 0.32; const q = caneta9(kB(t0)); return t > t0 ? poDeGiz(q[0], q[1], t - t0, { n: 9, w: 0.7, ate: () => GY, sd: n * 7 + 5 }) : []; });
  const giz9 = giz(p0, p1, 0.85);
  const comA = t < T9.pega;
  return {
    g: [
      { i: [], pix: congela('t5-9', () => [cam(CAM, { i: fundo9(), ferve: 0 }), { i: [], pix: naParede([TEXTO9], CAM, 0, (x, y) => 1.25 * luz9(x, y)) }]) },
      { i: [], pix: naParede([VOCE9], CAM, k, () => 1) },
      cam(CAM, { i: po, ferve: 0 }),
      cam(CAM, { i: pano, treme: 0.1 }),
      cam(CAM, { i: [...ga, ...(comA && (t < 0.36 || t > 0.56) ? giz9 : [])], treme: 0.1 }),
      cam(CAM, { i: [...gb, ...(comA ? [] : giz9)], treme: 0.1 }),
    ],
  };
};
