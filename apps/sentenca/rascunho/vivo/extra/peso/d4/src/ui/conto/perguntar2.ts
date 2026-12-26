// A 4ª HISTÓRIA DO CONTADOR (cap. 6; docs/cap6/historia4.md): o plano 5, a cidade de frente, do lugar de quem joga. Todos à espera do barulho do dado; a criança tapa os ouvidos; as
// cabeças sobem atrás de alguma coisa que se ergue fora do quadro, e param; descem; e o barulho não vem. O que se ergueu nunca se vê (nem mão, nem sombra).
import { hash } from '../../scene/chalkdraw';
import { A_CRIANCA, DA_MANTA, DA_TRANCA } from './baldes';
import { noTom } from './baldes3';
import { FILA } from './baldes4';
import { cidade3d } from './cidadeviva';
import { sopro } from './diaviva';
import { ceu, nuvens } from './estrelaviva';
import { camada, cl, congela, de, EM_PE, figura, HORA, mix, suave, type Pose, type Roupa, type VCena, type VGrupo, type VItem } from './vivo';

export const T5 = { tapa: 0.55, sobe: 1.0, alto: 1.8, para: 1.95, desce: 4.6, toque: 5.2, ouvido1: 5.45, ouvido2: 5.95 };
interface Alguem { x: number; y: number; h: number; r: Roupa; t?: number; cab?: number; a?: number; ar?: number; p?: Partial<Pose>; pega?: (x: number, y: number, h: number, t: number) => Partial<Roupa> } // (x = o meio; y = o alto da cabeça; t = o tom; a = o atraso dele; ar = a boca que se entreabre)
// o alto da cabeça de alguém → onde ficam os pés dele (as medidas de gente.ts)
const pes = (y: number, h: number, kid: boolean, cab = 1) => y + (kid ? 0.88 * 0.47 + 0.026 + 0.276 + 0.034 : 0.47 + 0.026 + 0.3 + 0.034) * h + (kid ? 0.092 : 0.073) * cab * 1.95 * h;
const naBoca = (x: number, y: number, h: number): Partial<Roupa> => ({ pegaD: [x + 0.012 * h, y + 0.158 * h, 1] }); // (a mão diante da boca)
const noPeito = (x: number, y: number, h: number): Partial<Roupa> => ({ pegaE: [x + 0.02 * h, y + 0.31 * h, -1] });
const maosJuntas = (x: number, y: number, h: number): Partial<Roupa> => ({ pegaE: [x - 0.012 * h, y + 0.425 * h, -1], pegaD: [x + 0.02 * h, y + 0.41 * h, 1] });
// ── a primeira fila ── cada um diferente; os que estão à mesa
const FRENTE: Alguem[] = [
  { x: 1, y: 18, h: 82, r: { ...FILA[7], listras: 3 }, cab: 7, a: 0.1, p: { inc: 2 }, pega: noPeito },
  { x: 23, y: 9.6, h: 96, r: { ...FILA[3], cheio: 0.42 }, cab: 2, a: 0.02, p: { inc: -1 } },
  { x: 95, y: 11.4, h: 92, r: { ...FILA[6], cheio: 0.36 }, cab: -4, a: 0.07, p: { inc: 1.5 }, pega: maosJuntas },
  { x: 116.5, y: 17, h: 84, r: { ...FILA[2], cheio: 0.5 }, cab: -8, a: 0.13, p: { inc: -2 }, pega: naBoca, ar: 0.35 },
];
// ── as outras ── pelos vãos; cada vez mais altas no quadro, menores e mais apagadas
const ATRAS: Alguem[] = [
  { x: 11, y: 10.4, h: 63, r: FILA[1], a: 0.05, ar: 0.3 }, { x: 36.5, y: 13, h: 59, r: FILA[5], a: 0.12 }, { x: 78.5, y: 11, h: 63, r: { ...FILA[1], barba: true, listras: 2, cheio: 0.3, saia: 0.36 }, a: 0.03 }, { x: 107, y: 9.4, h: 63, r: FILA[5], a: 0.09, ar: 0.4 }, { x: -9, y: 11, h: 60, r: FILA[6], a: 0.1 }, { x: 129, y: 10, h: 62, r: FILA[7], a: 0.1 },
];
// só o que aparece por cima dos da frente: o resto nem se pinta
const ateY = (i: VItem[], y: number): VItem[] => i.flatMap((q): VItem[] => {
  const p = 'f' in q ? q.f : 'p' in q ? q.p : null;
  if (!p) return [q];
  if (p.every((a) => a[1] >= y)) return [];
  if (!p.some((a) => a[1] > y)) return [q];
  const m = p.map((a) => (a[1] > y ? [a[0], y, ...a.slice(2)] : a));
  return ['f' in q ? { ...q, f: m } : ({ ...q, p: m } as VItem)];
});
const ALTURA5 = (n: number) => 1 + 0.1 * (hash(n, 71) - 0.5);
const LONGE: Alguem[] = (() => {
  const o: Alguem[] = [];
  const RS = [FILA[1], FILA[7], FILA[6], FILA[5], FILA[2], FILA[3], FILA[8]];
  // [quantos, o alto das cabeças, a altura das pessoas]
  for (const [n, y, h, x0, dx, sd] of [[13, 8.6, 18, 0, 10, 3], [13, 8.2, 27, 4, 9.6, 2], [11, 8.6, 39, 1, 12, 1]] as const)
    for (let k = 0; k < n; k++) { const m = sd * 40 + k; const hh = h * ALTURA5(m); o.push({ x: x0 + k * dx + (hash(k, sd) - 0.5) * dx * 0.5, y: y - (hh - h) * 0.9 + (hash(k, sd + 5) - 0.5) * 0.9, h: hh, r: RS[(k * 3 + sd) % RS.length], a: 0.02 + 0.16 * hash(m, 9), t: sd === 1 ? 5 : sd === 2 ? 5 : 4 }); }
  return o;
})();
export const aEsperaDoBarulho = (t: number): VCena => {
  // ── o fôlego ── o relógio de todos: anda, e para enquanto as cabeças estão no alto (ninguém respira, nem o vento, nem as estrelas)
  const T = t < T5.para ? t : T5.para + Math.max(0, t - T5.desce);
  const h0 = HORA.t - t;
  HORA.t = h0 + T;
  const preso = de(t, T5.sobe + 0.2, T5.alto) * (1 - de(t, T5.desce, T5.desce + 0.7)); // (o peito cheio)
  const seguro = t >= T5.para && t < T5.desce;
  // (a cidade não se mexe: pinta-se uma vez)
  const cidade = congela('4-5a', () => { const g = cidade3d(210, { p: [-0.6, 2.5, -3], yaw: 0, pitch: -14, f: 62 }, -99, { so: true, casa: () => [], semFumaca: true }).cena.g.slice(1); for (const x of g) x.i = ateY(x.i, 17); return g; });
  // para onde olha cada um: −1 = para baixo, para a laje; 1 = para o alto, fora do quadro
  const olhar = (a: number) => mix(-0.5, 1, suave((t - T5.sobe - a) / (T5.alto - T5.sobe - 0.13))) - 1.75 * suave((t - T5.desce - a * 1.6) / 0.62);
  const alguem = (q: Alguem, n: number): VItem[] => {
    const s = olhar(q.a ?? 0);
    const up = (s + 0.5) / 1.5;
    const y = q.y - 0.007 * q.h * cl(up) - 0.006 * q.h * preso;
    const kid = !!q.r.crianca;
    const p: Pose = { ...EM_PE, be: [-13, -5], bd: [13, 5], ...q.p, inc: (q.p?.inc ?? 0) - 0.4 * preso, cab: (q.cab ?? 0) * (1 - 0.5 * preso) + (hash(n, 12) - 0.5) * 5 };
    const f = figura(q.x, pes(y, q.h, kid), q.h, p, { ...q.r, rosto: 0, sobe: s, serio: true, semPiscar: preso > 0.02, pasmo: q.ar && preso > 0.4 ? q.ar : 0, vento: 0.35 * sopro(T, q.x), ...(q.pega?.(q.x, y, q.h, t) ?? {}) });
    return q.t === undefined ? f : noTom(f, q.t);
  };
  // As camadas: quem está longe repinta-se de dois em dois quadros, ora uns, ora outros (à distância não se nota); os da frente e a criança, sempre
  const naHora = (f: () => VGrupo[]) => () => { const a = HORA.t; HORA.t = h0 + T; const r = f(); HORA.t = a; return r; };
  const fv = 3;
  const longe = naHora(() => [{ i: ateY(LONGE.slice(0, 13).flatMap(alguem), 16), ferve: fv }, { i: ateY(LONGE.slice(13, 26).flatMap((q, n) => alguem(q, n + 20)), 19), ferve: fv }]);
  const meio = naHora(() => {
    // (o da manta, lá atrás, na ponta dos pés: não vê nada, e estica-se por cima dos ombros dos outros)
    const pe = 0.9 * Math.max(0, Math.sin(T * 2.3)) + 0.6 * Math.sin(T * 5.1) * 0.3;
    return [
      { i: ateY(LONGE.slice(26).filter((q) => Math.abs(q.x - 62) > 6).flatMap((q, n) => alguem(q, n + 40)), 28), ferve: fv },
      { i: ateY(noTom(figura(62 + 0.8 * Math.sin(T * 1.7), pes(8.8 - pe, 41, false), 41, { ...EM_PE, inc: 3 * Math.sin(T * 1.7), cab: 9 * Math.sin(T * 1.3) }, { ...DA_MANTA, rosto: 0, sobe: 0.15 }), 0), 40), ferve: fv },
      { i: noTom(ATRAS.flatMap((q, n) => alguem(q, n + 60)), -1), ferve: fv },
    ];
  });
  // (a da trança, atrás da criança)
  const frente = (): VGrupo[] => [{ i: noTom(FRENTE.flatMap((q, n) => alguem(q, n + 80)), 1), ferve: fv }, { i: noTom(alguem({ x: 53, y: 13, h: 90, r: { ...DA_TRANCA, trancaAtras: true }, cab: 3, a: 0.05 }, 90), 1), ferve: fv }];
  const noCeu = (): VGrupo[] => [{ i: [...ceu(T, { ate: 60, esc: 1.2, anda: 0.3 }), ...nuvens(T + 60)] }, { i: [], pix: cidade }];
  const todos = (): VGrupo[] => (seguro ? [...noCeu(), ...longe(), ...meio(), ...frente()] : [...noCeu(), { i: [], pix: camada('4-5l', Math.floor(t * 6 + 1e-6), longe) }, { i: [], pix: camada('4-5m', Math.floor(t * 6 + 0.5 + 1e-6), meio) }, ...frente()]);
  const g: VGrupo[] = seguro ? [{ i: [], pix: congela('4-5b', todos) }] : todos();
  // ── a criança, diante dela ──
  const hc = 63;
  const xc = 65.5;
  const cz = 1.12; // (o tamanho da cabeça, como nos outros planos)
  const HR = 0.092 * hc * cz;
  const enc = de(t, T5.tapa - 0.35, T5.tapa); // (as mãos vão aos ouvidos; ela se encolhe)
  const s1 = de(t, T5.ouvido1, T5.ouvido1 + 0.34);
  const s2 = de(t, T5.ouvido2, T5.ouvido2 + 0.36);
  const encolhe = enc * (1 - 0.6 * s1 - 0.4 * s2);
  const yc = 32 + 0.9 * encolhe - 0.3 * preso + 0.12 * Math.sin(t * 27) * enc * (1 - s1) * (seguro ? 1 : 0.4);
  const gy = pes(yc, hc, true, cz);
  const hy = yc + 1.05 * HR;
  const cabC = 4 * s1 * (1 - s2) - 3 * s2;
  // (a palma por cima da orelha, o cotovelo para fora; quando a destapa, a mão desce para junto do queixo, e fica no ar)
  const omb = gy - 0.724 * hc;
  const vai = (l: number, s: number): [number[], number[]] => {
    const mao = [[xc + l * 0.2 * hc, omb + 0.31 * hc], [xc + l * 1.13 * HR, hy + 0.56 * HR], [xc + l * 0.17 * hc, omb + 0.045 * hc]];
    const cot = [[xc + l * 0.16 * hc, omb + 0.15 * hc], [xc + l * 0.185 * hc, omb + 0.09 * hc], [xc + l * 0.17 * hc, omb + 0.165 * hc]];
    const em = (p: number[][]) => p[1].map((v, k) => mix(mix(p[0][k], v, enc), p[2][k], s));
    return [em(mao), em(cot)];
  };
  const [oE, cE] = vai(-1, s1);
  const [oD, cD] = vai(1, s2);
  const abre = de(t, T5.toque + 0.02, T5.toque + 0.14); // (os olhos: fechados com força até ao toque miúdo)
  const cr = figura(xc, gy, hc, { ...EM_PE, inc: 0.8 * Math.sin(t * 2) * (1 - enc), cab: cabC }, { ...A_CRIANCA, cotovelo: true, cabeca: cz, rosto: 0, sobe: mix(-0.25, 0.45, de(t, T5.toque, T5.toque + 0.5)), serio: true, chora: enc > 0.5 && abre < 0.5 ? 1 : 0, vento: 0.3 * sopro(T, xc), pegaE: oE, cotE: cE, pegaD: oD, cotD: cD });
  g.push({ i: cr, ferve: 3 });
  HORA.t = h0 + t;
  return { g };
};
