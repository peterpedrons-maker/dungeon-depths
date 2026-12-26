// A 4ª HISTÓRIA DO CONTADOR (cap. 6; docs/cap6/historia4.md): o plano 12. O da manta empurra o dado pela laje até à cabeceira, tira as mãos, e espera, a olhar para lá. Ninguém o pega.
// Atrás dele, na parede, o ponto desce para o meio do risco; cai pó no ombro dele; o dado não se mexeu. A cabeceira da mesa está cortada pela borda do quadro: quem devia jogar
// nunca se vê (nem a mão, nem a sombra).
import { hash, rnd } from '../../scene/chalkdraw';
import { HISTORIA4_PAREDE } from '../../story/c6contador';
import { DA_MANTA } from './baldes';
import { cidade3d } from './cidadeviva';
import { sopro } from './diaviva';
import { ceu, nuvens } from './estrelaviva';
import { vez } from './maoviva';
import { baque, capa, frase, muro, onde, poDeGiz } from './perguntar';
import { dado, gx, gy, junta } from './pecasvivas';
import { cl, congela, de, EM_PE, figura, mix, roda, suave, type Pose, type Roupa, type VCena, type VGrupo, type VItem } from './vivo';

export const T12J = { pega: 0.35, empurra: 0.8, chega: 2.2, tira: 2.3, espera: 2.85, desce: 4.6, dado: 5.2, ombro: 5.8, viu: 6.62 };

// ══ A MESA ══ a da laje da 1ª história (casafeita.ts, plano 4), do mesmo lado, vista um pouco mais de longe; a cabeceira fica para a direita, fora do quadro. A unidade é meia aresta do dado
export const V12 = junta(gx(33), gy(-27));
const S12 = 4.2;
const X0 = -8.6;
const Z0 = -3.1;
const FIM = 7; // (até onde ele empurra o dado)
// (`S` = o tamanho; `O` = onde fica o meio dela: a mesma mesa nos planos 2 e 6, mais perto, e no 12)
export const mesaDe = (S: number, O: [number, number]) => {
  const at = (x: number, y: number, z: number): number[] => { const q = vez(V12, [x, y - 1, z]); const f = 1 / (1 - q[2] * 0.012); return [O[0] + q[0] * S * f, O[1] - q[1] * S * f]; };
  const BE = [at(X0, 0, Z0), at(26, 0, Z0)]; // (a beira de lá: atrás dela, ele)
  const beira = (x: number) => mix(BE[0][1], BE[1][1], (x - BE[0][0]) / (BE[1][0] - BE[0][0]));
  const laje = (dx: number, sombra = true): VItem[] => {
    const m: VItem[] = [];
    const top = [at(X0, 0, Z0), at(26, 0, Z0), at(26, 0, 10), at(X0, 0, 10)];
    const esp = [at(X0, 0, Z0), at(X0, 0, 10), at(X0, -1.7, 10), at(X0, -1.7, Z0)];
    const pe = [at(X0 + 0.9, -1.7, Z0 + 1.4), at(X0 + 0.9, -1.7, 10), at(X0 + 0.9, -9, 10), at(X0 + 0.9, -9, Z0 + 1.4)];
    m.push({ f: pe, k: 0 }, { f: pe, k: 0.1, t: 5 }, { p: [pe[1], pe[0], pe[3]], e: 0.5, t: 5 }, { f: esp, k: 0 }, { f: esp, k: 0.2, t: 5 }, { p: [esp[1], esp[2]], t: 5 }, { p: [at(X0, -1.7, 10), at(X0, -1.7, Z0)], e: 0.5, t: 1 }, { f: top, k: 0 }, { f: top, k: 0.36, t: 5 }, { p: [top[1], top[0], top[3]], e: 0.9 });
    m.push({ p: Array.from({ length: 80 }, (_, n) => at(X0 + 0.55 + n * 0.44, 0, Z0 + (n % 2 ? 0.82 : 0.32))), t: 1 }, { p: [at(X0 + 1, 0, Z0 + 1.06), at(26, 0, Z0 + 1.06)], fino: true, t: 1 });
    m.push({ p: Array.from({ length: 31 }, (_, n) => at(X0 + (n % 2 ? 0.82 : 0.32), 0, Z0 + 0.55 + n * 0.44)), t: 1 }, { p: [at(X0 + 1.06, 0, Z0 + 1), at(X0 + 1.06, 0, 10)], fino: true, t: 1 });
    const q = rnd(404);
    for (let n = 0; n < 70; n++) { const a = X0 + 1.4 + q() * 26; const b = Z0 + 1.4 + q() * 9; const l = (q() - 0.5) * 0.9; m.push({ p: [at(a, 0, b), at(a + 0.5 * q(), 0, b + l)], fino: true, t: n % 3 ? 4 : 0 }); }
    // (o círculo onde se joga: o dado sai de dentro dele, e fica um risco no pó por onde passou)
    const circ = (r: number) => Array.from({ length: 37 }, (_, n) => at(0.2 + Math.cos((n / 36) * 6.2832) * r, 0, 0.4 + Math.sin((n / 36) * 6.2832) * r));
    m.push({ p: circ(3.1), e: 0.45, t: 0 }, { p: circ(2.82), fino: true, t: 0 });
    if (dx > 0.1) { const f = [at(-0.9, 0, 0.8), at(dx - 0.9, 0, 0.8), at(dx - 0.9, 0, -0.8), at(-0.9, 0, -0.8)]; m.push({ f, k: 0.42, x: true }); for (const z of [0.85, -0.85]) m.push({ p: [at(-0.9, 0, z), at(dx - 1, 0, z)], fino: true, t: 1 }); }
    // (a sombra curta do dado, na laje)
    const so = [[dx - 1, 1.05], [dx + 1, 1.05], [dx + 2.5, 0.5], [dx + 2.5, -1.2], [dx + 1, -1.05]].map(([a, b]) => at(a, 0, b));
    if (sombra) m.push({ f: so, k: 0.85, x: true });
    return m;
  };
  // só o que está do lado de cá da beira da laje (as mãos por cima dela)
  const naLaje = (i: VItem[]): VItem[] => {
    const d = (p: number[]) => p[1] - beira(p[0]);
    const corta = (a: number[], b: number[]) => { const u = d(a) / (d(a) - d(b)); return [mix(a[0], b[0], u), mix(a[1], b[1], u)]; };
    return i.flatMap((q): VItem[] => {
      if ('f' in q) { const o: number[][] = []; q.f.forEach((a, k) => { const b = q.f[(k + 1) % q.f.length]; if (d(a) >= 0) o.push(a); if (d(a) >= 0 !== d(b) >= 0) o.push(corta(a, b)); }); return o.length > 2 ? [{ ...q, f: o }] : []; }
      if ('p' in q) { const o: VItem[] = []; let l: number[][] = []; q.p.forEach((a, k) => { const b = q.p[k + 1]; if (d(a) >= 0) l.push(a); if (b && d(a) >= 0 !== d(b) >= 0) { l.push(corta(a, b)); if (d(a) >= 0) { if (l.length > 1) o.push({ ...q, p: l }); l = []; } } }); if (l.length > 1) o.push({ ...q, p: l }); return o; }
      return 'dot' in q && d(q.dot) < 0 ? [] : [q];
    });
  };

  // (o contorno escuro à volta do dado: o braço claro por trás dele não se cola à face de cima)
  const rodaD = (dx: number): VItem => {
    const c = [-1, 1].flatMap((a) => [0, 2].flatMap((b) => [-1, 1].map((d) => at(dx + a, b, d)))).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const meia = (q: number[][]) => { const o: number[][] = []; for (const p of q) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop(); o.push(p); } return o.slice(0, -1); };
    const f = [...meia(c), ...meia([...c].reverse())];
    const m = [0, 1].map((k) => f.reduce((a, p) => a + p[k], 0) / f.length);
    return { f: f.map((p) => { const l = Math.hypot(p[0] - m[0], p[1] - m[1]); return p.map((v, k) => v + ((v - m[k]) / l) * 0.62); }), k: 0 };
  };
  return { at, beira, laje, naLaje, roda: rodaD };
};
const { at, beira, laje: laje12, naLaje: naLaje12, roda: roda12 } = mesaDe(S12, [51, 41]);

// ══ A PAREDE, atrás dele ══ o fim da frase: a marca grande, por cima do ombro
const U12 = 7;
const Y12 = 11.6;
const PM = onde(HISTORIA4_PAREDE.fim, U12);
const XM = 44; // (o meio da marca)
const MN = PM.x.length - 1;
const PE12 = 31;
const fundo12 = (): VGrupo[] => {
  const c = cidade3d(230, { p: [-2, 2.4, 2], yaw: -9, pitch: -11, f: 62 }, -99, { so: true, semMesa: true, casa: () => [], semFumaca: true }).cena.g.slice(1);
  const mu = muro({ x0: -8, x1: 84, y0: -3, y1: PE12, sd: 12, dentes: true, quebra: [[84, -3], [84.6, 1.4], [88.4, 1.6], [88.8, 6.4], [92.6, 6.8], [93, 13], [96.4, 13.4], [97, 21], [99.6, 21.4], [100, PE12]], falhas: [[79.5, 11, 3.4], [92, 27, 3.2], [73, 28.6, 2.2], [21, 28.4, 2.4]], apagadas: [[74, 20, 22, 9], [16, 23.6, 30, 4]] });
  const ch: VItem[] = [{ f: [[-8, PE12], [128, PE12], [128, 64], [-8, 64]], k: 0 }, { f: [[-8, PE12], [128, PE12], [128, 64], [-8, 64]], k: 0.17, t: 5 }, { f: [[-8, PE12], [100, PE12], [100, PE12 + 1.4], [-8, PE12 + 1.4]], k: 0.7, x: true }];
  for (let k = -4; k < 16; k++) ch.push({ p: [[k * 9, PE12], [60 + (k * 9 - 60) * 1.9, 64]], fino: true, t: 5 });
  for (const y of [33.4, 37, 42.5, 50]) ch.push({ p: [[-8, y], [128, y]], fino: true, t: 5 });
  for (let k = 0; k < 15; k++) { const x = -4 + hash(k, 5) * 104; for (const l of [-1, -0.2, 0.6]) ch.push({ p: [[x, PE12 + 0.3], [x + l, PE12 - 1 - 1.4 * hash(k, l * 10 + 20)]], fino: true, t: 1 }); }
  const be: VItem[] = [{ p: [[84, -3], [84.6, 1.4], [88.4, 1.6], [88.8, 6.4], [92.6, 6.8], [93, 13], [96.4, 13.4], [97, 21], [99.6, 21.4], [100, PE12]], e: 0.5, t: 1 }];
  return [...c, { i: mu, ferve: 0 }, { i: [...capa(-8, 84, -3, 2.6, 12), ...be], ferve: 0 }, { i: ch, ferve: 0 }];
};

// O PÓ NO OMBRO: o giz é claro e a manta também; por isso, por cima dela, ele cai em grãos escuros (a sombra de cada um), e o que assenta é um montinho claro na beira do ombro, contra a
// parede, com o seu escuro à volta. `beiraO` = a linha do ombro
const poNoOmbro = (x: number, beiraO: (x: number) => number, t: number): VItem[] => {
  if (t < 0) return [];
  const o: VItem[] = [];
  const mo = de(t, 0.05, 0.75);
  if (mo > 0.05) {
    // (uma crosta de giz na beira do ombro, aos altos e baixos, sem risco por baixo: pousa NA manta, não é outra peça dela)
    const n = 15;
    const cima = Array.from({ length: n }, (_, k) => { const u = (k / (n - 1)) * 2 - 1; const a = x + u * 4.6; return [a, beiraO(a) + 0.6 - (1.2 + 0.7 * hash(k, 91)) * mo * (1 - Math.abs(u) ** 3)]; });
    const baixo = [...cima].reverse().map(([a]) => [a, beiraO(a) + 1]);
    o.push({ p: cima.map(([a, b]) => [a, b - 0.25]), apaga: true, e: 0.6 }, { f: [...cima, ...baixo], k: 1, t: 3 });
    for (let k = 0; k < 16; k++) { const a = x + (hash(k, 95) - 0.5) * 6; o.push({ f: roda(a, beiraO(a) - 0.2 - 0.9 * mo * hash(k, 96), 0.13, 5), k: 0 }); }
  }
  // (os grãos que escorrem pela manta abaixo, e os que ficam nela)
  for (let k = 0; k < 90; k++) {
    const s = t - 0.8 * hash(k, 41);
    if (s < 0) continue;
    const a = x + (hash(k, 42) - 0.42) * 8;
    const fica = 0.8 + 6.4 * hash(k, 43) ** 1.7;
    const y = beiraO(a) + 0.8 + Math.min(fica, 5 * s + 5 * s * s);
    o.push({ f: roda(a - 0.12 * (y - beiraO(a)), y, 0.14 + 0.14 * hash(k, 44), 5), k: 0 });
  }
  return o;
};

// ══ 12 · NINGUÉM JOGA ══
export const ninguemJoga = (t: number): VCena => {
  const g: VGrupo[] = [{ i: [...ceu(t, { ate: 40, esc: 1.1, anda: 0.3 }), ...nuvens(t + 77)], ferve: 3 }, { i: [], pix: congela('4-12a', fundo12) }];
  // ── a marca ── BOATO; aos 4,6 s o ponto desce o degrau
  const u = cl((t - T12J.desce + 0.17) / 0.17);
  const bt = t - T12J.desce;
  const cai = u ** 1.8 - (bt > 0 ? 0.08 * Math.exp(-bt * 10) * Math.abs(Math.sin(bt * 21)) : 0);
  g.push({ i: [], pix: frase({ ws: HISTORIA4_PAREDE.fim, x: XM - PM.x[MN], y: Y12, u: U12, sem: { [MN]: [4] }, soltos: { [MN]: [{ a: 0, b: -1 + cai, grande: true, rasto: [0, -1, u] }] } }) });
  // ── o dado ── empurrado em três toques; depois, nunca mais
  const toque = (a: number, b: number) => 1 - (1 - cl((t - a) / (b - a))) ** 2.4;
  const an = (toque(0.8, 1.2) + toque(1.28, 1.68) + toque(1.76, T12J.chega)) / 3;
  const dx = FIM * an;
  const [px, py] = at(dx, 1, 0);
  // ── ele ──
  const h = 66;
  const segue = suave((an * 3 - 0.2) / 2.8);
  const lar = de(t, T12J.tira, T12J.espera); // (tira as mãos)
  const esp = de(t, T12J.espera - 0.2, T12J.espera + 0.35);
  const susto = bt > 0.05 ? Math.exp(-(bt - 0.05) * 3.4) * cl((bt - 0.05) / 0.06) : 0;
  const od = de(t, T12J.dado, T12J.dado + 0.35);
  const om = de(t, T12J.ombro, T12J.viu);
  // (a cabeça roda com continuidade: atrás do dado, da esquerda para a direita; e no fim, devagar, por cima do ombro, com um tempo para partir e outro para chegar)
  const yaw = t < T12J.ombro - 0.1 ? mix(-74, 76, de(t, 0.82, 1.56)) : mix(76 - 4 * de(t, T12J.ombro - 0.1, T12J.ombro), -80, om) - 5 * Math.sin(cl((t - T12J.viu) / 0.3) * Math.PI);
  const X = mix(mix(63.4, 66, segue), 63, lar) + 0.25 * Math.sin(t * 1.3);
  const Y = beira(X) - 29.4 + 0.985 * h - 0.5 * susto + 0.4 * od; // (os pés, atrás da mesa)
  // (as mãos: uma na face de trás do dado, a outra no alto dela; depois, na beira da laje)
  const pe = de(t, 0, T12J.pega);
  const ini = [[X - 8, beira(X - 8) + 1.6], [X + 8, beira(X + 8) + 1.6]];
  const nd = [[px - 7, py + 0.4], [px - 3.8, py - 4.6]];
  const beE = [X - 5.6, beira(X - 5.6) + 1.5];
  const beD = [X + 7.4, beira(X + 7.4) + 1.6];
  const arco = Math.sin(lar * Math.PI) * 2.6;
  const mE = [0, 1].map((k) => mix(mix(ini[0][k], nd[0][k], pe), beE[k], lar) - (k ? arco : 0));
  const mD = [0, 1].map((k) => mix(mix(ini[1][k], nd[1][k], pe), beD[k], lar) - (k ? arco * 1.3 : 0));
  const inc = mix(mix(-7, 13, segue) + 2.5 * Math.sin(cl(an * 3 % 1) * Math.PI) * (t < T12J.chega ? 1 : 0), 3.5, lar) + 3 * esp * de(t, 3.2, 3.9) * (1 - de(t, 4.5, 4.7)) - 5 * susto + 2 * od * (1 - om) - 3.5 * om;
  const lado = t > 1.42;
  const antes = t < 1.0;
  // (a cabeça: no dado; depois para a cabeceira, à espera; no toque, encolhe-se; o dado; e devagar, por cima do ombro)
  const cab = mix(-12 + 4 * Math.sin(cl(t / 0.5) * Math.PI), mix(mix(10, -5, de(t, T12J.tira, T12J.espera)), 25, od) - 3 * susto, de(t, 0.82, 1.56)) * (1 - om) + (3 * Math.sin(om * Math.PI) + 11 * om);
  const pose: Pose = { ...EM_PE, inc, cab };
  const r: Roupa = { ...DA_MANTA, mantaCaida: true, cotovelo: true, rosto: lado ? 1 : antes ? -1 : 0, yaw, sobe: t < 2 ? -0.7 : -0.25 * Math.sin(om * Math.PI), vento: 0.25 * sopro(t, X), semPiscar: t > 4.3, pasmo: Math.max(0.7 * susto, 0.5 * de(t, T12J.viu - 0.08, T12J.viu + 0.14)), pegaE: [mE[0], mE[1], -1], pegaD: [mD[0], mD[1], 1] };
  const el = figura(X, Y, h, pose, r);
  const br = naLaje12(figura(X, Y, h, pose, { ...r, soBracos: true }));
  g.push({ i: el, ferve: 2 }, { i: laje12(dx), ferve: 0, treme: 0.05 }, { i: br, ferve: 2 }, { i: [roda12(dx), ...dado(px, py, S12, V12)], ferve: 0, treme: 0.08 });
  // ── o pó ── cai de toda a marca; uma parte fica no ombro dele, a outra passa por trás da mesa
  const ox = X - 6; // (o ombro)
  const oy = Y - 0.79 * h;
  const omb = (x: number) => (x > X - 9.4 && x < X - 2.4 ? oy + 0.12 * (x - X + 4) ** 2 * 0.4 : beira(x) - 0.2);
  const ombro = (a: number) => { const d = X - 4.6 - a; return Y - 0.837 * h + (d > 0 ? 0.36 * d + 0.025 * d * d : 0.25 * d); }; // (a linha do ombro dele)
  const cu = bt - 0.52; // (quando ele chega ao ombro)
  g.push({ i: [
    ...poDeGiz(XM, Y12 + 1.6, bt, { n: 60, w: 3, ate: omb, sd: 121, g: 20 }),
    ...poDeGiz(XM + 9, Y12 + 1.6, bt - 0.02, { n: 90, w: 3.2, ate: omb, sd: 133, g: 20 }),
    ...baque(XM, Y12, bt, 2.8),
    ...baque(ox - 0.8, oy - 0.6, cu, 2.1, 1),
  ] }, { i: poNoOmbro(X - 7, ombro, cu), ferve: 0 });
  return { g };
};
