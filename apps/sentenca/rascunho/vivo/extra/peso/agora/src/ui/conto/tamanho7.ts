// A 5ª HISTÓRIA DO CONTADOR, «TAMANHO ÚNICO» · A PAREDE, a abrir e a fechar: um banco de três pés, a giz, no muro da praça. No fim está vazio, com o pano dobrado em cima.
// No jogo, o muro e o Contador são os da praça (FilmeScreen.tsx pinta só o desenho: `bancoRiscado` e `bancoComPano`); `muroAbre` e `muroFecha` são o mesmo, com o muro e o
// Contador desenhados aqui, para se ver o filme inteiro fora do jogo.
import { hash } from '../../scene/chalkdraw';
import { chapa } from './gente';
import { baque } from './perguntar';
import { poe } from './escrivaes';
import { cam, pedra, type Cam } from './tamanho';
import { cl, de, mix, roda, suave, type P2, type VCena, type VGrupo, type VItem } from './vivo';

export const T0 = { riscos: [0.35, 0.78, 1.13, 1.48], dura: 0.2, entra: 2.05, fim: 3 };
export const TF = { chega: 1.15, fecha: 1.95, fim: 3 };
// ── o banco, em riscos ── (o tampo em y 14, os pés em 41; o meio do desenho, (60, 25), fica entre as pernas: é por ali que a tela entra)
const RISCOS: P2[][] = [
  [[43.6, 15.2], [52, 14.5], [66, 14.9], [76.6, 14.1]],
  [[48.6, 17.4], [46.9, 29], [44.6, 41.8]],
  [[61.4, 17.2], [61.9, 24], [61.5, 34.4]],
  [[71.8, 17], [73.7, 29.4], [75.9, 41.2]],
];
const ate = (p: P2[], u: number): P2[] => {
  const L = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
  let r = u * L.reduce((a, b) => a + b, 0);
  const o: P2[] = [p[0]];
  for (let i = 0; i < L.length && r > 0; i++) { const k = Math.min(1, r / L[i]); o.push([mix(p[i][0], p[i + 1][0], k), mix(p[i][1], p[i + 1][1], k)]); r -= L[i]; }
  return o;
};
const traco = (p: P2[], e: number, t = 3): VItem[] => (p.length < 2 ? [] : [{ p, e, c: p.length > 2, t }]);
const pes = (t: number): VItem[] => RISCOS.flatMap((p, k) => { const u = cl((t - T0.riscos[k]) / T0.dura); return u <= 0 ? [] : [...traco(ate(p, suave(u)), k ? 1.5 : 2.1), ...baque(p[0][0], p[0][1] + 1, t - T0.riscos[k], 0.5, 0.5)]; });
export const bancoRiscado = (t: number): VCena => ({ g: [{ i: pes(t), ferve: 0, treme: 0.35 }] });
export const riscaBanco = (t: number): boolean => T0.riscos.some((q) => t >= q && t < q + T0.dura);
// (o pano, dobrado em cima do tampo, com uma ponta caída para o lado)
const PANO: P2[] = [[47.6, 13.8], [46.4, 11.9], [47.8, 10.2], [51.6, 9.2], [56.4, 7.4], [62, 7.9], [67.4, 7.2], [72.2, 9.2], [75.2, 12.2], [76.6, 16.6], [75.4, 21.2], [76.8, 25.6], [73.6, 24.6], [70.6, 26.2], [68.9, 21], [70, 17.4], [68.4, 14.4], [58, 14.2]];
const pano = (): VItem[] => { const f = chapa(PANO, 2); return [{ f: f(0.3), k: 0 }, { f: f(0), k: 0.34, t: 4 }, { p: [...f(0), f(0)[0]], e: 0.85, t: 3 }, ...([[[48.4, 11.9], [54, 11.6], [62, 10.4], [68.4, 11.2], [71.8, 14.4]], [[71.8, 14.4], [72.6, 18.4], [71.6, 24.4]], [[56.4, 7.8], [62.6, 9], [70.4, 9.8], [74, 14.6], [74.2, 23.4]]] as P2[][]).map((p): VItem => ({ p, c: true, e: 0.5, t: 2 }))]; };
export const bancoComPano = (): VCena => ({ g: [{ i: [...pes(99), ...pano()], ferve: 0, treme: 0.35 }] });

// ══ O CONTADOR ══ em giz, como na sala (scene/rooms/contador.ts): três grupos de cinco riscos, e ao de baixo falta o que corta; a cabeça são os pontos do dado (0 = o anel, nenhum número); a
// mão que conta são cinco riscos. `M` = unidades por metro; os pés em (0, 0)
export const contador = (o: { M: number; seed: number; bE?: [number, number]; bD: [number, number]; dedos: number; aperta?: number; dir?: 1 | -1 }): VItem[] => {
  const M = o.M;
  const d = o.dir ?? 1;
  const r = (k: number) => hash(k + o.seed * 31, 57) - 0.5;
  const P = (x: number, y: number): P2 => [d * x * M, -y * M];
  const it: VItem[] = [];
  const ri = (a: number[], b: number[], e = 0.04, t = 1) => it.push({ p: [P(a[0], a[1]), P(b[0], b[1])], e: e * M, t });
  [[1.08, 1.35, 0.32], [0.85, 1.04, 0.27], [0.61, 0.79, 0.23]].forEach(([y0, y1, w], g) => {
    for (let k = 0; k < 4; k++) { const x = -w / 2 + (w / 3) * k; ri([x + 0.035, y1 + 0.02 * r(g * 9 + k)], [x - 0.01, y0 + 0.05 * Math.max(0, r(g * 9 + k + 40))]); }
    if (g < 2) ri([-w / 2 - 0.06, y0 + (y1 - y0) * 0.12], [w / 2 + 0.06, y1 - (y1 - y0) * 0.12]);
  });
  for (const s of [-1, 1]) { ri([s * 0.11, 1.4], [s * 0.2, 1.365]); ri([s * 0.112, 0.625], [s * 0.152, 0.578]); }
  const braco = (s: number, [a, b]: [number, number]): [number, number, number] => {
    const e = [s * 0.2 + s * Math.sin(a) * 0.29, 1.33 - Math.cos(a) * 0.29];
    ri([s * 0.21, 1.33], e);
    const p = [e[0] + s * Math.sin(b) * 0.26, e[1] - Math.cos(b) * 0.26];
    ri([e[0] + s * Math.sin(b) * 0.025, e[1] - Math.cos(b) * 0.025], p);
    return [p[0], p[1], Math.atan2(s * Math.sin(b), Math.cos(b))];
  };
  const mE = braco(-1, o.bE ?? [0.16, 0.1]);
  for (const [da, l] of [[-0.55, 0.048], [0.02, 0.058], [0.6, 0.04]]) { const an = mE[2] + da; ri([mE[0] + Math.sin(an) * 0.02, mE[1] - Math.cos(an) * 0.02], [mE[0] + Math.sin(an) * (0.02 + l), mE[1] - Math.cos(an) * (0.02 + l)], 0.03); }
  const mD = braco(1, o.bD);
  const f = o.aperta ?? 0; // (fecha a mão: os cinco riscos encolhem até ao arco dos nós)
  const an0 = Math.PI - mD[2]; // (para onde aponta a mão, a partir de «para cima»)
  // (a mão inteira, do pulso às pontas e de um lado ao outro, cabe em 3/4 do anel da cabeça)
  if (o.dedos > 0) [[-1, 0.075], [-0.5, 0.1], [-0.1, 0.115], [0.27, 0.108], [0.62, 0.085]].slice(0, o.dedos).forEach(([a, l]) => { const g = an0 + a * mix(1, 0.75, f); const q = 0.046; const L = l * mix(1, 0.34, f); ri([mD[0] + Math.sin(g) * q, mD[1] + Math.cos(g) * q], [mD[0] + Math.sin(g) * (q + L), mD[1] + Math.cos(g) * (q + L)], 0.026, f > 0 && f < 1 ? 3 : 1); });
  else for (const [da, l] of [[-0.55, 0.048], [0.02, 0.058], [0.6, 0.04]]) { const an = mD[2] + da; ri([mD[0] + Math.sin(an) * 0.02, mD[1] - Math.cos(an) * 0.02], [mD[0] + Math.sin(an) * (0.02 + l), mD[1] - Math.cos(an) * (0.02 + l)], 0.03); }
  for (const s of [-1, 1]) {
    const k = [s * (0.075 + 0.05), 0.59 - 0.3];
    ri([s * 0.075, 0.59], k);
    const an = [k[0] + s * 0.02, k[1] - 0.28];
    ri([k[0] + s * 0.004, k[1] - 0.025], an);
    ri([an[0] + s * 0.012, an[1] + 0.004], [an[0] + s * 0.085, an[1] - 0.012]);
    ri([an[0] + s * 0.1, an[1]], [an[0] + s * 0.135, an[1] + 0.014], 0.028);
  }
  // (a cabeça: o anel, nenhum número)
  const A = roda(d * 0.02 * M, -1.62 * M, 0.105 * M, 22, 0.115 * M);
  it.push({ p: [...A, A[0]], e: 0.045 * M, t: 1 });
  return it;
};

// ══ O MURO, para se ver fora do jogo ══
const luzM = (x: number, y: number) => cl(0.62 - 0.42 * Math.hypot((x - 50) / 74, (y - 22) / 46));
const muro = (C: Cam): VItem[] => { const x0 = C.x - 64 / C.z; const x1 = C.x + 64 / C.z; return [...pedra(Math.max(-60, x0), Math.min(180, x1), -30, 60, 9.2, 91, luzM), { f: [[x0, 60], [x1, 60], [x1, 100], [x0, 100]], k: 0 }, { f: [[x0, 60], [x1, 60], [x1, 100], [x0, 100]], k: 0.3, t: 4 }, { p: [[x0, 60], [x1, 60]], e: 0.5, t: 5 }]; };
const MC = 30;
const VAO: P2[] = [[49.8, 16.6], [71, 16.2], [75, 41.6], [45.6, 42]]; // (entre as pernas: escuro)
const vao = (e: number): VItem[] => (e <= 0 ? [] : e > 0.35 ? [{ f: VAO, k: 0 }] : [{ f: VAO, k: e / 0.35, x: true }]);
const CX = 60;
const camara = (e: number): Cam => ({ z: 0.84 * Math.exp(suave(e) * Math.log(9)), x: mix(50, CX - 4.6, suave(e * 1.6)), y: mix(24, 31.5, suave(e * 1.6)) });
const poeC = (C: Cam, i: VItem[]): VGrupo => ({ ...poe(C, 14, 59.4, { i, ferve: 0, treme: 0.2 }) });
export const muroAbre = (t: number): VCena => {
  const e = cl((t - T0.entra) / (T0.fim - T0.entra));
  const C = camara(e);
  const k = T0.riscos.filter((q) => t >= q).length;
  // (o braço de cá acompanha os riscos: um deitado, três de pé; depois desce, e ele fica a olhar)
  const bate = T0.riscos.reduce((a, q) => a + Math.sin(Math.PI * cl((t - q) / 0.24)), 0);
  const cai = de(t, 1.75, 2.05);
  const c = contador({ M: MC, seed: 3 + Math.floor(t * 4), bD: [mix(1.5 - 0.3 * bate, 0.2, cai), mix(1.8 - 0.55 * bate + 0.08 * k, 0.12, cai)], dedos: 0 });
  return { g: [cam(C, { i: [...muro(C), ...vao(e)], ferve: 0 }), cam(C, { i: pes(t), ferve: 0, treme: 0.35 }), poeC(C, c)], escuro: de(t, 2.75, 3) };
};
export const muroFecha = (t: number): VCena => {
  const e = 1 - cl(t / TF.chega);
  const C = camara(e);
  const f = de(t, TF.fecha, TF.fecha + 0.16);
  const c = contador({ M: MC, seed: 5 + Math.floor(t * 4), bD: [1.2, 2.3 + 0.05 * Math.sin(t * 2)], dedos: 5, aperta: f });
  return { g: [cam(C, { i: [...muro(C), ...vao(e)], ferve: 0 }), cam(C, { i: [...pes(99), ...pano()], ferve: 0, treme: 0.35 }), poeC(C, c)], escuro: 1 - de(t, 0, 0.35) };
};
