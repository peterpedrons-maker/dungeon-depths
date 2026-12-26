// A 3ª HISTÓRIA DO CONTADOR, «BALDE DE ÁGUA FRIA» (cap. 5; docs/cap5/historia_estrela.md): os planos 3 (enchem os baldes), 4 (a fila, de mão em mão), 5 (a subida)
// e 10 (a fila, voltando). A Casa fica sempre para a direita: vão para lá no 4, voltam de lá no 10.
import { hash, rnd } from '../../scene/chalkdraw';
import { baldeM, DA_MANTA, DA_TRANCA, dedos, noBalde } from './baldes';
import { comBalde, noTom, po } from './baldes3';
import { casaDado3d, fachada, Risco } from './cidadeviva';
import { cidadeDia, POVO, sombraNoChao, sopro } from './diaviva';
import { nuvens } from './estrelaviva';
import { andando, cl, de, EM_PE, figura, mix, roda, type Pose, type Roupa, type VCena, type VGrupo, type VItem } from './vivo';

// todos os da fila, cada um diferente (os mesmos no 4, no 5 e no 10)
export const FILA: Roupa[] = [DA_TRANCA, { ...POVO[1], cheio: 0.62 }, { saia: 0.25, listras: 3, cabelo: 'pano', cheio: 0.36 }, { saia: 0.1, listras: 2, cabelo: 'curto', barba: true }, DA_MANTA, { saia: 0.24, listras: 1, cabelo: 'solto', cheio: 0.6 }, { saia: 0.12, listras: 3, cabelo: 'curto', cheio: 0.3 }, { saia: 0.26, listras: 2, cabelo: 'coque', cheio: 0.5 }, { saia: 0.09, listras: 1, cabelo: 'curto', cheio: 0.7 }];
const ALTO4 = [32.6, 34.4, 31.6, 34.8, 34, 32, 35, 31, 34];
// grãos de pó que descem, no ar
export const graosNoAr = (t: number, n: number, vx: number, sd = 0): VItem[] => Array.from({ length: n }, (_, k): VItem => ({ dot: [((((hash(k, 1 + sd) * 140 + t * vx * (0.6 + 0.8 * hash(k, 3 + sd))) % 140) + 140) % 140) - 10, ((hash(k, 2 + sd) * 74 + t * (1.5 + 2.4 * hash(k, 4 + sd))) % 74) - 12, 0.13 + 0.13 * hash(k, 5 + sd)], t: k % 3 ? 5 : 1 }));

// ══ 3 · ENCHEM OS BALDES ══ rente à água. Do outro lado, três ajoelhados na beira de pedra; do lado de cá, a da trança. Um balde mergulha e sobe cheio; outro, mais
// depressa; outro. O último é o do remendo: ela o puxa pela corda e o põe de pé na laje. Transborda
const Y3 = 26.6; // (a linha da água do outro lado)
interface Puxa { x: number; h: number; y: number; r: Roupa; ent: number; sai: number; ped: number; l: 1 | -1 }
const PUXAM: Puxa[] = [
  { x: 99, h: 31.6, y: 23.2, r: { ...POVO[1], cheio: 0.62 }, ent: 0.25, sai: 0.75, ped: 1.15, l: -1 },
  { x: 75, h: 30.8, y: 22.8, r: { saia: 0.25, listras: 3, cabelo: 'pano', cheio: 0.36 }, ent: 1.0, sai: 1.35, ped: 1.7, l: -1 },
  { x: 52, h: 31.6, y: 23.2, r: { saia: 0.1, listras: 2, cabelo: 'curto', barba: true }, ent: 1.6, sai: 1.85, ped: 2.15, l: -1 },
];
// as rodas na água, em volta de onde alguma coisa entrou ou saiu
const ondas3 = (x: number, y: number, t: number, t0: number, w: number): VItem[] => {
  const o: VItem[] = [];
  for (let k = 0; k < 4; k++) { const s = t - t0 - k * 0.2; if (s < 0 || s > 1.5) continue; const r = w * (0.5 + 2.6 * s ** 0.8); const p = roda(x, y, r, 30, r * 0.24); for (let m = 0; m < 30; m += 3) if (hash(m, k + Math.round(x)) > (s / 1.5) * 1.05) o.push({ p: p.slice(m, m + 4), c: true, fino: s > 0.35, e: 0.45, t: s < 0.5 ? 3 : s < 1 ? 1 : 5 }); }
  // (os pingos que saltam)
  const s = t - t0;
  if (s > 0 && s < 0.5) for (let k = 0; k < 9; k++) { const u = s / (0.3 + 0.2 * hash(k, 8)); if (u > 1) continue; const v = (hash(k, 9) - 0.5) * 3.4 * w; const at = (q: number) => [x + v * q, y - w * (1.6 + 1.8 * hash(k, 7)) * 4 * q * (1 - q) * 0.6]; o.push({ p: [at(Math.max(0, u - 0.16)), at(u)], e: 0.4, t: 3 }); }
  return o;
};
// a água que escorre de um balde cheio
const escorre = (bx: number, by: number, s: number, ang: number, ate: number, t: number, sd: number, f = 1): VItem[] => {
  const o: VItem[] = [];
  const at = noBalde(bx, by, s, ang);
  for (let k = 0; k < Math.round(9 * f); k++) { const a = [-0.96, -0.6, 0.1, 0.55, 0.98][k % 5]; const u = (t * 2.6 + hash(k, sd)) % 1; const p = at(a, a * a > 0.8 ? 0.9 : -0.1); const y = mix(p[1], ate, u * u); o.push({ p: [[p[0], y - 0.5 - 1.6 * u], [p[0], y]], fino: k % 2 > 0, e: 0.4, t: 3 }); }
  return o;
};
export const enchem = (t: number): VCena => {
  const g: VGrupo[] = [];
  // ── o fundo ── as casas da rua, no pó
  const R = new Risco({ p: [1.2, 2.5, -9], yaw: 0, pitch: -4, f: 92 });
  const q = rnd(331);
  for (let x = -14; x < 18; x += 4.6 + q()) { const h = 3 + q() * 1.6; const z = 8 + 1.4 * q(); R.bota(R.dist(x, 1, z), R.caixa(x, 0, z, x + 4.5, h, z + 5, { fr: 0.16, na: fachada(R, Math.round(x * 5) + 3, 0, h, 15, true) }), true); }
  R.o.sort((a, b) => b.d - a.d);
  const fu = R.o.flatMap((o) => o.i).filter((v) => v.t !== 6);
  g.push({ i: noTom(fu, 5), ferve: 0 });
  // (quem passa correndo com o balde, atrás: para a direita)
  const co: VItem[] = [];
  for (const [t0, h, n] of [[-0.6, 20, 5], [0.9, 21, 1], [1.9, 20, 7], [2.8, 21, 6]] as const) { const x = -8 + (t - t0) * 44; if (x > -12 && x < 134) co.push(...comBalde(x, 21.4, h, x * 0.3, 1, FILA[n], { corre: 0.8, t, vento: -0.5 })); }
  g.push({ i: [], nev: [po(t, [{ l: 110, v: [-7, 1.2], g: 0.36, s: 2, d: (_x, y) => 0.5 - 0.02 * (y - 4) }, { l: 160, v: [-4, 0.6], g: 0.3, s: 11, lisa: true, d: (_x, y) => 0.55 * cl((24 - y) / 20) }])] }, { i: noTom(co, 1), ferve: 2 }, { i: [], nev: [po(t, [{ l: 130, v: [-13, 1.6], g: 0.4, s: 5, d: (_x, y) => 0.14 * cl((26 - y) / 10) }])] });
  // ── a beira de lá ── a laje e a parede de pedra; a água começa em baixo dela
  const be: VItem[] = [];
  const top = [[-8, 19.4], [128, 19.4], [128, 23.6], [-8, 23.6]];
  const par = [[-8, 23.6], [128, 23.6], [128, Y3], [-8, Y3]];
  be.push({ f: top, k: 0 }, { f: top, k: 0.34, t: 5 }, { f: par, k: 0 }, { f: par, k: 0.2, t: 5 });
  for (let k = 0; k < 13; k++) be.push({ p: [[-6 + k * 11, 23.6], [mix(60, -6 + k * 11, 0.9), 19.4]], fino: true, t: 4 }, { p: [[-2 + k * 10.4, 23.8], [-2 + k * 10.4, 25.6]], fino: true, t: 5 }, { p: [[3 + k * 10.4, 25.6], [3 + k * 10.4, Y3]], fino: true, t: 5 });
  be.push({ p: [[-8, 25.6], [128, 25.6]], fino: true, t: 5 }, { p: [[-8, 23.6], [128, 23.6]], e: 0.7 }, { p: [[-8, 19.4], [128, 19.4]], fino: true, t: 5 });
  // ── a água ──
  const ag: VItem[] = [{ f: [[-8, Y3], [128, Y3], [128, 64], [-8, 64]], k: 0 }, { f: [[-8, Y3], [128, Y3], [128, 64], [-8, 64]], k: 0.09, t: 4 }];
  for (let k = 0; k < 24; k++) { const x = -4 + k * 5.6; for (let m = 0; m < 3; m++) ag.push({ p: [[x + 0.6 * Math.sin(t * 3 + k + m * 2), Y3 + 0.6 + m * 1.9], [x + 0.6 * Math.sin(t * 3 + k + m * 2 + 1), Y3 + 1.9 + m * 1.9]], fino: true, t: m ? 4 : 5 }); }
  const n0 = rnd(78);
  const agit = 0.4 + 0.6 * de(t, 0.3, 2);
  for (let k = 0; k < 120; k++) { const u = n0(); const y = Y3 + 0.9 + 34 * u ** 1.35; const l = (1.2 + 7 * u) * (0.4 + 0.8 * n0()); const x = ((((n0() * 142 - t * (2.4 + 4 * u)) % 142) + 142) % 142) - 10; ag.push({ p: [-1, -0.5, 0, 0.5, 1].map((a) => [x + a * l, y + (0.14 + 0.32 * u) * agit * Math.sin(t * 3.4 + a * 2.6 + k)]), c: true, fino: k % 5 > 0 || u < 0.5, e: 0.4, t: k % 4 === 0 ? 1 : k % 4 === 1 ? 5 : 4 }); }
  ag.push({ p: Array.from({ length: 46 }, (_, k) => [-8 + k * 3, Y3 + 0.18 * Math.sin(k * 1.9 + t * 4)]), c: true, fino: true, t: 1 });
  g.push({ i: be, ferve: 0 }, { i: ag, ferve: 0 });
  // ── os três da outra beira ── ajoelhados, o balde na ponta dos braços
  for (const p of PUXAM) {
    const s = 0.235 * p.h;
    const o: VItem[] = [];
    const X = p.x;
    const wx = X + 0.29 * p.h; // (onde o balde entra)
    const wy = Y3 + 1.4;
    const mer = de(t, p.ent - 0.28, p.ent) * (1 - de(t, p.sai, p.sai + 0.24)); // (debaixo da água)
    const sob = de(t, p.sai, p.ped); // (sobe até a pedra)
    const px = X + 0.31 * p.h;
    const x = mix(wx, px, sob);
    const y = mix(mix(18.4, wy, de(t, p.ent - 0.28, p.ent + 0.1)), 23 - 0.5 * s, sob) - 3.4 * Math.sin(sob * Math.PI);
    const cheio = t > p.ent + 0.1;
    const ang = 28 * Math.sin(cl((t - p.ent + 0.28) / 0.5) * Math.PI) + 5 * Math.sin(sob * Math.PI);
    const at = noBalde(x, y, s, ang);
    const inc = mix(mix(16, 54, de(t, p.ent - 0.3, p.ent)), 12, sob);
    const pose: Pose = { le: [22, -80], ld: [10, -86], be: [30, 40], bd: [30, 40], inc, cab: 8 };
    const m1 = at(-0.7, 1.12);
    const m2 = at(0.6, 1.14);
    o.push(...figura(X, p.y, p.h, pose, { ...p.r, rosto: 1, vento: 0.6 * sopro(t, X), pegaE: [m1[0], m1[1], -1], pegaD: [m2[0], m2[1], -1] }));
    const b = baldeM(x, y, s, ang, { agua: cheio ? 1 : 0, alca: 0, t });
    // (o que está debaixo da água não se vê: ela tapa)
    if (mer > 0.1 && sob < 0.2) { const ny = Y3 + 2.2; b.push({ f: [[x - s, ny], [x + s, ny], [x + s, ny + s * 1.6], [x - s, ny + s * 1.6]], k: 0 }, { p: roda(x, ny, 0.62 * s, 16, 0.16 * s), e: 0.5, t: 3 }); }
    o.push(...b, ...dedos(m1, 8, p.h), ...dedos(m2, -8, p.h));
    if (sob > 0.02 && t < p.ped + 1.1) o.push(...escorre(x, y, s, ang, sob < 0.6 ? Y3 + 2 : 23.4, t, Math.round(X), 1 - 0.7 * de(t, p.ped, p.ped + 1)));
    const esp = (d: number) => o.map((v) => (d > 0 ? v : v));
    g.push({ i: esp(p.l), ferve: 2 }, { i: [...ondas3(wx, Y3 + 2.4, t, p.ent, 0.5 * s), ...ondas3(wx, Y3 + 2.4, t, p.sai, 0.5 * s)] });
  }
  // ── a laje de cá, e ela ── (a mesma laje do último plano)
  const la: VItem[] = [];
  const topo = [[-8, 47], [36, 47], [41, 41.4], [-8, 41.4]];
  const lado = [[36, 47], [41, 41.4], [41, 47], [36, 54]];
  const fr = [[-8, 47], [36, 47], [36, 54], [-8, 54]];
  la.push({ f: topo, k: 0 }, { f: topo, k: 0.5, t: 0 }, { f: fr, k: 0 }, { f: fr, k: 0.22, t: 5 }, { f: lado, k: 0 }, { f: lado, k: 0.12, t: 5 });
  for (const x of [7, 21]) la.push({ p: [[x, 47], [x + 2.6, 41.4]], apaga: true, fino: true }, { p: [[x, 47], [x, 54]], fino: true, t: 5 });
  la.push({ p: Array.from({ length: 27 }, (_, k) => [-7 + k * 1.64, k % 2 ? 48.2 : 49.7]), fino: true, t: 1 }, { p: [[-8, 47], [36, 47], [41, 41.4], [-8, 41.4]], e: 0.6 }, { p: [[36, 47], [36, 54]], e: 0.6 }, { p: [[41, 41.4], [41, 47]], e: 0.5 }, { p: Array.from({ length: 16 }, (_, k) => [-8 + k * 2.95, 54 + 0.24 * Math.sin(k * 2 + t * 4)]), c: true, t: 1 }, { p: [[36, 54], [38.6, 50.4 + 0.24 * Math.sin(t * 4)], [41, 47]], c: true, t: 1 });
  g.push({ i: la, ferve: 0 });
  const h = 37;
  const s = 0.235 * h;
  const E = 2.15; // (entra)
  const S = 2.6; // (ela o puxa)
  const P = 3.4; // (na pedra)
  const WX = 47;
  const WY = 45.6;
  const des = de(t, E - 0.5, E);
  const sob = cl((t - S) / 0.6);
  const pou = de(t, S + 0.5, P);
  // (duas braçadas na corda: a cada uma, sobe um pouco)
  const br = 0.5 * de(sob, 0, 0.45) + 0.5 * de(sob, 0.55, 1);
  const bx = mix(mix(mix(29, WX, des), WX - 2, br), 28.6, pou);
  const by = mix(mix(mix(30, WY + 1.4, des), 32.4, br), 46.4 - 0.5 * s, pou) - 4 * Math.sin(pou * Math.PI);
  const ang = mix(0, 30, de(t, E - 0.1, E + 0.1) * (1 - de(t, E + 0.15, S))) + 5 * Math.sin(t * 9) * br * (1 - pou);
  const at = noBalde(bx, by, s, ang);
  const cheio = t > E + 0.1;
  const no = at(0, 1.72); // (o alto da alça, onde a corda está amarrada)
  // a corda: das mãos dela até a alça; o resto, em voltas na laje
  const X = 18;
  const mp = [mix(mix(29, 34.6, des), 28.8, pou), mix(mix(24, 27, des), 27.6, pou)]; // (as mãos, uma por cima da outra)
  const alt = (f: number) => 2.4 * Math.sin((sob * 2 + f) * Math.PI) * (sob > 0 && sob < 1 ? 1 : 0);
  const d0 = Math.hypot(no[0] - mp[0], no[1] - mp[1]) || 1;
  const naCorda = (d: number) => [mp[0] + ((no[0] - mp[0]) / d0) * d, mp[1] + ((no[1] - mp[1]) / d0) * d];
  const mE = naCorda(-0.6 + alt(0));
  const mD = naCorda(Math.min(3.2, d0 * 0.7) + alt(1));
  const inc = mix(mix(8, 27, des), 7, br) + 5 * Math.sin(sob * 2 * Math.PI) * (sob < 1 ? 1 : 0);
  const pose: Pose = { le: [18, -82], ld: [6, -88], be: [40, 60], bd: [44, 66], inc: mix(inc, 15, pou), cab: 10 };
  const el = figura(X, 45.4, h, pose, { ...DA_TRANCA, rosto: 1, vento: 0.5 * sopro(t, 20), pegaE: [mE[0], mE[1], -1], pegaD: [mD[0], mD[1], -1] });
  const b = baldeM(bx, by, s, ang, { remendo: true, agua: cheio ? 1 : 0, alca: 1, t });
  if (t > E - 0.12 && br < 0.16) { const ny = WY - 0.6; b.push({ f: [[bx - s, ny], [bx + s, ny], [bx + s, ny + s * 1.7], [bx - s, ny + s * 1.7]], k: 0 }, { p: roda(bx, ny, 0.66 * s, 18, 0.18 * s), e: 0.55, t: 3 }); }
  const cp = [[mE[0] - 1.4, mE[1] + 4 + pou * 2], mE, mD, no];
  const corda: VItem[] = [{ p: [[8, 45.6], [14, 46.4], [21, 45.8], [24, 44.2], [mE[0] - 2.4, mE[1] + 10], ...cp], c: true, e: 1.2, apaga: true }, { p: [[8, 45.6], [14, 46.4], [21, 45.8], [24, 44.2], [mE[0] - 2.4, mE[1] + 10], ...cp], c: true, e: 0.6 }];
  const fim: VItem[] = [];
  if (br > 0.1 && t < P) fim.push(...escorre(bx, by, s, ang, pou > 0.5 ? 46.6 : WY, t, 9));
  // (na pedra: transborda, escorre pelas tábuas, pela laje, até a água)
  if (t > P - 0.05) {
    const u = de(t, P, P + 0.5);
    const at2 = noBalde(28.6, 46.4 - 0.5 * s, s, 0);
    for (const [a, k] of [[-0.9, 0], [-0.45, 1], [0.2, 2], [0.7, 3], [0.97, 4]]) { const p0 = at2(a, 0.98); const p1 = at2(a * 0.94, mix(0.98, -0.12 * Math.sqrt(1 - a * a * 0.9), u)); fim.push({ p: [p0, [(p0[0] + p1[0]) / 2 + 0.25 * Math.sin(t * 17 + k), (p0[1] + p1[1]) / 2], p1], c: true, e: 0.55, t: 3 }); }
    const w = de(t, P + 0.2, P + 0.9);
    if (w > 0) { const f = [[24, 46.4], [28, 45.4], [34, 45.8], [mix(33, 37.6, w), 46], [mix(32, 36, w), 47], [28, 47], [24, 47]]; fim.push({ f, k: 0 }, { f, k: 0.2, t: 1 }, { p: [...f, f[0]], c: true, fino: true, t: 3 }); if (w > 0.8) for (const x of [35.6, 33.4]) fim.push({ p: [[x, 47], [x + 0.2, 50 + 0.3 * Math.sin(t * 19)], [x, 53.8]], c: true, fino: x < 35, e: 0.5, t: 3 }); }
    for (let k = 0; k < 10; k++) { const v = (t * 2.2 + hash(k, 41)) % 1; const l = k % 2 ? 1 : -1; const a = (q2: number) => [28.6 + l * (0.42 * s + 3.4 * hash(k, 42) * q2), 46.4 - s + 1 - 6 * q2 * (1 - q2) + 6 * q2 * q2]; if (t < P + 0.7) fim.push({ p: [a(Math.max(0, v - 0.12)), a(v)], fino: true, t: 3 }); }
  }
  g.push({ i: ondas3(WX, WY, t, E, 0.5 * s) }, { i: [...el, ...corda, ...b, ...dedos(mE, 60, h), ...dedos(mD, 60, h)], ferve: 2 }, { i: [...ondas3(WX - 1, WY, t, S + 0.12, 0.5 * s), ...fim] }, { i: graosNoAr(t, 70, -9, 20) });
  return { g, dia: 0.3, escuro: 0.05 };
};

// ══ 4 · A FILA ══ ombro a ombro. O balde do remendo anda de mão em mão, da esquerda para a direita, um compasso por pessoa; a câmera anda com ele
// (a da trança e o da manta são um só cada: mais adiante na fila, outros no lugar deles)
const DE_FORA: Record<number, Roupa> = { 0: { saia: 0.22, listras: 3, cabelo: 'pano', cheio: 0.68 }, 3: { saia: 0.11, listras: 3, cabelo: 'curto', cheio: 0.35 }, 4: { saia: 0.13, listras: 1, cabelo: 'curto', barba: true, cheio: 0.55 } };
const S4 = 18.6;
const P4 = 0.75;
export const aFila = (t: number): VCena => {
  const u = t / P4;
  const uu = (v: number) => v + 0.055 * Math.sin(v * 2 * Math.PI); // (mais devagar quando muda de mãos)
  const cam = S4 * u - 57;
  const c = cidadeDia(t + 30, { p: [-3 + t * 1.1, 3.4, 75.5], yaw: -8, pitch: 7, f: 46 }, { so: true, semFumaca: true, casa: () => [], ceu: nuvens(t + 20) }).cena;
  c.g.push({ i: [], nev: [po(t, [{ l: 170, v: [-4, 0.6], g: 0.33, s: 12, lisa: true, d: (x) => 0.12 + 1.1 * cl((x - 56) / 46) }, { l: 140, v: [-8, 1], g: 0.34, s: 3, d: (x, y) => 0.34 + 0.95 * cl((x - 58) / 50) + 0.1 * cl((y - 30) / 12) }, { l: 70, v: [-13, 1.4], g: 0.42, s: 6, d: (x) => 0.05 + 1.1 * cl((x - 76) / 36) }])] });
  const ch: VItem[] = [{ f: [[-6, 46], [126, 46], [126, 64], [-6, 64]], k: 0 }, { f: [[-6, 46], [126, 46], [126, 64], [-6, 64]], k: 0.2, t: 5 }, { p: [[-6, 46], [126, 46]], fino: true, t: 5 }];
  for (let k = 0; k < 46; k++) { const x = ((((hash(k, 31) * 150 - cam) % 150) + 150) % 150) - 14; const y = 47.4 + 11 * hash(k, 32); ch.push({ p: [[x, y], [x + 2 + 3 * hash(k, 33), y + 0.1]], fino: true, t: k % 3 ? 5 : 4 }); }
  const tr: VItem[] = [];
  const fr: VItem[] = [];
  const bs: VItem[] = [];
  const Y = 55;
  const k0 = Math.floor((cam - 12) / S4);
  for (let k = k0; k <= k0 + 8; k++) {
    const x = k * S4 - cam;
    if (x < -14 || x > 134) continue;
    const n = ((k % 9) + 9) % 9;
    const h = ALTO4[n];
    // a fase: −0,5..0,5 = com o balde; 0,5..1,5 = volta, de mãos vazias
    const f = ((((u - k + 0.5) % 2) + 2) % 2) - 0.5;
    const tem = f <= 0.5;
    const a = tem ? uu(f) : 1 - uu(f - 1) - 0; // (−0,5..0,5, para a direita, em passos da fila)
    const d = tem ? a : 1 - (f - 0) + 0.055 * Math.sin((f - 1) * 2 * Math.PI) * -1;
    const lado = cl(d * 2, -1, 1);
    const s = 7.9;
    const bx = x + d * S4;
    const by = 36.4 + 0.9 * Math.cos(d * Math.PI) + (tem ? 0 : 2.6 * Math.cos(d * Math.PI));
    const at = noBalde(bx, by, s, tem ? 6 * Math.sin(d * 5) : 0);
    // (quem dá segura por baixo; quem recebe, por cima)
    const v = tem ? mix(0.66, 0.24, cl(d + 0.5)) : 0.3;
    const w = tem ? 0.97 : 1.05;
    const mE = at(-w, v);
    const mD = at(w, v);
    const pose: Pose = { ...EM_PE, le: [-15 + 5 * lado, -4], ld: [15 + 5 * lado, 4], inc: 11 * lado, cab: 3 * lado };
    const fig = figura(x + 1.2 * lado, Y - 0.5 * (n % 2), h, pose, { ...(k > 8 || k < 0 ? DE_FORA[n] ?? FILA[n] : FILA[n]), rosto: d < -0.17 ? -1 : d > 0.17 ? 1 : 0, vento: -0.1 * lado + 0.6 * sopro(t, x), pegaE: [mE[0], mE[1], 1], pegaD: [mD[0], mD[1], -1] });
    ch.push(...sombraNoChao(x, Y - 0.5 * (n % 2), h * 0.6));
    (tem ? fr : tr).push(...fig);
    if (tem) { bs.push(...baldeM(bx, by, s, 6 * Math.sin(d * 5), { agua: 1, remendo: k === Math.round(u) && Math.abs(k * S4 + d * S4 - S4 * uu(u)) < 2, t }), ...dedos(mE, 78, h), ...dedos(mD, -78, h)); if (Math.abs(d) > 0.34) for (let m = 0; m < 3; m++) { const z = (t * 2.4 + m * 0.37) % 1; bs.push({ p: [[bx + (m - 1) * 2.4, by + 0.5 * s + z * z * 16], [bx + (m - 1) * 2.4, by + 0.5 * s + z * z * 16 + 1.2]], fino: true, t: 3 }); } }
  }
  c.g.push({ i: ch, ferve: 0 }, { i: tr, ferve: 2 }, { i: fr, ferve: 2 }, { i: bs, ferve: 2 }, { i: graosNoAr(t, 70, -12, 3) });
  return { ...c, dia: 0.5 };
};

// ══ 10 · A FILA, VOLTANDO ══ o mesmo lugar, de dia, para o outro lado. Cada um com o seu balde, cheio. O pó assentou nos telhados e nos ombros. No fim da rua a Casa,
// inteira à vista, sem nada. Ninguém olha para ninguém
export const aFilaVolta = (t: number): VCena => {
  const c = cidadeDia(t + 90, { p: [-0.9 - t * 0.5, 3.4, 75.5], yaw: -8, pitch: 7, f: 46 }, { so: true, semFumaca: true, casa: (R) => casaDado3d(R, { dano: 1, claro: true }), ceu: nuvens(t + 60) }).cena;
  const ch: VItem[] = [{ f: [[-6, 46], [126, 46], [126, 64], [-6, 64]], k: 0 }, { f: [[-6, 46], [126, 46], [126, 64], [-6, 64]], k: 0.3, t: 5 }, { p: [[-6, 46], [126, 46]], fino: true, t: 5 }];
  const cam = -t * 3;
  for (let k = 0; k < 60; k++) { const x = ((((hash(k, 31) * 150 - cam) % 150) + 150) % 150) - 14; const y = 47.4 + 11 * hash(k, 32); ch.push({ p: [[x, y], [x + 1.4 + 3 * hash(k, 33), y + 0.1]], fino: true, t: k % 3 ? 5 : 1 }); }
  const ge: VItem[] = [];
  const V = 8.6;
  // (a ordem de volta: o da manta vai na frente; a da trança, com o balde do remendo, no meio)
  const ORD = [6, 8, 4, 3, 0, 5, 1, 7, 2];
  ORD.forEach((n, j) => {
    const h = ALTO4[n];
    const x = 4 + j * 19.4 - V * t + 1.2 * Math.sin(j * 2.1);
    if (x < -16 || x > 136) return;
    const y = 55 - 0.6 * (j % 2);
    const pas = 0.36 * h; // (o passo: o pé não escorrega)
    const fase = ((V * t) / pas) * (Math.PI / 2) + j * 1.9;
    ch.push(...sombraNoChao(x, y, h * 0.6));
    const b = comBalde(x, y, h, fase, -1, { ...FILA[n] }, { rem: n === 0, t: t + j, cab: 9 + 3 * (j % 3), vento: 0.12, corre: -0.35 });
    ge.push(...b);
    // (o pó nos ombros)
    const inc = -0.03 * h;
    for (let k = 0; k < 12; k++) { const a = hash(k, j + 70) - 0.5; const o = [x + inc + a * 0.2 * h, y - 0.785 * h + 0.24 * Math.abs(a) * 0.2 * h + 0.2 * Math.sin(fase * 2)]; ge.push({ dot: [o[0], o[1], 0.22], t: 9 }); }
  });
  c.g.push({ i: ch, ferve: 0 }, { i: ge, ferve: 2 });
  return { ...c, dia: 1 };
};

// ══ 5 · A SUBIDA ══ do lado da Casa, do alto. Clareia. A cidade lá embaixo, coberta de pó. Uma linha de gente com baldes vem subindo, na nossa direção; os da frente começam a correr
// o caminho, no desenho: [x, y, a altura de uma pessoa ali]; vem da cidade, dá duas voltas na encosta e passa por nós
const CAM5 = [[2, 30.4, 1.9], [24, 31, 2.3], [50, 31.8, 2.9], [78, 33.2, 3.8], [97, 36.4, 5.2], [88, 41, 7.4], [62, 43.6, 9], [36, 46, 10.8], [26, 50.6, 13.6], [44, 56, 17], [66, 63, 22], [80, 78, 31]];
const em5 = (w: number): [number, number, number] => { const n = CAM5.length - 1; const v = cl(w, 0, n - 1e-4); const k = Math.floor(v); const f = v - k; const P = (m: number) => CAM5[cl(m, 0, n)]; const c = (j: number) => 0.5 * (2 * P(k)[j] + (P(k + 1)[j] - P(k - 1)[j]) * f + (2 * P(k - 1)[j] - 5 * P(k)[j] + 4 * P(k + 1)[j] - P(k + 2)[j]) * f * f + (3 * P(k)[j] - P(k - 1)[j] - 3 * P(k + 1)[j] + P(k + 2)[j]) * f ** 3); return [c(0), c(1), c(2)]; };
// (o andado, em alturas de gente: quem está longe anda menos no desenho)
const AND5: number[] = (() => { const o = [0]; let p = em5(0); for (let k = 1; k <= 440; k++) { const q = em5(k / 40); o.push(o[k - 1] + Math.hypot(q[0] - p[0], (q[1] - p[1]) * 1.5) / q[2]); p = q; } return o; })();
const lugar5 = (s: number, d = 0): [number, number, number] => { let k = 0; while (k < 439 && AND5[k + 1] < s) k++; const [x, y, h] = em5((k + cl((s - AND5[k]) / (AND5[k + 1] - AND5[k] || 1))) / 40); return [x + d * h * 0.3, y + d * h * 0.12, h]; };
const FRENTE5 = AND5[322]; // (onde vai o primeiro, no começo)
// quem vem de frente, com o balde do lado
const vem = (x: number, y: number, h: number, fase: number, r: Roupa, corre: number, l: 1 | -1, o: { rem?: boolean; t: number }): VItem[] => {
  const a = andando(fase, 1, corre);
  const f = 0.34;
  const p: Pose = { le: [-4 + a.le[0] * f, a.le[1] * f], ld: [4 + a.ld[0] * f, a.ld[1] * f], be: [-22, -12 - 24 * corre], bd: [22, 12 + 24 * corre], inc: 2 * Math.sin(fase) - 3 * l, cab: 0 };
  const yy = y - 0.02 * h * Math.abs(Math.sin(fase));
  const bal = Math.sin(fase * 2) * (1 + 1.6 * corre);
  const m = [x + l * 0.2 * h + 0.006 * h * bal, yy - (0.44 + 0.012 * Math.cos(fase * 2)) * h];
  const s = 0.235 * h;
  const ang = 4 * bal;
  const b = [m[0] - Math.sin((ang * Math.PI) / 180) * 1.12 * s, m[1] + 1.12 * s];
  return [...figura(x, yy, h, p, { ...r, rosto: h > 6 ? 0 : undefined, vento: 0.2 * Math.sin(o.t * 5 + x), pasmo: h > 14 ? 0.35 * corre : 0, ...(l > 0 ? { pegaD: [m[0], m[1], 1] } : { pegaE: [m[0], m[1], -1] }) }), ...(h > 5 ? baldeM(b[0], b[1], s, ang, { agua: 1, alca: 1, remendo: o.rem, t: o.t }) : [{ f: roda(b[0], b[1], 0.42 * s, 6), k: 0.9 } as VItem]), ...(h > 13 ? dedos(m, 0, h) : [])];
};
export const aSubidaDosBaldes = (t: number): VCena => {
  const g: VGrupo[] = [];
  const R = new Risco({ p: [0, 24, 0], yaw: 0, pitch: -13, f: 100 });
  R.dia = true;
  // ── longe ── o céu que clareia, a serra
  const ce: VItem[] = [...nuvens(t + 12)];
  const lo: VItem[] = [];
  for (const [y0, k, tm, sd] of [[3.4, 0.1, 4, 1], [7, 0.16, 5, 2]] as const) { const p = Array.from({ length: 30 }, (_, m) => [-8 + m * 4.7, y0 + 2.2 * Math.sin(m * 0.7 + sd * 2) + 1.3 * Math.sin(m * 1.7 + sd)]); lo.push({ f: [...p, [130, 40], [-8, 40]], k: 0 }, { f: [...p, [130, 40], [-8, 40]], k, t: tm }, { p, c: true, fino: true, t: tm === 4 ? 5 : 1 }); }
  // ── a cidade, vista de cima ──
  const q = rnd(515);
  for (let z = 92; z < 270; z += 7.5 + (z - 92) * 0.035)
    for (let x = -0.62 * z; x < 0.62 * z; x += 7 + 5 * q()) {
      if (Math.abs(x - (4 + (z - 92) * 0.1)) < 4) continue; // (a rua, e o canal no meio dela)
      const w = 5 + 3 * q();
      const h = 3 + 6.5 * q() ** 2;
      const d = 5 + 2 * q();
      const i = R.caixa(x, 0, z, x + w, h, z + d, { fr: 0.12 });
      for (let k = 0; k < 3; k++) { const a = x + w * (0.2 + 0.28 * k); const y = h * 0.55; i.push(...R.f([[a, y - 0.5, z], [a, y + 0.6, z], [a + 0.8, y + 0.6, z], [a + 0.8, y - 0.5, z]], 0)); }
      R.bota(z - 0.01 * x, noTom(i, z > 190 ? 4 : z > 125 ? 5 : 1), true);
    }
  R.o.sort((a, b) => b.d - a.d);
  const ci: VItem[] = [...R.f([[-220, 0, 84], [220, 0, 84], [220, 0, 300], [-220, 0, 300]], 0), ...R.f([[-220, 0, 84], [220, 0, 84], [220, 0, 300], [-220, 0, 300]], 0.14, 4), ...R.o.flatMap((o) => o.i)];
  g.push({ i: ce, ferve: 3, t: 0 }, { i: lo, ferve: 0 }, { i: ci, ferve: 0 });
  // ── o pó, deitado em cima dela ──
  const baixa = (y: number) => cl((y - 5) / 8) * cl((38 - y) / 7);
  g.push({ i: [], nev: [po(t, [{ l: 120, v: [2.4, 0.3], g: 0.36, s: 1, a: 3.2, d: (_x, y) => 0.6 * baixa(y) }, { l: 170, v: [1, 0.2], g: 0.3, s: 12, a: 3, lisa: true, d: (_x, y) => 0.4 * baixa(y) }, { l: 62, v: [4.4, 0.4], g: 0.46, s: 4, a: 3, d: (_x, y) => 0.4 * baixa(y) * cl((y - 9) / 9) }])] });
  // ── a encosta ── por onde sobem
  const en: VItem[] = [];
  const bo = Array.from({ length: 28 }, (_, k) => { const x = -8 + k * 5.1; return [x, 29.2 + 0.7 * Math.sin(k * 0.55 + 1) + 0.0009 * (x - 60) ** 2 * (x > 60 ? 1 : 0.1) + 0.4 * Math.sin(k * 2.3)]; });
  const fe = [...bo, [132, 66], [-8, 66]];
  en.push({ f: fe, k: 0 }, { f: fe, k: 0.17, t: 5 }, { p: bo, c: true, e: 0.45, t: 1 });
  const lados: number[][][] = [[], []];
  for (let k = 0; k <= 108; k++) { const [x, y, e] = em5(k / 10); const [x2, y2] = em5(k / 10 + 0.05); const dx = x2 - x; const dy = (y2 - y) * 2.4; const n = Math.hypot(dx, dy) || 1; const l = 0.36 * e; lados[0].push([x - (dy / n) * l, y + ((dx / n) * l) / 2.4]); lados[1].push([x + (dy / n) * l, y - ((dx / n) * l) / 2.4]); }
  for (let k = 0; k < 108; k++) en.push({ f: [lados[0][k], lados[0][k + 1], lados[1][k + 1], lados[1][k]], k: 0.4, t: 0, v: true });
  // (as dobras da encosta)
  for (const [y0, a] of [[38, 1], [47, 1.8], [54, 2.6]]) en.push({ p: Array.from({ length: 28 }, (_, k) => [-8 + k * 5.1, y0 + a * Math.sin(k * 0.42 + y0) + 0.4 * Math.sin(k * 1.9)]).filter((_, k) => k % 9 < 6), fino: true, c: true, t: 4 });
  const q2 = rnd(92);
  for (let k = 0; k < 90; k++) { const u = q2(); const y = 36 + 24 * u; const x = -6 + 132 * q2(); const l = 0.6 + 2.6 * u; if (k % 3) en.push({ p: [[x - l * 0.5, y - l * 0.7], [x, y], [x + l * 0.2, y - l]], fino: true, t: u > 0.5 ? 1 : 5 }, { p: [[x, y], [x + l * 0.7, y - l * 0.6]], fino: true, t: 5 }); else { const f = [[x - l, y], [x - l * 0.7, y - l * 0.7], [x + l * 0.3, y - l * 0.85], [x + l, y]]; en.push({ f, k: 0 }, { f, k: 0.4, t: 5 }, { p: f, fino: true, t: 1 }); } }
  g.push({ i: en, ferve: 0 });
  // ── eles ── uma linha comprida
  const ge: { z: number; i: VItem[] }[] = [];
  for (let k = 0; k < 54; k++) {
    // (os da frente disparam, um depois do outro, a partir dos 2,2)
    const at0 = 2.2 + 0.17 * k;
    const cor = k < 8 ? de(t, at0, at0 + 0.4) : 0;
    const ex = k < 8 ? Math.max(0, t - at0 - 0.15) : 0;
    const w = FRENTE5 - k * 0.66 - 0.3 * hash(k, 50) + t * 0.42 + 1.05 * ex;
    if (w < 0.2 || w > AND5[438]) continue;
    const d = (hash(k, 51) - 0.5) * 0.9 + (k < 8 ? [1.6, -2.1, 0.4, 1.9, -1.2, 0.8, -1, 0.5][k] * cl(ex) : 0);
    const [x, y, h0] = lugar5(w, d);
    const h = h0 * (0.95 + 0.1 * hash(k, 52));
    const n = (k * 4 + 1) % 9;
    const r = k === 1 ? DA_MANTA : k === 2 ? DA_TRANCA : n === 0 || n === 4 ? FILA[n + 1] : FILA[n];
    const i = vem(x, y, h, t * 4.6 + ex * 6 + k * 2.3, r, cor, k % 2 ? 1 : -1, { rem: k === 2, t });
    ge.push({ z: -y, i: h < 10 ? noTom(i, h < 5 ? 5 : 1) : [{ f: roda(x, y, 0.17 * h, 12, 0.03 * h), k: 0.6, x: true }, ...i] });
  }
  ge.sort((a, b) => b.z - a.z);
  g.push({ i: ge.flatMap((v) => v.i), ferve: 2 });
  g.push({ i: [], nev: [po(t, [{ l: 150, v: [9, 2.4], g: 0.46, s: 9, d: (x, y) => 0.3 * cl((Math.abs(x - 60) - 34) / 26) * cl((y - 34) / 8) }])] }, { i: graosNoAr(t, 60, 6, 8) });
  return { g, dia: mix(0.45, 0.85, de(t, 0, 3.6)), escuro: 0 };
};
