// A 3ª HISTÓRIA DO CONTADOR, «BALDE DE ÁGUA FRIA» (cap. 5; docs/cap5/historia_estrela.md): o PÓ, e os planos 1 (o clarão na janela), 2 (a palavra vem sozinha pela
// rua) e 3 (enchem os baldes). A Casa fica sempre para a DIREITA da cidade: a palavra vem de lá, os baldes vão para lá, e voltam de lá.
import { hash, rnd } from '../../scene/chalkdraw';
import { HISTORIA3_BALAO1 } from '../../story/c5contador';
import { baldeM, DA_MANTA, dedos, espelha } from './baldes';
import { fachada, Risco } from './cidadeviva';
import { jarro, noQuadril, POVO } from './diaviva';
import { andando, cl, de, EM_PE, figura, mistura, mix, roda, suave, type Pose, type Roupa, type VCena, type VGrupo, type VItem, type VNevoa } from './vivo';

type V3 = [number, number, number];

// ══ O PÓ ══ nuvens de verdade: um ruído de quatro tamanhos, guardado numa folha que se repete; várias camadas, cada uma com o tamanho, a velocidade e a altura
// dela. Anda para o lado e desce. Nunca sobe, nunca se enrola: não é fumaça
const TN = 256;
let FOLHA: Float32Array | null = null;
const folhaPo = (): Float32Array => {
  if (FOLHA) return FOLHA;
  const f = new Float32Array(TN * TN);
  const PES: [number, number][] = [[5, 0.46], [11, 0.27], [23, 0.17], [49, 0.1]];
  for (const [p, w] of PES)
    for (let y = 0; y < TN; y++) {
      const v = (y / TN) * p;
      const b = Math.floor(v);
      const fv = suave(v - b);
      for (let x = 0; x < TN; x++) {
        const u = (x / TN) * p;
        const a = Math.floor(u);
        const fu = suave(u - a);
        const h = (m: number, n: number) => hash((m % p) * 19 + p, (n % p) * 31 + p * 7);
        f[y * TN + x] += w * ((h(a, b) * (1 - fu) + h(a + 1, b) * fu) * (1 - fv) + (h(a, b + 1) * (1 - fu) + h(a + 1, b + 1) * fu) * fv);
      }
    }
  return (FOLHA = f);
};
// (x, y) em voltas da folha
export const ruido = (x: number, y: number): number => {
  const f = folhaPo();
  const u = (x - Math.floor(x)) * TN;
  const v = (y - Math.floor(y)) * TN;
  const a = Math.floor(u) % TN;
  const b = Math.floor(v) % TN;
  const a1 = (a + 1) % TN;
  const b1 = (b + 1) % TN;
  const fu = u - Math.floor(u);
  const fv = v - Math.floor(v);
  return (f[b * TN + a] * (1 - fu) + f[b * TN + a1] * fu) * (1 - fv) + (f[b1 * TN + a] * (1 - fu) + f[b1 * TN + a1] * fu) * fv;
};
export interface CamadaPo {
  l: number; // o tamanho das nuvens (unidades do desenho por volta da folha, na largura)
  v: [number, number]; // para onde anda (unidades por segundo): para o lado, e para baixo
  d: (x: number, y: number) => number; // quanto dela há neste ponto (0 = nenhuma; 0,5 = nuvens soltas; 1 = fechada)
  g?: number; // quanto de giz (a claridade)
  s?: number;
  a?: number; // achatada (1 = redonda; 2 = deitada)
  lisa?: boolean; // uma névoa só, sem beiras: o pó de longe, que apaga o que está atrás (`d` = quanto)
}
export const po = (t: number, cs: CamadaPo[], tom = 5): VNevoa => ({
  t: tom,
  nev: (x, y) => {
    let c = 0;
    let g = 0;
    for (const q of cs) {
      const d = q.d(x, y);
      if (d <= 0.02) continue;
      const s = (q.s ?? 1) * 0.37;
      const a = q.a ?? 1.5;
      const u = (x - q.v[0] * t) / q.l + s;
      const v = ((y - q.v[1] * t) * a) / q.l + s * 1.7;
      const e = 0.05 * (ruido(u * 0.9 + 0.3, v * 0.9 + 0.7) - 0.5); // (a beira torcida)
      const n = ruido(u + e, v + e);
      if (q.lisa) {
        const k = cl(d * (0.72 + 0.9 * (n - 0.2)));
        g = mix(g, cl((q.g ?? 0.42) + 0.5 * (n - 0.5), 0.08, 0.8), k);
        c = 1 - (1 - c) * (1 - k);
        continue;
      }
      const k = suave((n - 0.72 + 0.62 * d) / 0.2);
      if (k <= 0) continue;
      // (o volume: a luz vem de cima, da esquerda)
      const lu = n - ruido(u + e + 2.6 / q.l, v + e + (4.2 * a) / q.l);
      const cg = cl((q.g ?? 0.42) + 1.9 * lu, 0.1, 0.8);
      g = mix(g, cg, k);
      c = 1 - (1 - c) * (1 - k);
    }
    return [c, g];
  },
});
export const noTom = (i: VItem[], t: number): VItem[] => i.map((q) => (('p' in q && q.apaga) || (q.t !== undefined && (q.t >= 4 || q.t < 0)) ? q : { ...q, t }));
// quem anda com o balde na mão: `d` = para onde; `mao` = a de cá. O balde pende da alça, e balança com o passo
export const comBalde = (x: number, y: number, h: number, fase: number, d: 1 | -1, r: Roupa, o: { corre?: number; rem?: boolean; t?: number; agua?: number; cab?: number; vento?: number; pose?: Pose } = {}): VItem[] => {
  // (desenhado sempre para a direita, e virado no espelho)
  const p = o.pose ?? andando(fase, 1, o.corre ?? 0);
  const m = [x + 0.075 * h + 0.012 * h * Math.sin(fase), y - (0.425 + 0.008 * Math.cos(fase * 2)) * h];
  const s = 0.235 * h;
  const ang = 3 * Math.sin(fase * 2 + 0.6) * (1 + (o.corre ?? 0));
  const b = [m[0] - Math.sin((ang * Math.PI) / 180) * 1.12 * s, m[1] + 1.12 * s];
  const f = [...figura(x, y, h, { ...p, cab: (p.cab ?? 0) + (o.cab ?? 0) }, { ...r, rosto: 1, vento: o.vento ?? -0.1, pegaE: [m[0], m[1], -1] }), ...baldeM(b[0], b[1], s, ang, { agua: o.agua ?? 1, alca: 1, remendo: o.rem, t: o.t }), ...dedos(m, 0, h)];
  return d < 0 ? espelha(f, x) : f;
};

// ══ 1 · O CLARÃO ══ um quarto, de noite. O da manta dorme, de costas para a janela. A janela fica toda branca, um segundo. Depois treme tudo; ele se senta e
// olha: só estrelas
export const T1 = { clarao: 1.3, apaga: 2.3, baque: 2.6, senta: 3.05, olha: 3.95 };
export const oClarao = (t: number): VCena => {
  const cla = de(t, T1.clarao, T1.clarao + 0.1) * (1 - de(t, T1.apaga - 0.16, T1.apaga));
  const an = cl((t - T1.clarao) / (T1.apaga - T1.clarao)); // (a luz corre)
  const tr = t < T1.baque ? 0 : Math.exp(-(t - T1.baque) * 2.6);
  const sx = 0.5 * tr * Math.sin(t * 61);
  const sy = 0.35 * tr * Math.sin(t * 53 + 1);
  const pa: VItem[] = [];
  // as três faces do quarto: a do fundo, a da esquerda, o chão; e o teto com as vigas
  const CX = 25;
  const CY = 38;
  const TY = -5;
  const fu = [[CX, TY], [130, TY], [130, CY], [CX, CY]];
  const es = [[CX, TY], [CX, CY], [-10, 57], [-10, -22]];
  const ch = [[CX, CY], [130, CY], [130, 64], [-10, 64], [-10, 57]];
  const luz = 0.07 + 0.2 * cla;
  pa.push({ f: es, k: 0 }, { f: es, k: 0.05 + 0.05 * cla, t: 4 }, { f: fu, k: 0 }, { f: fu, k: luz, t: 4 }, { f: ch, k: 0 }, { f: ch, k: 0.1 + 0.12 * cla, t: 4 });
  const q = rnd(101);
  for (let k = 0; k < 46; k++) { const x = CX + 2 + q() * 92; const y = TY + 3 + q() * 38; pa.push({ p: [[x, y], [x + 2 + 2.4 * q(), y], [x + 4, y + 1.7]], fino: true, t: 4 }); }
  for (let k = 0; k < 14; k++) { const u = q(); const v = q(); const x = mix(CX, -10, u); const y = mix(mix(TY, -22, u), mix(CY, 57, u), v); pa.push({ p: [[x, y], [x - 3, y + mix(-1.4, 1.7, v)]], fino: true, t: 4 }); }
  for (let k = 0; k < 9; k++) { const x = CX + 4 + k * 13; pa.push({ p: [[x, CY], [60 + (x - 60) * 1.9, 64]], fino: true, t: 4 }); }
  for (const y of [42.5, 49]) pa.push({ p: [[mix(CX, -10, (y - CY) / 19), y], [130, y]], fino: true, t: 4 });
  // (as vigas do teto; um molho de ervas e uma réstia de alho pendurados)
  for (const x of [36, 58, 80, 102]) { const f = [[x, TY], [x + 5, TY], [60 + (x + 5 - 60) * 1.5, -14], [60 + (x - 60) * 1.5, -14]]; pa.push({ f, k: 0 }, { f, k: 0.3, t: 5 }, { f: roda(x + 2.5, TY + 1.4, 2, 12, 1.7), k: 0 }, { f: roda(x + 2.5, TY + 1.4, 2, 12, 1.7), k: 0.36, t: 5 }, { p: roda(x + 2.5, TY + 1.4, 2, 12, 1.7), fino: true, t: 1 }); }
  const bal = 0.5 * Math.sin(t * 1.3) + 2.6 * tr * Math.sin(t * 9);
  for (const [x, n] of [[66, 5], [70.5, 4]]) { const p = [[x, TY + 2], [x + bal * 0.4, TY + 6], [x + bal, TY + 11]]; pa.push({ p, c: true, fino: true, t: 1 }); for (let k = 0; k < n; k++) for (const l of [-1, 1]) pa.push({ p: [[x + bal * (0.4 + 0.12 * k), TY + 5.4 + k * 1.3], [x + bal * (0.5 + 0.12 * k) + l * 1.5, TY + 7.2 + k * 1.35]], e: 0.45, t: 5 }); }
  pa.push({ p: [[CX, TY], [CX, CY], [-10, 57]], e: 0.45, t: 5 }, { p: [[CX, CY], [130, CY]], e: 0.45, t: 5 }, { p: [[-10, -22], [CX, TY], [130, TY]], e: 0.45, t: 5 });
  // ── o quadrado de luz ── corre pela parede da esquerda, do fundo para cá, e pelo chão
  if (cla > 0.02) {
    const u0 = mix(-0.15, 0.62, an);
    const pt = (u: number, v: number): number[] => [mix(CX, -10, u), mix(mix(TY, -22, u), mix(CY, 57, u), v)];
    const a = Math.max(0, u0);
    const b = Math.min(1, u0 + 0.42);
    if (b > a) { const f = [pt(a, 0.34), pt(b, 0.3), pt(b, 0.72), pt(a, 0.7)]; pa.push({ f, k: 0.74 * cla, t: 2, v: true }); const m = (a + b) / 2; pa.push({ p: [pt(m, 0.31), pt(m, 0.71)], apaga: true, e: 1 }, { p: [pt(a, 0.52), pt(b, 0.51)], apaga: true, e: 1 }); }
    const c0 = mix(76, 12, an);
    const f = [[c0 + 6, CY + 0.6], [c0 + 27, CY + 0.6], [c0 + 26 - 14 * an, 60], [c0 - 6 - 16 * an, 60]].map(([x, y]) => [Math.max(x, mix(CX, -10, (y - CY) / 19)), y]);
    pa.push({ f, k: 0.6 * cla, t: 1, v: true });
  }
  // ── a janela ── um vão fundo na parede; lá fora, estrelas
  const jx = 78;
  const jy = 3;
  const jw = 24;
  const jh = 19;
  const ja: VItem[] = [];
  const mo = [[jx - 2.6, jy - 2.4], [jx + jw + 2.6, jy - 2.4], [jx + jw + 2.6, jy + jh + 2.6], [jx - 2.6, jy + jh + 2.6]];
  const va = [[jx, jy], [jx + jw, jy], [jx + jw, jy + jh], [jx, jy + jh]];
  ja.push({ f: mo, k: 0 }, { f: mo, k: 0.36 + 0.3 * cla, t: cla > 0.3 ? 1 : 5 }, { f: va, k: 0 });
  if (cla > 0.02) ja.push({ f: va, k: cla, t: 9 });
  else {
    const e = rnd(41);
    for (let k = 0; k < 24; k++) { const x = jx + 1.2 + e() * (jw - 2.4); const y = jy + 1 + e() * (jh - 3.4); const b = 0.16 + 0.24 * e() ** 2; ja.push({ dot: [x, y, b * (0.8 + 0.3 * Math.sin(t * 3 + k * 1.7))], t: k % 4 ? 1 : 3 }); if (k % 9 === 0) ja.push({ p: [[x - 1, y], [x + 1, y]], fino: true, t: 1 }, { p: [[x, y - 1], [x, y + 1]], fino: true, t: 1 }); }
    // (a serra, lá longe, e dois telhados)
    const s = [[jx, jy + jh], [jx, jy + 15.4], [jx + 6, jy + 13.8], [jx + 12, jy + 15.6], [jx + 18, jy + 14.2], [jx + jw, jy + 16], [jx + jw, jy + jh]];
    ja.push({ f: s, k: 0 }, { f: s, k: 0.16, t: 4 }, { p: s.slice(1, 6), fino: true, t: 5 });
  }
  ja.push({ p: [[jx + jw / 2, jy], [jx + jw / 2, jy + jh]], e: 1.5, apaga: true }, { p: [[jx + jw / 2, jy], [jx + jw / 2, jy + jh]], e: 0.6, t: cla > 0.3 ? 4 : 5 }, { p: [[jx, jy + jh * 0.45], [jx + jw, jy + jh * 0.45]], e: 1.5, apaga: true }, { p: [[jx, jy + jh * 0.45], [jx + jw, jy + jh * 0.45]], e: 0.6, t: cla > 0.3 ? 4 : 5 });
  ja.push({ p: [...va, va[0]], e: 0.5 }, { p: [...mo, mo[0]], e: 0.5, t: 1 }, { f: [[jx - 4, jy + jh + 2.4], [jx + jw + 4, jy + jh + 2.4], [jx + jw + 4, jy + jh + 4.4], [jx - 4, jy + jh + 4.4]], k: 0.6, t: 1 });
  // ── a prateleira ── três potes; o da ponta treme, anda um pouco, e não cai
  const pr: VItem[] = [];
  const an2 = 1.7 * de(t, T1.baque, T1.baque + 0.8);
  pr.push({ f: [[34, 16.4], [66, 16.4], [66, 18.4], [34, 18.4]], k: 0 }, { f: [[34, 16.4], [66, 16.4], [66, 18.4], [34, 18.4]], k: 0.6, t: 1 }, { p: [[34, 18.4], [66, 18.4]], fino: true });
  for (const x of [38, 62]) pr.push({ p: [[x, 18.4], [x, 22.6], [x + (x < 50 ? 3 : -3), 18.4]], e: 0.5, t: 5 });
  pr.push(...noTom(jarro(40, 16.3, 8.4, 1.5 * tr * Math.sin(t * 47)), 1), ...baldeM(49.4, 14.2, 4.2, 0, {}), ...noTom(jarro(58.4 + an2, 16.3, 10.4, 9 * tr * Math.sin(t * 44)), 2));
  // ── a cama e ele ──
  const ca: VItem[] = [];
  const HX = 62;
  const HY = 43.4;
  const h = 45;
  const to = [[24, 43.6], [101, 43.6], [106, 50], [18, 50]];
  const fr = [[18, 50], [106, 50], [106, 54.6], [18, 54.6]];
  ca.push({ f: [[16, 55.4], [110, 55.4], [112, 58.6], [14, 58.6]], k: 0.7, x: true }, { f: to, k: 0 }, { f: to, k: 0.34, t: 0 }, { f: fr, k: 0 }, { f: fr, k: 0.2, t: 5 });
  for (let k = 0; k < 9; k++) ca.push({ p: [[22 + k * 10.4, 50], [22 + k * 10.4, 54.6]], fino: true, t: 5 });
  ca.push({ p: [...to, to[0]], e: 0.5 }, { p: [[18, 50], [18, 54.6], [106, 54.6], [106, 50]], e: 0.5, t: 1 });
  for (const x of [20, 103]) ca.push({ f: [[x, 54.6], [x + 3, 54.6], [x + 2.6, 57.6], [x + 0.4, 57.6]], k: 0.5, t: 5 });
  // (o travesseiro de palha)
  const tv = [[29, 41.6], [33, 39.8], [41, 39.6], [46.4, 41], [47, 45], [43, 46.6], [32, 46.6], [28.4, 45]];
  ca.push({ f: tv, k: 0 }, { f: tv, k: 0.66, t: 1 }, { p: [...tv, tv[0]], c: true, e: 0.45 }, { p: [[32, 43], [37, 42.4], [43, 43.4]], c: true, apaga: true, fino: true });
  const u = de(t, T1.senta, T1.senta + 0.72);
  const passa = Math.sin(cl((t - T1.senta) / 0.9) * Math.PI) * 3;
  const resp = Math.sin(t * 2.1) * (1 - u);
  const olha = de(t, T1.olha - 0.2, T1.olha + 0.05);
  const inc = mix(-82 + 0.8 * resp, 7, u) + passa;
  const pose: Pose = { le: [82, 86], ld: [86, 88], be: [40, 60], bd: [40, 60], inc, cab: mix(4, -3, u) - 9 * olha };
  const mo1 = [mix(HX - 0.3 * h, HX - 0.16 * h, u), mix(HY - 1.4, HY + 0.6, u)];
  const mo2 = [mix(HX - 0.25 * h, HX + 0.17 * h, u), mix(HY + 1.4, HY - 1.4, u)];
  const el = noQuadril(HX, HY, h, pose, { ...DA_MANTA, rosto: olha > 0.5 ? 1 : 0, chora: 1 - de(t, T1.baque + 0.1, T1.baque + 0.3), pasmo: 0.55 * de(t, T1.senta + 0.3, T1.olha), pegaE: [mo1[0], mo1[1], u > 0.5 ? -1 : 1], pegaD: [mo2[0], mo2[1], u > 0.5 ? 1 : -1] });
  // (a coberta: por cima das pernas; dormindo, sobe até o peito)
  const cb = mix(HX - 0.17 * h, HX + 0.02 * h, u);
  const alt = mix(HY - 0.115 * h + 0.35 * resp, HY - 0.075 * h, u);
  const co = [[cb, HY + 4.4], [cb - 0.6, alt + 1.6], [cb + 3, alt], [HX + 9, HY - 4.6 + 0.2 * resp], [HX + 17, HY - 3.6], [HX + 23, HY - 5.2], [HX + 27, HY - 3.4], [HX + 28.5, HY + 2], [HX + 30, HY + 7.6], [HX + 14, HY + 8.6], [cb + 7, HY + 8]];
  const cob: VItem[] = [{ f: co, k: 0 }, { f: co, k: 0.42, t: 0 }, { p: [...co, co[0]], c: true, e: 0.5 }];
  for (const [a, b] of [[0.2, 0.5], [0.45, 0.6], [0.72, 0.8]]) cob.push({ p: [[mix(cb, HX + 28, a), alt + 2.4], [mix(cb, HX + 28, (a + b) / 2) + 1, HY + 2.4], [mix(cb, HX + 28, b), HY + 6.6]], c: true, apaga: true, fino: true });
  cob.push({ p: Array.from({ length: 25 }, (_, k) => [mix(cb + 2, HX + 28.6, k / 24), HY + 5.6 + (k % 2 ? 0.8 : -0.8)]), apaga: true, e: 0.45 });
  // ── o pó do teto ──
  const pd: VItem[] = [];
  for (let k = 0; k < 90; k++) {
    const t0 = T1.baque + 0.9 * hash(k, 3) ** 1.5;
    const s = t - t0;
    if (s < 0) continue;
    const x = [38.5, 60.5, 82.5, 104.5][k % 4] + (hash(k, 4) - 0.5) * 9;
    const v = 7 + 12 * hash(k, 5);
    const y = TY + 3 + v * s + 4 * s * s;
    if (y > 57) continue;
    pd.push(k % 3 ? { dot: [x + 0.5 * Math.sin(s * 3 + k), y, 0.14 + 0.14 * hash(k, 6)], t: k % 2 ? 5 : 1 } : { p: [[x, y - 1.4], [x, y]], fino: true, t: 5 });
  }
  const g: VGrupo[] = [{ i: pa, ferve: 0 }, { i: ja, ferve: 4 }, { i: pr, ferve: 2 }, { i: ca, ferve: 0 }, { i: el, ferve: 2 }, { i: cob, ferve: 3 }, { i: pd }];
  const cai = po(t, [{ l: 70, v: [1.5, 7], g: 0.3, a: 0.6, d: (x, y) => (0.62 * (1 - cl((y - TY) / 30)) * de(t, T1.baque, T1.baque + 0.35) * (1 - de(t, T1.baque + 0.6, 4.6))) * (x > CX ? 1 : 0.5) }], 5);
  if (t > T1.baque) g.push({ i: [], nev: [cai] });
  for (const x of g) { x.dx = sx; x.dy = sy; }
  return { g, luz: 0.3 * cla, escuro: 0.32 * (1 - cla) };
};

// ══ 2 · A PALAVRA VEM SOZINHA ══ a rua, à altura das pessoas, no fim da noite. O pó fecha tudo depois de duas casas. O balão sai de dentro dele, sem dono, o
// rabicho solto atrás como um fio de pipa. Cada porta por onde ele passa se abre. Ele segue e sai do quadro; todos olham para o lado de onde ele veio: só pó
export const T2 = { balao: 0.55, portas: [1.75, 2.6, 3.4], sai: 4.35 };
const PORTAS2 = [4.75, 1.95, -0.7]; // (onde fica cada uma, na rua)
export const aPalavraVem = (t: number): VCena => {
  const R = new Risco({ p: [0.1, 1.62, -7.5], yaw: 16, pitch: 0.6, f: 122 });
  const g: VGrupo[] = [];
  // ── a rua ── casas de pedra, umas encostadas nas outras; os telhados de trás; o chão de laje
  for (const [x, w, hh, s] of [[14, 5, 6.2, 5], [8.6, 5.4, 5.4, 9], [2.6, 6, 6.4, 14], [-3.6, 6.2, 5.6, 21]] as const) R.bota(60 + x, R.caixa(x, 0, 9, x + w, hh, 13, { na: fachada(R, s, 2.6, hh - 2.6, 24, false) }), true);
  for (const [x, w, hh, s] of [[13.4, 4, 3.5, 3], [10.6, 2.8, 3.1, 4], [7.1, 3.5, 3.6, 5], [3.9, 3.2, 3.2, 6], [0.8, 3.1, 3.7, 7], [-2.4, 3.2, 3.3, 8]] as const) {
    const at = (u: number, y: number): V3 => [x + u * w, y, 3];
    const i = R.caixa(x, 0, 3, x + w, hh, 8, { fr: 0.24 });
    const q = rnd(s * 71);
    for (let k = 0; k < 15; k++) { const a = q() * 0.86; const y = 0.2 + q() * (hh - 1.2); i.push(...R.r([at(a, y), at(a + 0.13, y), at(a + 0.13, y + 0.2)], { fino: true, t: 4 })); }
    i.push(...R.r(Array.from({ length: 23 }, (_, k): V3 => at(k / 22, hh - (k % 2 ? 0.52 : 0.26))), { fino: true }));
    for (let k = 0; k < 5; k++) i.push(...R.f([at(0.1 + k * 0.2, hh - 0.86), at(0.1 + k * 0.2, hh - 0.7), at(0.15 + k * 0.2, hh - 0.7), at(0.15 + k * 0.2, hh - 0.86)], 0.8, 5));
    // (a janela, fechada)
    const jx = s % 2 ? 0.8 : 0.1;
    const ja = [at(jx, 1.4), at(jx, 2.2), at(jx + 0.13, 2.2), at(jx + 0.13, 1.4)];
    i.push(...R.f(ja, 0), ...R.r([...ja, ja[0]], { fino: true }), ...R.r([at(jx + 0.065, 1.4), at(jx + 0.065, 2.2)], { fino: true, t: 5 }));
    R.bota(20 - x * 0.1, i, true);
  }
  R.o.sort((a, b) => b.d - a.d);
  const ch: VItem[] = [...R.f([[-20, 0, 3], [40, 0, 3], [40, 0, -7], [-20, 0, -7]], 0), ...R.f([[-20, 0, 3], [40, 0, 3], [40, 0, -7], [-20, 0, -7]], 0.13, 5)];
  for (const z of [2.2, 1, -0.6, -2.4]) ch.push(...R.r([[-20, 0, z], [40, 0, z]], { fino: true, t: z > 0.5 ? 5 : 4 }));
  for (let x = -8; x < 26; x += 1.5) for (const [k, z0, z1] of [[0, 3, 2.2], [0.7, 2.2, 1], [0.2, 1, -0.6], [0.9, -0.6, -2.4]]) ch.push(...R.r([[x + k, 0, z0], [x + k, 0, z1]], { fino: true, t: 4 }));
  ch.push(...R.r([[-20, 0, 3], [40, 0, 3]], { e: 0.4, t: 1 }));
  g.push({ i: R.o.flatMap((o) => o.i).filter((q) => q.t !== 6), ferve: 0 }, { i: ch, ferve: 0 }); // (nenhuma janela acesa)
  // ── as portas ── de madeira, em arco; abrem para dentro, e alguém sai
  const pt: VItem[] = [];
  const RS: [Roupa, number][] = [[POVO[2], 1.66], [POVO[1], 1.76], [DA_MANTA, 1.78]];
  const quem: { z: number; i: VItem[] }[] = [];
  PORTAS2.forEach((x, n) => {
    const a = de(t, T2.portas[n], T2.portas[n] + 0.34);
    const w = 0.52;
    const arco = (z: number, m = 0): V3[] => [[x - w - m, 0, z], [x - w - m, 1.6 + m, z], [x - w * 0.6, 2.02 + m, z], [x, 2.14 + m, z], [x + w * 0.6, 2.02 + m, z], [x + w + m, 1.6 + m, z], [x + w + m, 0, z]];
    const v = arco(2.98);
    const mo = arco(2.98, 0.16);
    pt.push(...R.f(mo, 0), ...R.f(mo, 0.6, 1), ...R.r(mo, { e: 0.4 }), ...R.f(v, 0));
    // (a folha: gira na dobradiça da esquerda, para dentro)
    const g2 = a * 78 * (Math.PI / 180);
    const fo = arco(0).map(([px, py]): V3 => { const d = px - (x - w); return [x - w + d * Math.cos(g2), py, 3 + d * Math.sin(g2)]; });
    pt.push(...R.f(fo, 0), ...R.f(fo, mix(0.4, 0.2, a), 0), ...R.r([...fo, fo[0]], { e: 0.4, t: 1 }));
    for (const d of [0.3, 0.55, 0.8]) { const e = d * 2 * w; pt.push(...R.r([[x - w + e * Math.cos(g2), 0.05, 3 + e * Math.sin(g2)], [x - w + e * Math.cos(g2), 1.9, 3 + e * Math.sin(g2)]], { apaga: true, fino: true })); }
    pt.push(...R.r(v, { e: 0.35, t: 1 }), ...R.f([[x - w - 0.2, 0, 2.6], [x + w + 0.2, 0, 2.6], [x + w + 0.2, 0.0, 3], [x - w - 0.2, 0, 3]], 0.6, 0));
    // quem sai: dá dois passos, para, e olha para o pó
    const [r, hh] = RS[n];
    const u = de(t, T2.portas[n] + 0.26, T2.portas[n] + 1.05);
    if (u <= 0) return;
    const z = mix(3.6, 1.5 - 0.35 * n, u);
    const q = R.L.ponto([x - 0.1 * u, 0, z]);
    if (!q) return;
    const h = hh * q.k;
    const anda2 = u < 1 ? Math.sin(u * Math.PI) : 0;
    const ol = de(t, T2.portas[n] + 0.75, T2.portas[n] + 1.1);
    const p = mistura({ ...EM_PE, inc: 3 * ol, cab: 2 * ol, be: [-14, -6], bd: [mix(14, 24, ol), mix(6, 44, ol)] }, andando(u * 7, 1), 0.55 * anda2);
    // (dentro da porta, o batente corta o corpo: só aparece quem já passou do vão)
    const f = figura(q.x, q.y, h, p, { ...r, rosto: ol > 0.45 ? 1 : 0, pasmo: 0.7 * ol, vento: -0.35 + 0.1 * Math.sin(t * 3 + n) });
    quem.push({ z: q.z, i: [{ f: roda(q.x, q.y, 0.2 * h, 12, 0.03 * h), k: 0.7, x: true }, ...f] });
  });
  g.push({ i: pt, ferve: 0 });
  // ── o pó de trás ── fecha a rua, à direita, e o céu
  const fecha = (x: number) => cl((x - 74) / 34);
  g.push({ i: [], nev: [po(t, [{ l: 170, v: [-3, 0.5], g: 0.42, s: 12, lisa: true, d: (x, y) => 1.15 * suave((x - 66) / 34) + 0.3 * cl((22 - y) / 30) }, { l: 150, v: [-5, 0.6], g: 0.3, s: 1, d: (x, y) => 0.34 + 1.1 * fecha(x) - 0.012 * (y - 10) }, { l: 84, v: [-9, 1], g: 0.4, s: 4, d: (x, y) => 0.08 + 1.3 * fecha(x) + 0.16 * cl((y - 40) / 14) }])] });
  quem.sort((a, b) => b.z - a.z);
  g.push({ i: quem.flatMap((q) => q.i), ferve: 2 });
  // (o de perto: ralo, mais depressa)
  g.push({ i: [], nev: [po(t, [{ l: 120, v: [-17, 2], g: 0.46, s: 7, d: (x, y) => 0.13 + 0.62 * cl((x - 88) / 34) + 0.22 * cl((y - 47) / 12) }])] });
  const gr: VItem[] = [];
  for (let k = 0; k < 90; k++) gr.push({ dot: [((((hash(k, 1) * 140 - t * (6 + 9 * hash(k, 3))) % 140) + 140) % 140) - 10, ((hash(k, 2) * 74 + t * (1.5 + 2 * hash(k, 4))) % 74) - 12, 0.13 + 0.13 * hash(k, 5)], t: k % 3 ? 5 : 1 });
  g.push({ i: gr });
  // ── o balão ── vem do fundo da rua, cresce, passa rente às portas, sai
  const v = (t - T2.balao) / (T2.sai - T2.balao);
  const xw = mix(11.4, -4.6, v);
  const q = R.L.ponto([xw, 1.5 + 0.05 * Math.sin(t * 2.6), mix(1.6, -0.7, cl(v))]);
  const b: VCena['b'] = [];
  if (q && v > -0.12 && v < 1.15) {
    const s = 0.094 * q.k;
    const dir = q.x + 4 * s;
    const fio = Array.from({ length: 12 }, (_, k) => { const m = k / 11; return [dir + m * 31 * s, q.y + 4.4 * s * m + 2.6 * m * Math.sin(m * 6.4 - t * 6.5)]; });
    b.push({ w: HISTORIA3_BALAO1, x: q.x, y: q.y, tx: 0, ty: 0, s, livre: true, fio, some: (x, y) => cl((x - 84 + 14 * (ruido(x / 90 + t * 0.05, y / 60) - 0.5) * 2) / 26) });
  }
  return { g, b, dia: 0.25, escuro: 0.06 };
};
