// O GIZ DE «TAMANHO ÚNICO» (docs/cap6/historia5.md; docs/cap6/som.md): o coração do filme. Cada traço que se vê na parede tem o seu som, no instante dele, na mão de quem escreve.
// Sempre o giz do Sofá (cap. 5, aprovado): um toque macio quando a ponta encosta e, nos traços compridos, o giz a correr, escuro. Nunca arranha: nada acima dos 4 kHz.
type Traco = [number, number]; // (ms no plano: de quando a quando a ponta anda)

// A MÃO DE CADA UM: o toque (volume, altura, duração, brilho) e o correr (volume, altura, brilho, de quanto em quanto tempo a mão faz uma curva)
export interface Mao5 { toque: [number, number, number, number]; corre: [number, number, number, number] }
export const MAOS5: Mao5[] = [
  { toque: [0.24, 0.86, 0.085, 2900], corre: [0.3, 0.7, 1600, 0.36] }, // 1º: a pauta certa, igual ao de sempre
  { toque: [0.25, 0.95, 0.075, 2500], corre: [0.3, 0.78, 1700, 0.3] }, // 2º, na ponta dos pés: mais leve e mais agudo
  { toque: [0.2, 0.74, 0.1, 2500], corre: [0.36, 0.62, 1450, 0.5] }, // 3º, o alto: traços compridos e deitados, quase sem bater
  { toque: [0.22, 1.2, 0.05, 3000], corre: [0.17, 0.95, 2100, 0.18] }, // 4º, a pequena: picadinho, miúdo
  { toque: [0.34, 0.62, 0.13, 2200], corre: [0.4, 0.56, 1300, 0.46] }, // 5º, o largo: grosso e macio
];
// os traços, medidos nos quadros do filme (12 por segundo). Os planos 1, 2 e 10 não mostram a mão: é a escrita de quem não se vê
const ROTINA: Traco[] = [[0, 210], [420, 500], [630, 920], [1170, 1250], [1420, 1670], [1880, 2130]];
const rotina = (ate: number, volta = 2460, k = 1): Traco[] => {
  const r: Traco[] = [];
  for (let t = 0; t < ate; t += volta) for (const [a, b] of ROTINA) if (t + a * k < ate) r.push([t + a * k, t + b * k]);
  return r;
};
const TRACOS: Record<number, Traco[]> = {
  4: [[3920, 4550], [4550, 5450], [5450, 6020], [6200, 6230]],
  5: [[0, 875], [1083, 1167], [1500, 1750], [1875, 2125], [2292, 2542], [2667, 2917], [3125, 3209], [3375, 3459], [3583, 3709], [3833, 3917], [4083, 4167], [4458, 4500]],
  6: [[0, 625], [833, 917], [1250, 1459], [1583, 1834], [2000, 2209], [2333, 2584], [2750, 2875], [3000, 3125], [3208, 3334], [3458, 3542], [3708, 3792], [4083, 4167], [4292, 4375], [4500, 4625], [4792, 4917], [5000, 5125], [5250, 5334], [5542, 5625], [5750, 5875], [5958, 6084], [6333, 6625], [6792, 7000], [7125, 7375]],
  7: [[0, 84], [292, 667], [958, 1292], [1542, 1625], [1750, 1834], [2042, 2125], [2292, 2375], [2583, 3875], [3958, 4209], [4333, 4584], [4792, 5000]],
  8: [[42, 292], [500, 750], [917, 959], [1083, 1125], [1250, 1292], [1417, 1459], [1625, 2500], [2583, 2750], [2833, 3000], [3125, 3292], [3417, 3459], [3583, 3625], [3750, 3834], [3917, 3959]],
  9: [[4458, 5500]],
  11: [[0, 84], [167, 209], [250, 334], [500, 1250], [1292, 1459], [1500, 1667], [1792, 1917], [2000, 2125], [2250, 2292], [2375, 2417], [2542, 2584], [2667, 2709], [5125, 6000]],
  12: [[42, 125], [167, 209], [250, 334], [375, 417], [458, 500], [542, 584], [625, 667], [708, 750], [792, 834], [2125, 4417]],
  13: [[0, 42], [333, 459], [917, 1250], [1458, 1667], [1875, 2000], [2167, 2292], [2458, 2625], [2792, 2959], [3375, 5417], [5542, 5917]],
  14: [[0, 209], [458, 542], [917, 1084], [1167, 1334], [1500, 1875], [2042, 2125], [2375, 2500], [2708, 4000], [4292, 4417], [4667, 5959], [6208, 6334]],
};
// a mão (0 a 4), e de onde se ouve: [volume, brilho (vezes o da mão), sala, lado], do começo ao fim do plano
export type Longe5 = [number, number, number, number];
export const GIZ5: Record<number, { mao: number; tr: Traco[]; de: Longe5; ate: Longe5; dur: number }> = {
  1: { mao: 0, tr: rotina(5500), de: [0.34, 0.4, 0.9, 0.55], ate: [0.46, 0.5, 0.8, 0.55], dur: 5500 },
  2: { mao: 0, tr: rotina(6200).filter(([a]) => a < 5500), de: [0.48, 0.5, 0.75, 0.55], ate: [1.2, 0.95, 0.3, 0.4], dur: 5500 },
  3: { mao: 0, tr: [], de: [0, 1, 0, 0], ate: [0, 1, 0, 0], dur: 1 }, // ninguém: a mudança de plano cala-o a meio de um traço
  4: { mao: 1, tr: TRACOS[4], de: [1.35, 1, 0.2, 0.15], ate: [1.35, 1, 0.2, 0.15], dur: 6500 },
  5: { mao: 1, tr: TRACOS[5], de: [1.6, 1, 0.25, 0.25], ate: [1.35, 0.75, 0.45, 0.3], dur: 4500 },
  6: { mao: 1, tr: TRACOS[6], de: [1.2, 0.9, 0.3, 0.15], ate: [1.4, 1, 0.22, 0.2], dur: 7500 },
  7: { mao: 1, tr: TRACOS[7], de: [1.35, 0.75, 0.5, 0.45], ate: [1.35, 0.75, 0.5, 0.45], dur: 5000 },
  8: { mao: 1, tr: TRACOS[8], de: [1.5, 1, 0.25, 0.3], ate: [1.6, 1, 0.2, 0.25], dur: 5000 },
  9: { mao: 2, tr: TRACOS[9], de: [1.5, 1, 0.2, 0.2], ate: [1.5, 1, 0.2, 0.2], dur: 5500 },
  10: { mao: 2, tr: rotina(5500, 2900, 1.18), de: [1.45, 0.9, 0.35, -0.3], ate: [0.85, 0.55, 0.8, -0.55], dur: 5500 },
  11: { mao: 2, tr: TRACOS[11], de: [1.5, 1, 0.25, 0.2], ate: [1.6, 1, 0.2, 0.25], dur: 6000 },
  12: { mao: 3, tr: TRACOS[12], de: [1.7, 1, 0.2, 0.15], ate: [1.7, 1, 0.3, -0.35], dur: 4500 },
  13: { mao: 4, tr: TRACOS[13], de: [1.8, 1, 0.2, 0.2], ate: [0.75, 0.45, 1, 0.5], dur: 6000 },
  14: { mao: 4, tr: TRACOS[14], de: [1.15, 1.1, 0.12, 0.3], ate: [1.35, 1.15, 0.08, 0.35], dur: 7500 },
};
// no 11 e no 12 o giz recomeça já na mão de quem chegou
export const TROCA5: Record<number, [number, number]> = { 11: [5000, 3], 12: [2000, 4] };
