// A GENTE DOS MURAIS DAS SALAS (DESIGN.md §324; pedido do Pedro, 28/12): a mesma gente dos filmes do Contador (`ui/conto/gente.ts`: corpo inteiro, num
// bloco só, com roupa e rosto), riscada para uma PAREDE: o contorno e o sulco em volta têm sempre a mesma grossura (~1,5 px do desenho), e a roupa tem um tom
// liso, para se ler a 5 m. O `gente.ts` não muda: daqui só se chama a `figura` dele, e o corpo aos pedaços que ela entrega (`coleta`) é fechado com o
// contorno da parede. Unidades: as dos murais (40 por metro).
import { chapa, figura, tubo, uniao, type Corpo, type Forma, type Parte } from '../ui/conto/gente';
import { HORA, type Pose, type Roupa, type VItem } from '../ui/conto/vivo';
import type { CMassa } from './muralgiz';

export { chapa, tubo };
const FIO = 0.52; // o contorno (unidades)
const SULCO = 0.42; // o sulco escuro em volta dele

const leva = (i: VItem[], x: number, y: number, s: number): VItem[] =>
  i.map((q) => {
    const r = (p: number[][]) => p.map(([a, b]) => [x + a * s, y + b * s]);
    if ('f' in q) return { ...q, f: r(q.f) };
    if ('p' in q) return { ...q, p: r(q.p), ...(q.e === undefined ? {} : { e: q.e * s }) };
    if ('dot' in q) return { ...q, dot: [x + q.dot[0] * s, y + q.dot[1] * s, q.dot[2] * s] as [number, number, number] };
    return q;
  });

// UM CORPO É UMA FORMA SÓ: o `corpoSo` dos filmes, refeito para a parede (o mesmo resultado; aqui, os murais todos nascem ao abrir o jogo, e a conta de que
// ponto cai dentro de que parte só se faz quando as caixas das duas se tocam)
interface Peca { f: number[][]; a: number; b: number; c: number; d: number }
const peca = (f: number[][]): Peca => {
  let [a, b, c, d] = [1e9, -1e9, 1e9, -1e9];
  for (const [x, y] of f) { if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y; }
  return { f, a, b, c, d };
};
const dentroDe = (x: number, y: number, p: Peca) => {
  if (x < p.a || x > p.b || y < p.c || y > p.d) return false;
  const q = p.f;
  let c = false;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > y !== q[j][1] > y && x < ((q[j][0] - q[i][0]) * (y - q[i][1])) / (q[j][1] - q[i][1]) + q[i][0]) c = !c;
  return c;
};
const umCorpo = (ps: Parte[], e: number, halo: number, eFio: number): VItem[] => {
  const i: VItem[] = [];
  for (const p of ps) for (const f of p.fs) i.push({ f: f(e / 2 + halo), k: 0 });
  for (const p of ps) for (const f of p.fs) i.push({ f: f(e / 2), k: 0.97 });
  const antes: Peca[] = [];
  for (const p of ps) {
    const meus = p.fs.map((f) => peca(f(-e / 2)));
    for (const m of meus) i.push({ f: m.f, k: p.k, t: p.t });
    if (!p.mudo)
      for (const m of meus) {
        const viz = antes.filter((a) => a.a < m.b && a.b > m.a && a.c < m.d && a.d > m.c);
        if (!viz.length) continue;
        let l: number[][] = [];
        const fecha = () => { if (l.length > 1) i.push({ p: l, apaga: true, e: eFio }); l = []; };
        for (let k = 0; k <= m.f.length; k++) {
          const q = m.f[k % m.f.length];
          if (!(p.nos ?? []).some((c) => (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 < c[2] ** 2) && viz.some((a) => dentroDe(q[0], q[1], a)) && !meus.some((o) => o !== m && dentroDe(q[0], q[1], o))) l.push(q);
          else fecha();
        }
        fecha();
      }
    if (p.dep) i.push(...p.dep);
    antes.push(...meus);
  }
  return i;
};

// alguém, de pé em (x, gy), com `h` de altura. As mãos (`pegaE`, `pegaD`) vão a pontos do desenho: o braço tem o comprimento dele, e pára onde chegar.
// `det`: a altura para a qual a `figura` escolhe o detalhe (38 = o rosto inteiro)
export interface Alguem extends Roupa {
  det?: number;
  fio?: number;
}
export function gente(x: number, gy: number, h: number, p: Pose, r: Alguem = {}): CMassa & { c: Corpo } {
  const { det = 38, fio = FIO, ...o } = r;
  const s = h / det;
  const q = (a?: number[]) => (a ? [(a[0] - x) / s, (a[1] - gy) / s, ...a.slice(2)] : undefined);
  let c!: Corpo;
  const t = HORA.t; // (o relógio dos filmes: a respiração e o balanço saem dele; aqui, sempre o mesmo instante)
  HORA.t = 0;
  figura(0, 0, det, p, { semPiscar: true, ...o, pegaE: q(o.pegaE), pegaD: q(o.pegaD), cotE: q(o.cotE), cotD: q(o.cotD), soBracos: true, coleta: (k) => (c = k) }); // (`soBracos`: só poupa a conta do desenho que ela faria; o corpo inteiro vem pela `coleta`)
  HORA.t = t;
  // (o que na parede é só sujeira: os fios claros do cabelo, as dobras da manga, os riscos entre os dedos)
  const ps = c.ps.map((k) => ({ ...k, dep: k.dep?.filter((i) => !('p' in i && i.fino && (!i.apaga || k.br))) }));
  return { v: leva(umCorpo(ps, fio / s, SULCO / s, 0.3 / s), x, gy, s), c };
}
// várias formas numa massa só, com o contorno e o sulco da parede: `k` = o tom (0..1)
export const massa = (fs: Forma[], k: number, o: { t?: number; fio?: number } = {}): VItem[] => uniao(fs, { k, e: o.fio ?? FIO, t: o.t, halo: SULCO });

// o BRASEIRO da Casa (o mesmo desenho de `muralgiz.braseiro`: o pé, a haste com o nó, a bacia com a faixa riscada, a borda), cheio; as medidas são as dele.
// `fogo` = a altura da chama (0 = apagado: os carvões na bacia)
export function braseiroCheio(cx: number, gy: number, w: number, fogo = 0): CMassa {
  const top = gy - w * 1.08;
  const bh = w * 0.36;
  const mid = (top + bh + gy) / 2;
  const X = (u: number) => cx + w * u;
  const v: VItem[] = [];
  if (fogo > 0) {
    // (uma chama de verdade é uma só: larga na bacia, com a barriga baixa, e três pontas que dobram para o mesmo lado, a do meio a mais alta)
    const F = (P: number[][]): Forma => chapa(P.map(([a, b]) => [X(a), top + 0.5 - fogo * b]), 1);
    v.push(...massa([F([[-0.34, 0], [-0.47, 0.16], [-0.46, 0.36], [-0.34, 0.6], [-0.34, 0.8], [-0.34, 0.8], [-0.2, 0.6], [-0.17, 0.44], [-0.12, 0.62], [-0.12, 0.88], [-0.02, 1.26], [-0.02, 1.26], [0.12, 0.96], [0.17, 0.72], [0.17, 0.5], [0.25, 0.62], [0.27, 0.78], [0.36, 1.0], [0.36, 1.0], [0.44, 0.66], [0.48, 0.34], [0.46, 0.16], [0.34, 0]])], 0.72));
    // (o miolo, mais claro)
    v.push({ f: F([[-0.22, 0], [-0.26, 0.18], [-0.2, 0.36], [-0.12, 0.34], [-0.04, 0.56], [-0.02, 0.84], [-0.02, 0.84], [0.07, 0.56], [0.08, 0.34], [0.2, 0.36], [0.28, 0.54], [0.28, 0.54], [0.3, 0.2], [0.24, 0]])(0), k: 1 });
    for (const [dx, a, r] of [[-0.36, 1.0, 0.42], [0.36, 1.18, 0.42], [-0.12, 1.3, 0.36]]) v.push({ dot: [X(dx), top - fogo * a, r], t: 1 });
  } else for (const [u, r] of [[-0.3, 0.07], [-0.1, 0.09], [0.12, 0.075], [0.31, 0.065]]) v.push(...massa([(d) => chapa([[X(u) - w * r, top + 0.5], [X(u) - w * r * 0.6, top - w * r], [X(u) + w * r * 0.7, top - w * r * 1.1], [X(u) + w * r * 1.1, top + 0.5]], 1)(d)], 0.3));
  // o pé, a haste, o nó
  v.push(
    ...massa(
      [
        chapa([[X(-0.36), gy], [X(-0.13), gy - w * 0.12], [X(0.13), gy - w * 0.12], [X(0.36), gy]], 1),
        chapa([[X(-0.075), top + bh * 0.8], [X(-0.05), mid], [X(-0.1), gy - w * 0.08], [X(0.1), gy - w * 0.08], [X(0.05), mid], [X(0.075), top + bh * 0.8]], 0),
        tubo([[X(-0.12), mid, w * 0.04], [X(0.12), mid, w * 0.04]]),
      ],
      0.6,
    ),
  );
  // a bacia, com a faixa de dentes, e a borda por cima
  v.push(...massa([chapa([[X(-0.5), top], [X(-0.45), top + bh * 0.55], [X(-0.27), top + bh], [X(0.27), top + bh], [X(0.45), top + bh * 0.55], [X(0.5), top]], 1)], 0.68));
  if (w >= 8) v.push({ p: Array.from({ length: 9 }, (_, k) => [X(-0.36 + k * 0.09), top + bh * (k % 2 ? 0.66 : 0.34)]), apaga: true, e: 0.42 });
  v.push(...massa([tubo([[X(-0.54), top, w * 0.035], [X(0.54), top, w * 0.035]])], 0.97));
  return { v };
}

// a MOLDURA cheia: em cima e embaixo, um friso claro e uma fileira de dentes (o dente de serra do Contador, cortado na laje); mede o mesmo que a de `muralgiz.moldura`
export function molduraCheia(w: number, h: number, dente = 3.4, alt = 1.9, m = 1.2): CMassa {
  const v: VItem[] = [];
  const n = Math.round((w - 2 * m) / dente);
  const d = (w - 2 * m) / n;
  for (const [y, s] of [[m, 1], [h - m, -1]]) {
    v.push({ f: [[m - 0.3, y - 0.75 * s], [w - m + 0.3, y - 0.75 * s], [w - m + 0.3, y + (alt + 1) * s], [m - 0.3, y + (alt + 1) * s]], k: 0 });
    v.push({ f: [[m, y - 0.4 * s], [w - m, y - 0.4 * s], [w - m, y + 0.35 * s], [m, y + 0.35 * s]], k: 0.86 });
    for (let k = 0; k < n; k++) v.push({ f: [[m + k * d + 0.2, y + 0.72 * s], [m + (k + 1) * d - 0.2, y + 0.72 * s], [m + (k + 0.5) * d, y + (alt + 0.72) * s]], k: 0.74 });
  }
  return { v };
}
// o chão de um quadro: uma faixa de terra, com a beira de cima clara, desigual, e umas pedras
export function chaoCheio(x0: number, x1: number, y: number): CMassa {
  const v: VItem[] = [];
  const o = (x: number) => 0.14 * Math.sin(x * 0.9) + 0.1 * Math.sin(x * 2.3 + 1);
  const n = Math.max(4, Math.round((x1 - x0) / 2));
  const cima = Array.from({ length: n + 1 }, (_, k) => { const x = x0 + ((x1 - x0) * k) / n; return [x, y + o(x)]; });
  v.push({ f: [...cima.map(([a, b]) => [a, b - 0.35]), ...[...cima].reverse().map(([a, b]) => [a, b + 1.25])], k: 0 });
  v.push({ f: [...cima, ...[...cima].reverse().map(([a, b]) => [a, b + 0.85])], k: 0.8 });
  return { v };
}

// uma linha gorda, cheia, com o sulco em volta (a fala, uma perna de banco, uma viga); `e` = a grossura
export const vara = (p: number[][], e: number, k = 0.86): CMassa => ({ v: [{ f: tubo(p.map(([a, b]) => [a, b, e / 2]))(SULCO), k: 0 }, { f: tubo(p.map(([a, b]) => [a, b, e / 2]))(0), k }] });
// a FALA: três riscos que se abrem a partir da boca, para o lado `d`
export const falaCheia = (x: number, y: number, d: number, s = 1): CMassa => ({ v: [[-2.0, -0.62], [0, 0], [2.0, 0.62]].flatMap(([dy, i]) => vara([[x + d * (Math.abs(dy) > 0 ? 0 : 0.5) * s, y + dy * 0.55 * s], [x + d * (Math.abs(dy) > 0 ? 3.4 : 4.6) * s, y + (dy * 0.55 + i * 2.6) * s]], 0.8 * s, 0.97).v) });
// a TÁBUA de escrita (a de `muralgiz.tabua`), cheia: a pedra lisa e `linhas` riscadas nela, cada uma até à fração dada (1 = inteira); `marca` = o lugar da marca,
// vazio, embaixo à direita
export function tabuaCheia(x0: number, x1: number, gy: number, h: number, linhas: number[], marca = false, k = 0.62): CMassa {
  const t = gy - h;
  const w = x1 - x0;
  const v = massa([chapa([[x0, gy], [x0, t + w * 0.16], [x0 + w * 0.1, t + w * 0.03], [(x0 + x1) / 2, t - w * 0.03], [x1 - w * 0.1, t + w * 0.03], [x1, t + w * 0.16], [x1, gy]], 0)], k);
  const y0 = t + h * 0.2;
  const y1 = gy - h * (marca ? 0.36 : 0.16);
  linhas.forEach((ate, n) => {
    const y = linhas.length > 1 ? y0 + ((y1 - y0) * n) / (linhas.length - 1) : (y0 + y1) / 2;
    const fim = x0 + w * (0.14 + 0.72 * ate);
    for (let x = x0 + w * 0.14, i = n; x < fim - 0.3; i++) {
      const l = w * (i % 4 === 2 ? 0.05 : i % 3 === 0 ? 0.2 : 0.12);
      v.push({ p: [[x, y], [Math.min(fim, x + l), y]], apaga: true, e: Math.min(0.9, w * 0.06) });
      x += l + w * 0.09;
    }
  });
  if (marca) {
    const s = w * 0.22;
    const [mx, my] = [x1 - w * 0.16 - s, gy - h * 0.09 - s];
    v.push({ f: [[mx - 0.5, my - 0.5], [mx + s + 0.5, my - 0.5], [mx + s + 0.5, my + s + 0.5], [mx - 0.5, my + s + 0.5]], k: 0 }, { f: [[mx, my], [mx + s, my], [mx + s, my + s], [mx, my + s]], k: 0.8 });
  }
  return { v };
}
// o LIVRO aberto (o de `muralgiz.livroAberto`), cheio: as duas páginas claras, a dobra e as linhas; o meio em (cx, cy)
export function livroCheio(cx: number, cy: number, w: number): CMassa {
  const h = w * 0.36;
  const pag = (s: number) => chapa([[cx, cy - h * 0.72], [cx + s * w * 0.22, cy - h * 0.98], [cx + s * w * 0.5, cy - h * 0.8], [cx + s * w * 0.5, cy + h * 0.72], [cx + s * w * 0.22, cy + h * 0.56], [cx, cy + h * 0.82]], 0);
  const v = massa([chapa([[cx - w * 0.55, cy - h * 0.66], [cx + w * 0.55, cy - h * 0.66], [cx + w * 0.55, cy + h * 0.9], [cx, cy + h * 1.04], [cx - w * 0.55, cy + h * 0.9]], 0)], 0.42);
  for (const s of [-1, 1]) v.push({ f: pag(s)(0.3), k: 0 }, { f: pag(s)(-0.1), k: 0.95 });
  v.push({ p: [[cx, cy - h * 0.7], [cx, cy + h * 0.8]], apaga: true, e: 0.6 });
  for (const s of [-1, 1]) for (const u of [-0.5, -0.08, 0.32]) v.push({ p: [[cx + s * w * 0.1, cy + h * (u - 0.04)], [cx + s * w * 0.41, cy + h * (u - 0.1)]], apaga: true, e: 0.55 });
  return { v };
}
// o corpo de alguém feito só de PONTOS (o Contável que foi, o que já não está): pontos em quinconce por dentro da silhueta dele
export function dePontos(g: { c: Corpo }, x: number, gy: number, h: number, passo = 1.3, r = 0.42, det = 38): CMassa {
  const s = h / det;
  const F = g.c.ps.flatMap((p) => p.fs.map((f) => f(0).map(([a, b]) => [x + a * s, gy + b * s])));
  const P = F.map(peca);
  const dentro = (a: number, b: number) => P.some((q) => dentroDe(a, b, q));
  const xs = F.flat().map((q) => q[0]);
  const v: VItem[] = [];
  for (let n = 0, y = gy - h - 1; y < gy + 0.3; y += passo * 0.86, n++) for (let a = Math.min(...xs) + (n % 2 ? passo / 2 : 0); a <= Math.max(...xs); a += passo) if (dentro(a, y)) v.push({ dot: [a, y, r + 0.36], t: -2 }, { dot: [a, y, r] });
  return { v };
}
// o ESCRIVÃO como os condenados o desenham (as MESMAS formas de `muralgiz.escrivao`, nada a mais: o capuz pontudo, a túnica que alarga, as mangas em sino, os dois
// olhos, a pena), com o pano cheio e o rosto vazio
export function escrivaoCheio(cx: number, gy: number, h: number): CMassa {
  const k = h / 67;
  const M = (p: number[][]) => p.map(([a, b]) => [cx + (a - 50) * k, gy + (b - 73) * k]);
  const v: VItem[] = [];
  // a pena, na mão da direita: o cálamo, as barbas (com a falha de uma pena usada) e o risco do meio
  v.push(...vara(M([[73, 58], [81, 36]]), 0.7, 0.95).v, ...massa([chapa(M([[79.5, 42], [76.5, 33], [79, 22], [86, 10], [90, 5], [91, 14], [89, 21], [86.5, 24], [88, 27], [85, 35], [81, 42]]), 1)], 0.9), { p: M([[80.4, 39], [83.5, 25], [89, 9]]), c: true, apaga: true, e: 0.4 });
  v.push(...massa([chapa(M([[58, 40], [68, 45], [79, 47], [74, 56], [60, 50]]), 1)], 0.5));
  v.push(...massa([chapa(M([[41, 38], [59, 38], [67, 73], [33, 73]]), 0), chapa(M([[42, 40], [30, 55], [37, 60], [45, 50]]), 1)], 0.5));
  // o capuz, com o vão do rosto
  v.push(...massa([chapa(M([[50, 4], [50, 4], [56, 15], [60.5, 28], [60.5, 37], [50, 40], [39.5, 37], [39.5, 28], [44, 15]]), 1)], 0.62));
  v.push({ f: chapa(M([[50, 15], [55, 23], [56, 32], [50, 35.5], [44, 32], [45, 23]]), 1)(0), k: 0 });
  for (const s of [-1, 1]) v.push({ dot: [cx + s * 2.9 * k, gy - 46 * k, 1.35 * k], t: 2 });
  v.push({ p: M([[50, 42], [50, 65]]), apaga: true, e: 0.45 }, { p: Array.from({ length: 11 }, (_, i) => M([[35 + i * 3, i % 2 ? 69.5 : 66.5]])[0]), apaga: true, e: 0.45 });
  return { v };
}
