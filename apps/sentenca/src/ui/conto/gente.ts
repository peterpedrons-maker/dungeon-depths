// A GENTE DO PRÓLOGO (DESIGN.md §263; pedido do Pedro, 22/12: «mais coerentes com uma pessoa humana, deixar de ser só os palitos»). O corpo tem as medidas
// de uma pessoa (umas sete cabeças de altura), braços e pernas que engrossam e afinam, mãos com dedos, pés, pescoço, ombros, a túnica que dobra, e um
// rosto. A POSE continua a mesma de sempre (os ângulos de vivo.ts): só o desenho mudou, então toda a gente de todos os planos melhora junto.
// O segredo do contorno: cada parte é um conjunto de formas que viram UMA (`uniao`: primeiro todas um pouco maiores, claras, e depois todas por dentro), então
// não há risco nas juntas. Também moram aqui quem está de costas, de perto (`costas`), e a MÃO em 3D (`mao3`), com os ossos no lugar.
import { hash, rnd } from '../../scene/chalkdraw';
import { cl, HORA, mix, roda, type P2, type Pose, type Roupa, type VItem, type VTraco } from './vivo';

const G = Math.PI / 180;
const TAU = Math.PI * 2;
export type Forma = (d: number) => number[][]; // uma forma que sabe se inchar `d`

// um tubo por uma linha de pontos, cada um com a sua grossura; as pontas são redondas
export const tubo = (ps: number[][]): Forma => (d) => {
  const n = ps.length;
  const E: number[][] = [];
  const D: number[][] = [];
  let a0 = 0;
  let a1 = 0;
  for (let i = 0; i < n; i++) {
    const p = ps[Math.max(0, i - 1)];
    const q = ps[Math.min(n - 1, i + 1)];
    const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    if (i === 0) a0 = a;
    a1 = a;
    const r = ps[i][2] + d;
    E.push([ps[i][0] - Math.sin(a) * r, ps[i][1] + Math.cos(a) * r]);
    D.push([ps[i][0] + Math.sin(a) * r, ps[i][1] - Math.cos(a) * r]);
  }
  const f = ps[n - 1];
  const c = ps[0];
  const ponta = (x: number, y: number, r: number, a: number) => [1, 2, 3, 4].map((k) => [x + Math.cos(a + Math.PI / 2 - (k / 5) * Math.PI) * r, y + Math.sin(a + Math.PI / 2 - (k / 5) * Math.PI) * r]);
  return [...E, ...ponta(f[0], f[1], f[2] + d, a1), ...D.reverse(), ...ponta(c[0], c[1], c[2] + d, a0 + Math.PI)];
};
// uma forma fechada qualquer; `liso` = as quinas arredondadas
export const chapa = (ps: number[][], liso = 1): Forma => {
  let q = ps;
  for (let k = 0; k < liso; k++) q = q.flatMap((p, i) => { const b = q[(i + 1) % q.length]; return [[mix(p[0], b[0], 0.25), mix(p[1], b[1], 0.25)], [mix(p[0], b[0], 0.75), mix(p[1], b[1], 0.75)]]; });
  let ar = 0;
  for (let i = 0; i < q.length; i++) { const b = q[(i + 1) % q.length]; ar += q[i][0] * b[1] - b[0] * q[i][1]; }
  const s = ar > 0 ? 1 : -1;
  return (d) => (d === 0 ? q : q.map((p, i) => {
    const a = q[(i + q.length - 1) % q.length];
    const b = q[(i + 1) % q.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [p[0] + ((b[1] - a[1]) / L) * d * s, p[1] - ((b[0] - a[0]) / L) * d * s];
  }));
};
// várias formas viram uma só: o vazio em volta, o contorno claro, e o cheio por dentro
export const uniao = (fs: Forma[], o: { k: number; e: number; t?: number; tc?: number; halo?: number }): VItem[] => {
  const h = o.halo ?? o.e * 1.1;
  const i: VItem[] = [];
  for (const f of fs) i.push({ f: f(o.e / 2 + h), k: 0 });
  for (const f of fs) i.push({ f: f(o.e / 2), k: 0.97, t: o.tc });
  for (const f of fs) i.push({ f: f(-o.e / 2), k: o.k, t: o.t });
  return i;
};
// ── UM CORPO É UMA FORMA SÓ ── (Pedro, 22/12: «dá para ver onde começa um membro e termina outro; faça um único bloco»). As partes entram na ordem, da mais
// longe para a mais perto; o contorno claro é o da silhueta INTEIRA; dentro dela cada parte é só o cheio dela, encostado no vizinho, sem emenda. Onde um
// braço passa por cima do corpo, o que o separa é um fio escuro bem fino, que some perto da junta
interface Parte {
  fs: Forma[];
  k: number;
  t?: number;
  dep?: VItem[]; // os detalhes por cima dela
  nos?: number[][]; // [x, y, raio]: perto daqui, sem fio (as juntas)
  mudo?: boolean; // sem fio nenhum
}
const dentroDe = (p: number[], q: number[][]) => {
  let c = false;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > p[1] !== q[j][1] > p[1] && p[0] < ((q[j][0] - q[i][0]) * (p[1] - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) c = !c;
  return c;
};
const corpoSo = (ps: Parte[], e: number, halo: number, fio = true, eFio = 0): VItem[] => {
  const i: VItem[] = [];
  for (const p of ps) for (const f of p.fs) i.push({ f: f(e / 2 + halo), k: 0 });
  for (const p of ps) for (const f of p.fs) i.push({ f: f(e / 2), k: 0.97 });
  const antes: number[][][] = [];
  for (const p of ps) {
    const meus = p.fs.map((f) => f(-e / 2));
    for (const f of meus) i.push({ f, k: p.k, t: p.t });
    if (fio && !p.mudo && antes.length)
      meus.forEach((f, n) => {
        let l: number[][] = [];
        const fecha = () => { if (l.length > 1) i.push({ p: l, apaga: true, fino: eFio < 0.24, e: eFio }); l = []; };
        for (let k = 0; k <= f.length; k++) {
          const q = f[k % f.length];
          const ok = antes.some((a) => dentroDe(q, a)) && !meus.some((m, j) => j !== n && dentroDe(q, m)) && !(p.nos ?? []).some((c) => (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 < c[2] ** 2);
          if (ok) l.push(q);
          else fecha();
        }
        fecha();
      });
    if (p.dep) i.push(...p.dep);
    antes.push(...meus);
  }
  return i;
};
const di = (a: number, l: number): P2 => [Math.sin(a * G) * l, Math.cos(a * G) * l];
const so = (a: number[], b: number[]): P2 => [a[0] + b[0], a[1] + b[1]];
const gira = (q: number[], a: number): P2 => [q[0] * Math.cos(a * G) - q[1] * Math.sin(a * G), q[0] * Math.sin(a * G) + q[1] * Math.cos(a * G)];
// dois ossos até um alvo: devolve os ângulos (os da Pose). `lado` = para onde o cotovelo aponta
const alcanca = (o: number[], alvo: number[], l1: number, l2: number, lado: number): [number, number] => {
  const dx = alvo[0] - o[0];
  const dy = alvo[1] - o[1];
  const D = cl(Math.hypot(dx, dy), Math.abs(l1 - l2) + 1e-3, l1 + l2 - 1e-3);
  const a = Math.atan2(dx, dy);
  const b = Math.acos(cl((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
  const a1 = a + lado * b;
  const j = [o[0] + Math.sin(a1) * l1, o[1] + Math.cos(a1) * l1];
  return [a1 / G, Math.atan2(o[0] + Math.sin(a) * D - j[0], o[1] + Math.cos(a) * D - j[1]) / G];
};

export function figura(x: number, gy: number, h: number, p: Pose, o: Roupa = {}, maos?: number[][]): VItem[] {
  const kid = !!o.crianca;
  const k = kid ? 0.88 : 1;
  const c1 = 0.245 * h * k;
  const c2 = 0.225 * h * k;
  const l1 = 0.168 * h * (kid ? 0.92 : 1);
  const l2 = 0.15 * h * (kid ? 0.92 : 1);
  const HR = (kid ? 0.092 : 0.073) * h; // (a meia altura da cabeça)
  const E = h > 30 ? 0.0105 * h : h > 14 ? 0.36 : 0.26; // (o contorno)
  const perto = h > 13; // (com detalhe)
  // a VIDA de quem está parado: respira, muda o peso de perna, mexe a cabeça, balança os braços, pisca (cada um no seu ritmo)
  const sd = hash(Math.round(h * 13), Math.round((o.saia ?? 0) * 900) + (o.listras ?? 0) * 7 + (o.cabelo?.length ?? 0) * 31) * 40;
  const T0 = HORA.t + sd;
  const viv = Math.min(1, h / 9);
  const resp = Math.sin(T0 * 1.7) * viv;
  const peso = Math.sin(T0 * 0.62) * viv;
  p = { ...p, be: [p.be[0] + 1.8 * Math.sin(T0 * 1.1) * viv, p.be[1] + 3.2 * Math.sin(T0 * 1.1 - 0.7) * viv], bd: [p.bd[0] - 1.8 * Math.sin(T0 * 1.05 + 1) * viv, p.bd[1] - 3.2 * Math.sin(T0 * 1.05 + 0.3) * viv], inc: (p.inc ?? 0) + 0.9 * peso, cab: (p.cab ?? 0) + (2.2 * Math.sin(T0 * 0.83 + 2) + 1.2 * Math.sin(T0 * 1.9)) * viv };
  const pisca = cl(o.chora ?? 0) > 0.6 || T0 % 3.9 < 0.13 || (sd > 20 && T0 % 3.9 > 0.3 && T0 % 3.9 < 0.42);
  const v = (o.vento ?? 0) + 0.035 * Math.sin(T0 * 2.3);
  const s = o.saia ?? 0.06;
  const face = o.rosto;
  // ── os ossos ──
  const perna = (q: [number, number], lado: number) => {
    const a: P2 = [lado * 0.042 * h, 0];
    const j = so(a, di(q[0], c1));
    return [a, j, so(j, di(q[1], c2))];
  };
  const L = perna(p.le, -1);
  const D = perna(p.ld, 1);
  const alt = Math.max(L[2][1], D[2][1]) + 0.026 * h;
  const w = (q: number[]): P2 => [x + q[0], gy - alt + q[1]];
  const inc = p.inc ?? 0;
  const tr = 0.3 * h * (kid ? 0.92 : 1);
  const fino = o.cabelo === 'coque' || o.cabelo === 'solto' || o.cabelo === 'pano';
  const lado3 = face === 1 || face === -1 ? 0.86 : 1; // (meio de lado, os ombros se fecham um pouco)
  const sh = (fino ? 0.094 : 0.106) * h * (kid ? 0.88 : 1) * lado3;
  const oE = gira([-sh, -tr + (0.018 - 0.0035 * resp) * h], inc);
  const oD = gira([sh, -tr + (0.018 - 0.0035 * resp) * h], inc);
  const pe = p.cab ?? 0;
  const pesc = gira([0, -tr - 0.005 * h], inc);
  const cb = so(gira([face === 1 || face === -1 ? face * 0.012 * h : 0, -tr - 0.034 * h], inc), gira([0, -HR * 0.92], inc + pe));
  const [hx, hy] = w(cb);
  // quem segura alguma coisa: o braço vai até lá (a corda do sino, o jarro)
  let be = p.be;
  let bd = p.bd;
  if (o.pegaE) be = alcanca(w(oE), o.pegaE, l1, l2 + 0.03 * h, o.pegaE[2] ?? -1);
  if (o.pegaD) bd = alcanca(w(oD), o.pegaD, l1, l2 + 0.03 * h, o.pegaD[2] ?? 1);
  else if (o.jarro) bd = alcanca(w(oD), [hx + 0.07 * h, hy - HR - 0.055 * h], l1, l2 + 0.03 * h, 1);
  if (o.cochicha && (face === 1 || face === -1)) {
    const m = [hx + face * HR * 1.5, hy + HR * 0.85];
    const q = face === 1 ? alcanca(w(oD), m, l1, l2, -1) : alcanca(w(oE), m, l1, l2, 1);
    if (face === 1) bd = [mix(bd[0], q[0], o.cochicha), mix(bd[1], q[1], o.cochicha)];
    else be = [mix(be[0], q[0], o.cochicha), mix(be[1], q[1], o.cochicha)];
  }
  const ps: Parte[] = [];
  const pele = (fs: Forma[], longe = false, dep?: VItem[], nos?: number[][]) => ps.push({ fs, k: longe ? 0.66 : 0.86, dep, nos });
  const kp = o.cheio ?? 0.5;
  // ── a perna: a coxa, o joelho, a barriga da perna, o tornozelo, o pé ──
  const pes = inc > 2 ? 1 : inc < -2 ? -1 : face === 1 || face === -1 ? face : 0;
  const pernaF = (q: number[][], lado: number): Forma[] => {
    const [a, j, b] = q.map(w);
    const t = (u: number, m: number[], n: number[]) => [mix(m[0], n[0], u), mix(m[1], n[1], u)];
    const f = Math.atan2(b[0] - j[0], b[1] - j[1]);
    // (o pé: a ponta para a frente; no ar, cai com a canela)
    const d = pes || lado;
    const ar = cl((gy - 0.03 * h - b[1]) / (0.06 * h));
    const g = d * 90 * G - (d > 0 ? 1 : -1) * ar * 0.5 + f * 0.5 * ar;
    const aberto = pes ? 1 : 0.62;
    const calc = [b[0] - Math.sin(g) * 0.012 * h, b[1] + 0.012 * h];
    const ponta = [b[0] + Math.sin(g) * 0.058 * h * aberto, b[1] + 0.017 * h + Math.max(-0.02 * h, Math.cos(g) * 0.05 * h) * ar];
    return [
      tubo([[...a, 0.05 * h], [...t(0.5, a, j), 0.043 * h], [...j, 0.031 * h], [...t(0.3, j, b), 0.034 * h], [...t(0.72, j, b), 0.024 * h], [...b, 0.019 * h]]),
      tubo([[...calc, 0.019 * h], [mix(calc[0], ponta[0], 0.5), mix(calc[1], ponta[1], 0.5) - 0.002 * h, 0.018 * h], [...ponta, 0.012 * h]]),
    ];
  };
  const sandalia = (q: number[][]): VItem[] => {
    const b = w(q[2]);
    return h > 24 ? [{ p: [[b[0] - 0.022 * h, b[1] - 0.012 * h], [b[0] + 0.022 * h, b[1] - 0.006 * h]], apaga: true, fino: h < 40, e: 0.006 * h }] : [];
  };
  // (a de trás primeiro: a que está mais longe de quem olha)
  const tras = face === -1 ? L : D;
  const frente = face === -1 ? D : L;
  pele(pernaF(tras, tras === L ? -1 : 1), perto, sandalia(tras));
  pele(pernaF(frente, frente === L ? -1 : 1), false, sandalia(frente));
  // ── o cabelo comprido, por trás do corpo (de costas, por cima dele) ──
  const longo = () => {
    if (o.cabelo !== 'solto' || !perto) return;
    {
    const c = [[-0.72, -0.5], [-0.95, 0.4], [-0.9 + v * 0.5, 1.5], [-0.6 + v * 1.4, 2.5], [0.2 + v * 1.7, 2.7], [0.75 + v * 1.1, 2.1], [0.92 + v * 0.3, 0.9], [0.8, -0.4]].map(([a, b]) => [hx + a * HR * 0.92, hy + b * HR]);
    const fl: VItem[] = [];
    for (const m of [-0.55, -0.2, 0.2, 0.55]) fl.push({ p: [[hx + m * HR, hy], [hx + (m * 1.1 + v * 0.4) * HR, hy + 1.3 * HR], [hx + (m * 0.9 + v * 1.5) * HR, hy + 2.45 * HR]], c: true, fino: true });
    ps.push({ fs: [chapa(c, 2)], k: 0.12, t: 0, dep: fl, mudo: true });
  }
  };
  if (face !== 2) longo();
  // ── o braço: o ombro, o cotovelo, o pulso, a mão com os dedos ──
  const bracoP = (o0: number[], q: [number, number]) => {
    const j = so(o0, di(q[0], l1));
    return [o0, j, so(j, di(q[1], l2))].map(w);
  };
  const pE = bracoP(oE, be);
  const pD = bracoP(oD, bd);
  const manga = 0.6;
  const braco = (q: number[][], ang: number, lado: number, longe: boolean) => {
    const [a, j, b] = q;
    const m = (u: number, c: number[], d: number[]) => [mix(c[0], d[0], u), mix(c[1], d[1], u)];
    const u: P2 = [Math.sin(ang * G), Math.cos(ang * G)]; // (para onde a mão aponta)
    const n: P2 = [u[1] * lado, -u[0] * lado]; // (o lado do polegar)
    const at = (c: number, d: number): number[] => [b[0] + (u[0] * c + n[0] * d) * h, b[1] + (u[1] * c + n[1] * d) * h];
    const mao: Forma[] = [tubo([[...b, 0.0175 * h], [...at(0.022, 0), 0.0225 * h], [...at(0.042, -0.002), 0.02 * h]])];
    if (h > 24) {
      // (os dedos, juntos e um pouco dobrados; o polegar solto)
      for (const [i, l] of [[-1.5, 0.03], [-0.5, 0.036], [0.5, 0.034], [1.5, 0.026]]) mao.push(tubo([[...at(0.04, i * 0.0092), 0.0066 * h], [...at(0.04 + l * 0.6, i * 0.0094 + 0.001), 0.006 * h], [...at(0.04 + l, i * 0.0086 + 0.004), 0.0046 * h]]));
      mao.push(tubo([[...at(0.012, 0.016), 0.0075 * h], [...at(0.032, 0.03), 0.0062 * h], [...at(0.047, 0.031), 0.0048 * h]]));
    } else mao.push(tubo([[...at(0.04, 0), 0.019 * h], [...at(0.066, 0.002), 0.012 * h]]));
    const dd: VItem[] = [];
    if (h > 24) for (const c of [-1, 0, 1]) dd.push({ p: [at(0.047, c * 0.0095), at(0.064, c * 0.0092)], apaga: true, fino: true });
    pele([tubo([[...m(0.42, a, j), 0.027 * h], [...m(0.6, a, j), 0.0265 * h], [...j, 0.0225 * h], [...m(0.28, j, b), 0.0245 * h], [...b, 0.0155 * h]]), ...mao], longe, dd, [[a[0], a[1], 0.07 * h]]);
    // a manga, larga, que balança
    const f = m(manga, a, j);
    const dn = [j[1] - a[1], -(j[0] - a[0])].map((c) => c / l1);
    const lg = 0.039 * h;
    const mg = [[a[0] + dn[0] * 0.031 * h, a[1] + dn[1] * 0.031 * h], [a[0] - (j[0] - a[0]) * 0.05, a[1] - (j[1] - a[1]) * 0.05], [a[0] - dn[0] * 0.031 * h, a[1] - dn[1] * 0.031 * h], [f[0] - dn[0] * lg + v * 0.01 * h, f[1] - dn[1] * lg], [f[0] + v * 0.014 * h, f[1] + 0.012 * h], [f[0] + dn[0] * lg + v * 0.01 * h, f[1] + dn[1] * lg]];
    // (o pano do ombro É o da túnica: mesma cor, e nenhum fio perto do ombro)
    const c0 = w([0, -tr * 0.6]);
    const cd = Math.hypot(c0[0] - a[0], c0[1] - a[1]) || 1;
    const q0 = [a[0] + ((c0[0] - a[0]) / cd) * 0.04 * h, a[1] + ((c0[1] - a[1]) / cd) * 0.04 * h, 0.03 * h];
    const bar: VItem[] = perto ? [{ p: [[f[0] - dn[0] * lg * 0.8 - (j[0] - a[0]) * 0.09, f[1] - dn[1] * lg * 0.8 - (j[1] - a[1]) * 0.09], [f[0] + dn[0] * lg * 0.8 - (j[0] - a[0]) * 0.09, f[1] + dn[1] * lg * 0.8 - (j[1] - a[1]) * 0.09]], apaga: true, fino: true }, { p: [m(0.3, a, j), [mix(a[0], j[0], 0.42) + dn[0] * 0.012 * h, mix(a[1], j[1], 0.42) + dn[1] * 0.012 * h], m(0.5, a, j)], c: true, apaga: true, fino: true }] : [];
    ps.push({ fs: longe ? [chapa(mg, 1)] : [chapa(mg, 1), tubo([[...m(0.2, a, j), 0.029 * h], q0])], k: kp * (longe ? 0.78 : 1), dep: bar, nos: [[a[0], a[1], 0.062 * h], [q0[0], q0[1], 0.045 * h]] });
  };
  if (maos) {
    const pt = (b: number[], a: number): P2 => [b[0] + Math.sin(a * G) * 0.036 * h, b[1] + Math.cos(a * G) * 0.036 * h];
    maos.push(pt(pE[2], be[1]), pt(pD[2], bd[1]));
  }
  // qual braço fica por trás do corpo (de lado, o de lá), a não ser que a mão esteja no alto
  const alto = (q: number[][]) => q[2][1] < q[0][1] - 0.02 * h;
  const trE = face === -1 && !alto(pE);
  const trD = face === 1 && !alto(pD);
  if (trE) braco(pE, be[1], 1, true);
  if (trD) braco(pD, bd[1], -1, true);
  // ── o pescoço ──
  const npe = w(pesc);
  pele([tubo([[npe[0], npe[1] + 0.02 * h, 0.03 * h], [mix(npe[0], hx, 0.45), mix(npe[1], hy, 0.4), 0.0255 * h], [hx, hy + HR * 0.4, 0.026 * h]])]);
  // ── A TÚNICA: os ombros caídos, o peito, a cintura marcada, a barra que segue as pernas e o vento ──
  const lag = v * 0.1 * h;
  const abre = 0.078 * h + s * 0.27 * h;
  const mx = (L[1][0] + D[1][0]) * 0.25;
  const jb = Math.min(1, s * 5);
  const bE: P2 = [Math.min(-abre, (L[1][0] - 0.05 * h) * jb) + mx + lag, s * h];
  const bD: P2 = [Math.max(abre, (D[1][0] + 0.05 * h) * jb) + mx + lag, s * h];
  const g = (a: number, b: number) => gira([a * h, b * h], inc);
  const T = tr / h;
  const cin = fino ? 0.058 : 0.07;
  const corpo = [
    g(-0.03, -T - 0.016), [oE[0] * 0.62 + g(0, -T - 0.008)[0] * 0.38, mix(oE[1], g(0, -T - 0.012)[1], 0.55)], so(oE, [-0.012 * h, -0.006 * h]), g(-sh / h * 0.96, -T + 0.075), g(-0.082 * (kid ? 0.9 : 1), -T + 0.125), g(-cin, -T * 0.34),
    [-0.082 * h + mx * 0.4, 0.0], bE, [mix(bE[0], bD[0], 0.3) + lag * 0.2, s * h + 0.016 * h], [mix(bE[0], bD[0], 0.7) + lag * 0.2, s * h + 0.012 * h], bD,
    [0.082 * h + mx * 0.4, 0.0], g(cin, -T * 0.34), g(0.082 * (kid ? 0.9 : 1), -T + 0.125), g(sh / h * 0.96, -T + 0.075), so(oD, [0.012 * h, -0.006 * h]), [oD[0] * 0.62 + g(0, -T - 0.008)[0] * 0.38, mix(oD[1], g(0, -T - 0.012)[1], 0.55)], g(0.03, -T - 0.016),
  ].map(w);
  const out: VItem[] = []; // (os detalhes do pano, e depois os do rosto)
  ps.push({ fs: [chapa(corpo, perto ? 2 : 1)], k: kp, dep: out, nos: [[npe[0], npe[1], 0.05 * h]] });
  const risco = (q: number[][], e: number, c = true): VItem => ({ p: q.map(w), c, apaga: true, fino: e * h < 0.24, e: e * h });
  if (h > 9) {
    // o cinto
    const y = -T * 0.32;
    out.push(risco([g(-cin - 0.004, y), g(0, y + 0.012), g(cin + 0.004, y)], 0.014), ...(h > 24 ? [{ p: [g(-cin, y + 0.001), g(0, y + 0.012), g(cin, y + 0.001)].map(w), c: true, e: 0.0045 * h } as VTraco] : []));
    // as barras de bordado perto da bainha
    for (let i = 1; i <= Math.min(3, o.listras ?? 0); i++) {
      const u = 1 - i * (s > 0.15 ? 0.13 : 0.24);
      const a = [mix(-0.082 * h + mx * 0.4, bE[0], u), s * h * u];
      const b = [mix(0.082 * h + mx * 0.4, bD[0], u), s * h * u];
      const m = [(a[0] + b[0]) / 2 + lag * 0.2, a[1] + 0.013 * h];
      if (i === 2 && h > 24) out.push({ p: Array.from({ length: 15 }, (_, n) => { const t = n / 14; return [mix(a[0], b[0], t), mix(a[1], b[1], t) + Math.sin(t * Math.PI) * 0.013 * h + (n % 2 ? 0.008 : -0.008) * h]; }).map(w), apaga: true, e: 0.006 * h });
      else out.push(risco([a, m, b], 0.009));
    }
  }
  if (perto) {
    // as dobras: do cinto para a barra, e as do peito, puxadas pelos braços
    const y = -T * 0.3 * h;
    const nd = s > 0.15 ? 5 : 3;
    for (let i = 0; i < nd; i++) {
      const u = (i + 0.7) / (nd + 0.4);
      const a = gira([mix(-cin, cin, u) * h, y], inc);
      const b = [mix(bE[0], bD[0], u) + lag * 0.15, s * h * (0.72 + 0.24 * ((i * 7) % 3) / 2)];
      out.push(risco([a, [mix(a[0], b[0], 0.35) + v * 0.01 * h, mix(a[1], b[1], 0.5)], b], 0.0058));
    }
    if (h > 24) {
      out.push(risco([g(-0.07, -T + 0.085), g(-0.045, -T * 0.62), g(-0.035, -T * 0.4)], 0.005), risco([g(0.072, -T + 0.09), g(0.05, -T * 0.6), g(0.03, -T * 0.4)], 0.005));
      if (face !== 2) out.push(risco([g(-0.034, -T - 0.012), g((face ?? 0) * 0.012, -T + 0.042), g(0.034, -T - 0.012)], 0.009));
      else out.push(risco([g(-0.036, -T - 0.006), g(0, -T + 0.01), g(0.036, -T - 0.006)], 0.007));
    }
  }
  // ── a cabeça ──
  const ro: VItem[] = [];
  const ca = pe + inc * 0.5;
  const at = (a: number, b: number): number[] => { const q = gira([a * HR, b * HR], ca); return [hx + q[0], hy + q[1]]; };
  const P = (q: number[][], l = 1) => q.map(([a, b]) => at(a * l, b));
  const cabelo = (q: number[][], l = 1) => ps.push({ fs: [chapa(P(q, l), 1)], k: 0.14, t: 0, mudo: true, dep: (fios = []) });
  let fios: VItem[] = [];
  const fio = (q: number[][], l = 1, t = 1): VItem => ({ p: P(q, l), c: true, fino: true, t });
  if (h < 7) {
    ps.push({ fs: [chapa(P([[0, -1.1], [0.7, -0.8], [0.8, 0], [0.5, 0.8], [0, 1.05], [-0.5, 0.8], [-0.8, 0], [-0.7, -0.8]]), 0)], k: 0.97, mudo: true });
  } else {
    const F = face ?? (pes as -1 | 0 | 1);
    if (F === 0 || F === 2) {
      ps.push({ fs: [-1, 1].map((l) => tubo([[...at(l * 0.8, -0.08), HR * 0.12], [...at(l * 0.78, 0.2), HR * 0.09]])), k: 0.8, mudo: true });
      const oval = [[0, -1.02], [0.5, -0.9], [0.77, -0.45], [0.79, 0.05], [0.68, 0.5], [0.36, 0.92], [0, 1.03], [-0.36, 0.92], [-0.68, 0.5], [-0.79, 0.05], [-0.77, -0.45], [-0.5, -0.9]];
      ps.push({ fs: [chapa(P(oval), 1)], k: 0.92, dep: ro });
      if (F === 2) {
        // de costas: o cabelo do redemoinho até a nuca
        cabelo([[0, -1.1], [0.56, -0.98], [0.86, -0.45], [0.86, 0.1], [0.66, 0.55], [0.3, 0.74], [0, 0.68], [-0.3, 0.74], [-0.66, 0.55], [-0.86, 0.1], [-0.86, -0.45], [-0.56, -0.98]]);
        if (perto) for (const m of [-0.62, -0.36, -0.12, 0.14, 0.38, 0.62]) fios.push(fio([[0.08 + m * 0.15, -0.8], [m * 1.05, -0.35], [m * 1.02, 0.2], [m * 0.8, 0.6 - Math.abs(m) * 0.2]]));
      } else {
        cabelo([[0, -1.12], [0.56, -1.0], [0.88, -0.5], [0.87, 0.12], [0.74, 0.1], [0.66, -0.3], [0.34, -0.56], [0.02, -0.46], [-0.36, -0.58], [-0.68, -0.28], [-0.74, 0.1], [-0.87, 0.12], [-0.88, -0.5], [-0.56, -1.0]]);
        if (perto) for (const f of [[[0.05, -1.05], [0.45, -0.85], [0.78, -0.3]], [[0.05, -1.05], [0.25, -0.8], [0.52, -0.52]], [[0, -1.05], [-0.4, -0.86], [-0.78, -0.3]], [[0, -1.05], [-0.22, -0.8], [-0.5, -0.55]]]) fios.push(fio(f));
        const br = pisca ? 0.1 : 0; // (piscando, a pálpebra desce)
        if (h > 20) for (const l of [-1, 1]) {
          // o olho, a sobrancelha
          ro.push({ p: P([[0.17, 0.02 + br * 0.6], [0.3, -0.04 + br * 1.4], [0.43, 0.03 + br * 0.4]], l), c: true, apaga: true, e: Math.max(0.26, 0.085 * HR) });
          if (h > 34) ro.push({ f: roda(...(at(l * 0.3, 0.03) as [number, number]), HR * (pisca ? 0.01 : 0.065), 8), k: 0 }, { p: P([[0.13, -0.17], [0.3, -0.24], [0.48, -0.16]], l), c: true, apaga: true, e: 0.05 * HR });
        }
        if (h > 34) ro.push({ p: P([[0.03, 0.08], [0.09, 0.3], [-0.03, 0.34]]), c: true, apaga: true, fino: h < 60, e: 0.035 * HR }, { p: P([[-0.18, 0.58], [0, 0.61], [0.18, 0.57]]), c: true, apaga: true, e: 0.05 * HR }, { p: P([[-0.08, 0.72], [0.08, 0.72]]), apaga: true, fino: true });
      }
    } else {
      // de lado (três quartos): a testa, o nariz, a boca, o queixo, a orelha
      const l = F;
      const perfil = [[0.12, -1.0], [0.52, -0.84], [0.72, -0.48], [0.71, -0.16], [0.76, -0.02], [0.92, 0.21], [0.89, 0.29], [0.73, 0.33], [0.8, 0.46], [0.73, 0.53], [0.77, 0.63], [0.7, 0.72], [0.7, 0.9], [0.48, 1.02], [0.12, 0.84], [-0.2, 0.48], [-0.5, 0.56], [-0.78, 0.22], [-0.9, -0.22], [-0.78, -0.68], [-0.36, -0.98]];
      ps.push({ fs: [chapa(P(perfil, l), 1)], k: 0.92, dep: ro });
      cabelo([[0.6, -0.8], [0.28, -1.06], [-0.3, -1.1], [-0.82, -0.8], [-1.02, -0.24], [-0.9, 0.32], [-0.56, 0.66], [-0.36, 0.56], [-0.32, 0.12], [-0.12, -0.16], [0.02, 0.1], [0.12, -0.3], [0.44, -0.54]], l);
      if (perto) {
        for (const f of [[[0.46, -0.76], [-0.2, -0.86], [-0.82, -0.3], [-0.72, 0.36]], [[0.36, -0.62], [-0.2, -0.6], [-0.62, -0.05], [-0.5, 0.5]], [[0.1, -0.98], [-0.55, -0.84], [-0.94, -0.2]]]) fios.push(fio(f, l));
        fios.push({ f: chapa(P([[-0.2, -0.12], [-0.02, -0.14], [0.02, 0.06], [-0.08, 0.26], [-0.18, 0.16]], l), 1)(0), k: 0.84 }, { p: P([[-0.14, -0.04], [-0.05, 0.0], [-0.09, 0.14]], l), c: true, apaga: true, fino: true });
      }
      const br = pisca ? 0.1 : 0;
      if (h > 20) ro.push({ p: P([[0.4, 0.0 + br * 0.6], [0.52, -0.06 + br * 1.4], [0.64, 0.02 + br * 0.4]], l), c: true, apaga: true, e: Math.max(0.26, 0.085 * HR) });
      if (h > 34) ro.push({ f: roda(...(at(l * 0.55, 0.01) as [number, number]), HR * (pisca ? 0.01 : 0.06), 8), k: 0 }, { p: P([[0.36, -0.18], [0.54, -0.25], [0.68, -0.17]], l), c: true, apaga: true, e: 0.05 * HR }, { p: P([[0.56, 0.52], [0.66, 0.53], [0.78, 0.5]], l), c: true, apaga: true, e: 0.045 * HR }, { p: P([[0.74, 0.32], [0.68, 0.27], [0.72, 0.2]], l), c: true, apaga: true, fino: true });
    }
    if (F === 2) longo();
    // os penteados
    const lc = F === 1 || F === -1 ? -F : 0;
    if (o.cabelo === 'coque') {
      const c = at(lc * 0.86, lc ? -0.62 : F === 2 ? -0.86 : -1.24);
      ps.push({ fs: [(d) => roda(c[0], c[1], HR * 0.36 + d, 12, HR * 0.33 + d)], k: 0.14, t: 0, mudo: true, dep: (fios = []) });
      if (perto) fios.push({ p: [[c[0] - HR * 0.2, c[1] + HR * 0.1], [c[0], c[1] - HR * 0.18], [c[0] + HR * 0.2, c[1] + HR * 0.08]], c: true, fino: true });
    }
    if (o.cabelo === 'pano') {
      // um lenço amarrado, com as pontas no vento
      const f = lc ? [[0.68, -0.62], [0.2, -0.72], [-0.5, -0.42], [-0.98, -0.02], [-0.98, -0.3], [-0.54, -0.72], [0.2, -1.0], [0.6, -0.84]] : [[-0.82, -0.42], [0, -0.62], [0.82, -0.42], [0.8, -0.68], [0, -0.92], [-0.8, -0.68]];
      ps.push({ fs: [chapa(P(f, lc ? -lc : 1), 1)], k: 0.72, dep: (fios = []) });
      if (perto) { const a = at(lc ? lc * 0.95 : 0.7, -0.15); fios.push({ p: [a, [a[0] + (lc || 1) * HR * 0.35 + v * HR * 0.5, a[1] + HR * 0.4], [a[0] + (lc || 1) * HR * 0.45 + v * HR * 1.4, a[1] + HR * 0.85]], c: true, e: HR * 0.16 }); }
    }
  }
  if (!trE) braco(pE, be[1], 1, false);
  if (!trD) braco(pD, bd[1], -1, false);
  if (o.jarro) {
    const y = hy - HR * 1.02;
    const j = [[-0.03, 0], [-0.07, -0.05], [-0.055, -0.1], [-0.024, -0.122], [-0.04, -0.142], [0.04, -0.142], [0.024, -0.122], [0.055, -0.1], [0.07, -0.05], [0.03, 0]].map(([a, b]) => [hx + a * h, y + b * h]);
    const jd: VItem[] = [];
    ps.push({ fs: [chapa(j, 1)], k: 0.42, dep: jd });
    if (h > 9) jd.push({ p: [[hx - 0.062 * h, y - 0.065 * h], [hx, y - 0.058 * h], [hx + 0.062 * h, y - 0.065 * h]], c: true, apaga: true, fino: h < 24, e: 0.008 * h });
    if (h > 24) jd.push({ p: Array.from({ length: 9 }, (_, n) => [hx + (-0.058 + n * 0.0145) * h, y - (n % 2 ? 0.088 : 0.078) * h]), apaga: true, e: 0.005 * h });
  }
  return corpoSo(ps, E, perto ? E * 0.9 : 0.12, perto, 0.0045 * h);
}

// ── DE COSTAS, DE PERTO ── a nuca, as orelhas, o pescoço que se abre nos ombros, o manto bordado. (x, y) = o meio da cabeça; `R` = o tamanho dela
export interface Costas {
  cab?: number; // a cabeça tomba (graus)
  cabelo: 'coque' | 'tranca' | 'curto';
  bordado: number;
  vento: number;
  t: number;
  crianca?: boolean;
  pano?: Forma[]; // um braço que sai do corpo: a manga (é o mesmo pano do manto, sem emenda)
  pele?: Forma[]; // e o antebraço
}
export const costas = (x: number, y: number, R: number, o: Costas): VItem[] => {
  const a = (o.cab ?? 0) * G;
  const v = o.vento;
  const L = o.crianca ? 0.86 : o.cabelo === 'curto' ? 1.06 : 0.96;
  // (a cabeça gira na base do pescoço)
  const bx = x;
  const by = y + 1.5 * R;
  const at = (p: number, q: number): number[] => { const m = p * R; const n = (q - 1.5) * R; return [bx + m * Math.cos(a) - n * Math.sin(a), by + m * Math.sin(a) + n * Math.cos(a)]; };
  const cp = (p: number, q: number): number[] => [x + p * R * L, y + q * R];
  const re = Math.sin(HORA.t * 1.6 + x) * 0.02; // (os ombros respiram)
  const ps: Parte[] = [];
  let out: VItem[] = [];
  // os ombros e o manto: do pescoço para os lados, a curva do músculo, o ombro redondo, o braço que desce
  const m = [cp(-0.4, 1.42), cp(-0.75, 1.72), cp(-1.5, 1.98), cp(-2.02, 2.3), cp(-2.3, 2.95), [x + (-2.48 * L + v * 0.1) * R, y + 4.6 * R], [x + (-2.62 * L + v * 0.3) * R, y + 8 * R], [x + (2.52 * L + v * 0.7) * R, y + 8 * R], [x + (2.46 * L + v * 0.2) * R, y + 4.6 * R], cp(2.3, 2.95), cp(2.02, 2.3), cp(1.5, 1.98), cp(0.75, 1.72), cp(0.4, 1.42)];
  if (o.pele) ps.push({ fs: o.pele, k: 0.82, mudo: true });
  ps.push({ fs: [chapa(m.map(([p, q]) => [p, q - re * R * 3]), 2), ...(o.pano ?? [])], k: 0.42, dep: out, mudo: true });
  // as costas por baixo do pano: a linha da espinha, as omoplatas, as pregas que caem delas
  out.push({ p: [cp(0, 2.2), cp(0.03, 3.4), cp(0, 5)], c: true, apaga: true, e: 0.05 * R });
  for (const l of [-1, 1]) {
    out.push({ p: [cp(l * 1.35, 2.5), cp(l * 0.95, 3.1), cp(l * 0.72, 3.9)], c: true, apaga: true, e: 0.06 * R });
    out.push({ p: [cp(l * 1.78, 3.0), cp(l * 1.72, 4.2), [x + (l * 1.8 * L + v * 0.3) * R, y + 8 * R]], c: true, apaga: true, e: 0.08 * R }); // (onde o braço encosta no corpo)
    for (const [p, q] of [[0.5, 4.4], [1.15, 4.0]]) out.push({ p: [cp(l * p, q), [x + (l * p * 1.08 * L + v * 0.2) * R, y + (q + 1.6) * R], [x + (l * p * 1.2 * L + v * 0.5 + 0.1 * Math.sin(o.t * 3 + p * 4)) * R, y + 8 * R]], c: true, apaga: true, e: 0.06 * R });
  }
  // o bordado da gola larga: acompanha a curva dos ombros
  const cv = (u: number, q: number): number[] => cp(u * 1.92, q + 0.5 * u * u);
  const li = (q: number, k: number): VItem => ({ p: [-1, -0.6, -0.2, 0.2, 0.6, 1].map((u) => cv(u, q)), c: true, apaga: true, e: k * R });
  out.push(li(2.35, 0.07), li(2.98, 0.07));
  out.push({ p: Array.from({ length: 25 }, (_, k) => { const u = -0.98 + (k / 24) * 1.96; return cv(u, 2.66 + (k % 2 ? 0.16 : -0.14)); }), apaga: true, e: 0.09 * R });
  if (o.bordado > 1) for (let k = -5; k <= 5; k++) { const p = cv(k * 0.18, 3.2); out.push({ f: roda(p[0], p[1], 0.075 * R, 7), k: 0 }); }
  // o pescoço, com a sombra debaixo do cabelo
  const nu = at(0, 0.7);
  ps.push({ fs: [tubo([[x, y + 1.75 * R, 0.5 * R], [mix(x, nu[0], 0.5), y + 1.25 * R, 0.4 * R], [nu[0], nu[1], 0.4 * R]])], k: 0.8, mudo: true, dep: (out = []) });
  // (a sombra do cabelo na nuca)
  out.push({ f: [[nu[0] - 0.42 * R, nu[1]], [nu[0] + 0.42 * R, nu[1]], [nu[0] + 0.36 * R, nu[1] + 0.34 * R], [nu[0] - 0.36 * R, nu[1] + 0.34 * R]], k: 0.4, x: true });
  out.push({ p: [cp(-0.62, 1.66), cp(0, 1.86), cp(0.62, 1.66)], c: true, apaga: true, e: 0.1 * R }, { p: [cp(-0.66, 1.74), cp(0, 1.96), cp(0.66, 1.74)], c: true, e: 0.07 * R });
  // as orelhas
  ps.push({ fs: [-1, 1].map((l) => chapa([[0.82, -0.12], [1.0, -0.14], [1.03, 0.1], [0.93, 0.36], [0.8, 0.3]].map(([p, q]) => at(l * p, q)), 1)), k: 0.78, mudo: true, dep: [-1, 1].map((l): VItem => ({ p: [at(l * 0.9, -0.02), at(l * 0.94, 0.12), at(l * 0.87, 0.22)], c: true, apaga: true, fino: true })) });
  // a cabeça: um ovo, mais larga em cima; o cabelo escuro, com a beira da nuca desigual
  const cr = [[0, -1.12], [0.48, -1.02], [0.83, -0.62], [0.9, -0.1], [0.82, 0.34], [0.62, 0.66], [0.42, 0.86], [0.2, 0.8], [0, 0.9], [-0.2, 0.8], [-0.42, 0.86], [-0.62, 0.66], [-0.82, 0.34], [-0.9, -0.1], [-0.83, -0.62], [-0.48, -1.02]].map(([p, q]) => at(p, q));
  ps.push({ fs: [chapa(cr, 1)], k: 0.17, t: 0, mudo: true, dep: (out = []) });
  // os fios: curtos, em camadas, saindo do redemoinho (nunca linhas de cima a baixo: ficava uma abóbora)
  const q = rnd(Math.round(R * 100) + 3);
  const alvo = o.cabelo === 'coque' ? [0, -0.72] : null;
  for (let k = 0; k < 74; k++) {
    const g = q() * TAU;
    const d = Math.sqrt(q());
    const px = Math.cos(g) * d * 0.78;
    const py = Math.sin(g) * d * 0.86 - 0.12;
    // (para onde o fio corre ali)
    let ux = alvo ? alvo[0] - px : px - 0.12;
    let uy = alvo ? alvo[1] - py : py + 0.62;
    const n = Math.hypot(ux, uy) || 1;
    ux /= n;
    uy /= n;
    if (!alvo && o.cabelo === 'tranca' && py > 0) ux -= px * 1.4;
    const l = 0.16 + 0.2 * q();
    const qx = px + ux * l;
    const qy = py + uy * l;
    if (Math.hypot(qx / 0.84, (qy + 0.1) / 0.96) > 0.98) continue;
    out.push({ p: [at(px, py), at((px + qx) / 2 + uy * 0.03, (py + qy) / 2 - ux * 0.03), at(qx, qy)], c: true, fino: k % 4 !== 0, e: 0.045 * R, t: k % 3 ? 1 : 0 });
  }
  if (o.cabelo === 'coque') {
    const c = at(0, -0.86);
    ps.push({ fs: [(d) => roda(c[0], c[1], 0.42 * R + d, 16, 0.38 * R + d)], k: 0.2, t: 0, dep: (out = []) });
    out.push({ p: roda(c[0], c[1], 0.4 * R, 18, 0.36 * R), fino: true, t: 1 });
    for (const g of [0.2, 1.4, 2.7, 4.1, 5.3]) out.push({ p: [0, 1, 2, 3].map((n) => [c[0] + Math.cos(g + n * 0.5) * (0.34 - n * 0.075) * R, c[1] + Math.sin(g + n * 0.5) * (0.3 - n * 0.07) * R]), c: true, fino: true });
  }
  if (o.cabelo === 'tranca') {
    // a trança: gomos que se cruzam, afinando, com a ponta amarrada
    const p: number[][] = [];
    for (let u = 0; u <= 1.001; u += 0.05) p.push([...at(0, 0.7).map((c, n) => c + (n ? 2.5 * u * R : (v * 1.0 * u * u + 0.08 * Math.sin(o.t * 4 - u * 4) * u) * R)), (0.24 - 0.1 * u) * (1 + 0.16 * Math.sin(u * 10 * Math.PI)) * R]);
    ps.push({ fs: [tubo(p)], k: 0.17, t: 0, mudo: true, dep: (out = []) });
    const bt = tubo(p)(0);
    out.push({ p: [...bt, bt[0]], fino: true, t: 1 });
    for (let k = 0; k < p.length - 2; k += 2) { const l = k % 4 ? 1 : -1; const r = p[k][2]; out.push({ p: [[p[k][0] - l * r * 0.9, p[k][1]], [p[k][0], p[k][1] + 0.16 * R], [p[k + 1][0] + l * r * 0.7, p[k + 1][1]]], c: true, fino: true, t: 1 }); }
    const f = p[p.length - 1];
    out.push({ p: [[f[0] - 0.13 * R, f[1] - 0.06 * R], [f[0] + 0.13 * R, f[1] - 0.06 * R]], e: 0.1 * R }, ...[-1, 0, 1].map((n): VItem => ({ p: [[f[0], f[1]], [f[0] + (n * 0.12 + v * 0.15) * R, f[1] + 0.34 * R]], fino: n !== 0, e: 0.06 * R })));
  }
  return corpoSo(ps, 0.085 * R, 0.09 * R, false);
};

// ── A MÃO EM 3D ── os ossos no lugar: o pulso, a palma, quatro dedos de três pedaços e o polegar. No espaço dela: x para o lado do polegar, y para a
// ponta dos dedos, z saindo da palma; a largura da palma é 1. `m` gira a mão inteira; a dobra de cada dedo vem em graus [a base, o meio, a ponta]
type M3 = [number[], number[], number[]];
export interface Mao3 {
  m: M3;
  dedos: [number, number, number, number][]; // o indicador, o médio, o anelar, o mínimo: [base, meio, ponta, abre para o lado]
  pol: number[][]; // o polegar: três pontos depois da base
  braco?: [number, number, number]; // para onde vai o antebraço
  manga?: number; // a que distância do pulso começa a manga (0 = sem braço: quem chama o desenha)
  dentro?: { z: number; i: VItem[] }; // o que está na mão (o dado), já desenhado, e a que altura da palma
}
const BASE = [[0.35, 0.0, 0.02], [0.12, 0.06, 0.04], [-0.12, 0.02, 0.03], [-0.35, -0.1, 0]];
const OSSO = [[0.44, 0.27, 0.21], [0.48, 0.31, 0.22], [0.44, 0.29, 0.22], [0.34, 0.2, 0.19]];
const GROSSO = [0.128, 0.132, 0.125, 0.108];
export const PUNHO: [number, number, number, number][] = [[64, 92, 50, 2], [68, 94, 52, 0], [72, 96, 54, -2], [76, 98, 56, -5]];
export const ABERTA: [number, number, number, number][] = [[6, 14, 10, 9], [2, 10, 8, 1], [4, 12, 8, -7], [8, 14, 10, -17]];
export const POL_PUNHO = [[0.56, -0.36, 0.42], [0.36, -0.12, 0.76], [0.06, -0.08, 0.84]];
export const POL_ABERTO = [[0.62, -0.42, 0.12], [0.88, -0.16, 0.16], [1.08, 0.08, 0.14]];
export const mistura3 = (a: number[][], b: number[][], u: number): number[][] => a.map((p, i) => p.map((c, j) => mix(c, b[i][j], u)));

export function mao3(x: number, y: number, s: number, o: Mao3): { tras: VItem[]; frente: VItem[] } {
  const vez = (v: number[]) => [0, 1, 2].map((r) => o.m[0][r] * v[0] + o.m[1][r] * v[1] + o.m[2][r] * v[2]);
  const pr = (v: number[], r = 0) => { const q = vez(v); const f = 1 / (1 - q[2] * 0.1); return [x + q[0] * s * f, y - q[1] * s * f, r * s * f, q[2]]; };
  const e = Math.max(0.26, 0.042 * s);
  const tras: VItem[] = [];
  const frente: VItem[] = [];
  const luz = (z: number) => cl(0.62 + 0.24 * z, 0.45, 0.92);
  // ── a manga e o antebraço ──
  const b = o.braco ?? [0, -1, 0];
  const no = (d: number, r: number) => pr([b[0] * d, -0.95 + b[1] * d, b[2] * d], r);
  const mg = o.manga ?? 1.05;
  if (mg > 0) tras.push(...uniao([tubo([no(-0.05, 0.27), no(0.25, 0.245), no(0.8, 0.31), no(mg + 0.6, 0.38)])], { k: 0.7, e }));
  const mA = no(mg, 0.5);
  const mB = no(mg + 3.6, 0.84);
  if (mg > 0) tras.push(...uniao([tubo([[mA[0], mA[1], mA[2] * 0.9], no(mg + 0.5, 0.56), no(mg + 1.8, 0.7), mB])], { k: 0.36, e }));
  if (mg > 0) {
    // (a boca da manga, por dentro escura; o bordado; as pregas)
    const dx = mB[0] - mA[0];
    const dy = mB[1] - mA[1];
    const L = Math.hypot(dx, dy) || 1;
    const u = [dx / L, dy / L];
    const n = [-u[1], u[0]];
    const p = (a: number, c: number) => [mA[0] + u[0] * a * s + n[0] * c * s, mA[1] + u[1] * a * s + n[1] * c * s];
    tras.push({ p: [p(0.3, -0.52), p(0.38, 0), p(0.3, 0.52)], c: true, apaga: true, e: 0.05 * s }, { p: [p(0.68, -0.56), p(0.76, 0), p(0.68, 0.56)], c: true, apaga: true, e: 0.05 * s });
    tras.push({ p: Array.from({ length: 13 }, (_, k) => p(0.5 + (k % 2 ? 0.1 : -0.08) + 0.06 * Math.sin((k / 12) * Math.PI), -0.53 + (k / 12) * 1.06)), apaga: true, e: 0.05 * s });
    for (const c of [-0.32, 0.05, 0.36]) tras.push({ p: [p(0.95, c), p(1.9, c * 1.2), p(3.4, c * 1.5)], c: true, apaga: true, e: 0.045 * s });
  }
  // ── a palma: os ossos da mão, a base do polegar e a do mínimo, tudo numa forma só ──
  const pul = [[0.17, -0.97, 0], [0.06, -0.99, 0], [-0.07, -0.98, 0], [-0.18, -0.95, 0]];
  const palma: Forma[] = BASE.map((d, i) => tubo([pr(pul[i], 0.15), pr([mix(pul[i][0], d[0], 0.5) * 1.08, mix(pul[i][1], d[1], 0.5), 0.02], 0.17), pr([d[0], d[1] - 0.04, d[2]], 0.15)]));
  palma.push(tubo([pr([0.12, -0.86, 0.06], 0.17), pr([0.34, -0.62, 0.14], 0.2), pr([mix(0.34, o.pol[0][0], 0.7), mix(-0.62, o.pol[0][1], 0.7), mix(0.14, o.pol[0][2], 0.7)], 0.165)]), tubo([pr([-0.2, -0.84, 0.05], 0.15), pr([-0.34, -0.5, 0.08], 0.17), pr([-0.36, -0.2, 0.05], 0.14)]));
  const aP = tras.length; // (aqui entra a silhueta)
  for (const f of palma) tras.push({ f: f(-e / 2), k: 0.72 });
  if (mg > 0) { const f = tubo([no(0.1, 0.24), no(0.25, 0.245), no(mg * 0.98, 0.31)])(-e / 2); tras.push({ f, k: 0.72 }); }
  const praNos = vez([0, 0, 1])[2]; // (> 0: vemos a palma; < 0: o dorso)
  const ln = (ps: number[][], k = 0.035): VItem => ({ p: ps.map((p) => pr(p).slice(0, 2)), c: true, apaga: true, e: k * s, fino: k * s < 0.2 });
  if (praNos > 0.35) tras.push(ln([[0.42, -0.2, 0.12], [0.12, -0.3, 0.1], [-0.08, -0.56, 0.1], [-0.02, -0.86, 0.1]], 0.045), ln([[0.44, -0.16, 0.12], [0.05, -0.3, 0.1], [-0.36, -0.44, 0.1]]), ln([[-0.46, -0.24, 0.1], [-0.05, -0.16, 0.1], [0.2, -0.02, 0.1]]));
  else if (praNos < -0.35) for (let i = 0; i < 4; i++) tras.push(ln([[BASE[i][0] * 0.95, BASE[i][1] - 0.12, -0.12], [mix(pul[i][0], BASE[i][0], 0.45), -0.5, -0.12]], 0.03));
  // ── os dedos ── cada pedaço com a sua profundidade; onde dois se juntam, a junta é tapada por dentro (sem risco)
  interface Seg { a: number[]; b: number[]; z: number; dedo: number; n: number }
  const dedos = o.dedos.map(([a1, a2, a3, ab], i) => {
    const p = [BASE[i]];
    let g = 0;
    [a1, a2, a3].forEach((d, k) => {
      g += d;
      const c = p[k];
      const l = OSSO[i][k];
      p.push([c[0] + Math.sin(ab * G) * Math.cos(g * G) * l, c[1] + Math.cos(g * G) * Math.cos(ab * G) * l, c[2] + Math.sin(g * G) * l]);
    });
    return p;
  });
  const todos = [...dedos, [[0.34, -0.62, 0.14], ...o.pol]];
  const gr = (i: number, k: number) => (i < 4 ? GROSSO[i] * [1.04, 0.95, 0.86, 0.7][k] : [0.175, 0.15, 0.142, 0.105][k]);
  const segs: Seg[] = [];
  todos.forEach((p, i) => { for (let k = 0; k < 3; k++) segs.push({ a: pr(p[k], gr(i, k)), b: pr(p[k + 1], gr(i, k + 1)), z: (vez(p[k])[2] + vez(p[k + 1])[2]) / 2 + (i === 4 ? 0.1 : 0), dedo: i, n: k }); });
  segs.sort((m, n) => m.z - n.z);
  // (a silhueta: a palma, o pulso e todos os dedos, uma forma só)
  const fseg = (g: Seg): Forma => tubo([g.a, [mix(g.a[0], g.b[0], 0.5), mix(g.a[1], g.b[1], 0.5), mix(g.a[2], g.b[2], 0.5) * (g.n === 0 ? 1.02 : 0.99)], g.b]);
  const sil: Forma[] = [...palma, ...segs.map(fseg)];
  if (mg > 0) sil.push(tubo([no(-0.05, 0.27), no(0.25, 0.245), no(0.8, 0.31)]));
  const ini: VItem[] = [];
  for (const f of sil) ini.push({ f: f(e * 1.35), k: 0 });
  for (const f of sil) ini.push({ f: f(e / 2), k: 0.97 });
  tras.splice(aP, 0, ...ini);
  const zd = o.dentro?.z ?? 99;
  let posto = !o.dentro;
  const feito = new Set<string>();
  for (const g of segs) {
    if (!posto && g.z > zd) { tras.push(...o.dentro!.i); posto = true; }
    const alvo = o.dentro && g.z > zd ? frente : tras;
    const kk = luz(g.z);
    // (só um fio escuro em volta de cada dedo, para um se separar do outro; na frente do dado, o contorno claro também)
    const fs = fseg(g);
    if (alvo === frente) alvo.push({ f: fs(e * 1.1), k: 0 }, { f: fs(e * 0.4), k: 0.97 });
    alvo.push({ f: fs(alvo === frente ? -e * 0.25 : -e * 0.12), k: 0 }, { f: fs(-e * 0.62), k: kk });
    // (tapa a junta com o pedaço vizinho, se ele já está desenhado)
    for (const [viz, j] of [[g.n - 1, g.a], [g.n + 1, g.b]] as [number, number[]][])
      {
        // (dobrada demais, a junta é uma quina de verdade: aí o risco fica)
        if (viz > 2) continue;
        const p = todos[g.dedo];
        const v1 = [0, 1, 2].map((t) => p[g.n + 1][t] - p[g.n][t]);
        const v0 = viz < 0 ? (g.dedo < 4 ? [0, 1, 0] : [0.2, 0.35, 0.2]) : [0, 1, 2].map((t) => p[viz + 1][t] - p[viz][t]);
        const ds = (v1[0] * v0[0] + v1[1] * v0[1] + v1[2] * v0[2]) / (Math.hypot(...v1) * Math.hypot(...v0) || 1);
        if (!((viz >= 0 && feito.has(`${g.dedo}:${viz}`)) || viz < 0) || ds < 0.45) continue;
        const r = Math.max(0.05, j[2] - e * 0.6);
        const vz = viz < 0 ? pr([p[0][0] - v0[0] * 0.24, p[0][1] - v0[1] * 0.24, p[0][2] - v0[2] * 0.1]) : pr(viz < g.n ? p[viz] : p[viz + 1]);
        const me = [mix(g.a[0], g.b[0], 0.5), mix(g.a[1], g.b[1], 0.5)];
        const f = tubo([[mix(j[0], vz[0], viz < 0 ? 1 : 0.42), mix(j[1], vz[1], viz < 0 ? 1 : 0.42), r * 0.94], [j[0], j[1], r], [mix(j[0], me[0], 0.7), mix(j[1], me[1], 0.7), r * 0.96]])(0);
        alvo.push({ f, k: 0 }, { f, k: kk });
      }
    feito.add(`${g.dedo}:${g.n}`);
    // as dobras da pele em cada junta, e a unha
    const dx = g.b[0] - g.a[0];
    const dy = g.b[1] - g.a[1];
    const L = Math.hypot(dx, dy);
    if (s > 7 && L > 0.1 * s) {
      const u = [dx / L, dy / L];
      const r = g.b[2] * 0.62;
      if (g.n < 2) for (const c of [-0.05, 0.05]) alvo.push({ p: [[g.b[0] - u[1] * r + u[0] * c * s, g.b[1] + u[0] * r + u[1] * c * s], [g.b[0] + u[0] * (c + 0.03) * s, g.b[1] + u[1] * (c + 0.03) * s], [g.b[0] + u[1] * r + u[0] * c * s, g.b[1] - u[0] * r + u[1] * c * s]], c: true, apaga: true, fino: true });
      if (g.n === 2 && (g.dedo === 4 ? praNos > -0.2 : praNos < -0.2)) {
        const c = [g.b[0] - u[0] * g.b[2] * 0.15, g.b[1] - u[1] * g.b[2] * 0.15];
        const q = roda(0, 0, g.b[2] * 0.56, 12, g.b[2] * 0.72).map(([a, d]) => [c[0] + a * -u[1] - d * -u[0], c[1] + a * u[0] + d * u[1]]);
        alvo.push({ f: q, k: 0.98, t: 3 }, { p: q, apaga: true, fino: true });
      }
    }
  }
  if (!posto) frente.push(...o.dentro!.i);
  return { tras, frente };
}

