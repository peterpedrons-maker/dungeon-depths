// AS CONTAS DO CASTELO DE CARTAS (cap. 6, s11; docs/cap6/puzzles.md §12), usadas por tools/verify_c6_pescoco.mjs (não é um verificador). A regra é a do jogo
// (src/scene/cartasRegra.js); aqui, o que se acerta de cada lugar (raios no corte da torre) e todas as situações a que se chega.
import { BAIXA_A, BAIXA_B, CAIU, DEITADA, assenta, calcada, cai, chao, emPe, lam, passagens, regiao, segue } from '../src/scene/cartasRegra.js';

const cruza = (a, b, c, d) => {
  const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0;
};
// `G` = { xs: onde está cada apoio, h: a altura de um andar, olho, alcance }
export const GEO = { xs: [0, 2.4, 8, 13.6, 16], h: 3.67, olho: 1.6, alcance: 13 };
// (G.sempre: 'andar' = só as lâminas do andar em que ele está; G.fino: muitos olhos e muitos pontos, para a conta mais larga possível)
const PONTOS = [0.5, 1.3, 2.1, 2.9];
const FINOS = Array.from({ length: 12 }, (_, i) => 0.25 + i * 0.29);
export function visiveis(J, L, fora, sitio, G = GEO) {
  const { xs, h } = G;
  const olhos = [];
  if (sitio[0] === 'f') {
    const [k, i] = sitio.slice(1).split(',').map(Number);
    for (const u of G.fino ? [0.02, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 0.9, 0.98] : [0.06, 0.5, 0.94]) olhos.push([xs[i] + u * (xs[i + 1] - xs[i]), k * h + G.olho]);
  } else if (sitio[0] === 'd') {
    const [k, b] = sitio.slice(1).split(',').map(Number);
    olhos.push([xs[b], k * h + G.olho]);
  } else {
    const l = J.lajes[+sitio.slice(1)];
    const baixaA = L[+sitio.slice(1)] === BAIXA_A;
    for (const u of G.fino ? [0.02, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 0.9, 0.98] : [0.06, 0.35, 0.65, 0.94]) olhos.push([xs[l.a] + (xs[l.b] - xs[l.a]) * u, (l.k - 1 + (baixaA ? u : 1 - u)) * h + G.olho]);
  }
  const seg = [];
  J.lajes.forEach((l, n) => {
    if (L[n] === CAIU) return;
    const [ya, yb] = [l.k - (L[n] === BAIXA_A ? 1 : 0), l.k - (L[n] === BAIXA_B ? 1 : 0)];
    seg.push([[xs[l.a], ya * h], [xs[l.b], yb * h]]);
  });
  for (const [k, i] of J.fixos) seg.push([[xs[i], k * h], [xs[i + 1], k * h]]);
  const pes = [];
  for (let k = 0; k < J.K; k++) for (let b = 1; b < J.N; b++) if (emPe(J, L, fora, k, b)) pes.push([k, b, [[xs[b], k * h], [xs[b], (k + 1) * h]]]);
  const out = [];
  for (const [k, b] of pes) {
    if (J.el[k][b - 1] !== 'r') continue;
    if (G.sempre === 'andar' && !noAndar(J, L, sitio, k)) continue;
    const ve = olhos.some((o) =>
      (G.fino ? FINOS : PONTOS).some((y) => {
        const s = Math.sign(o[0] - xs[b]);
        if (!s) return false;
        const p = [xs[b] + s * 0.1, k * h + y];
        return Math.hypot(p[0] - o[0], p[1] - o[1]) <= G.alcance && !seg.some((q) => cruza(o, p, ...q)) && !pes.some(([, , q]) => cruza(o, p, ...q));
      }),
    );
    if (ve) out.push([k, b]);
  }
  return out;
}

const noAndar = (J, L, s, k) => (s[0] === 'r' ? [J.lajes[+s.slice(1)].k, J.lajes[+s.slice(1)].k - 1].includes(k) : +s.slice(1).split(',')[0] === k);

// ── TODAS AS SITUAÇÕES ── { L, D: a lâmina do dado, E: a do eco, W: a lâmina em cujo lugar ele está parado, s: onde ele está }
const canon = (P, s) => [...regiao(P, s)].sort()[0];
export function abre(J, de, meta, { max = 200000, semEco = false, semCair = false, G = GEO, passagem = passagens, vista = null } = {}) {
  const fora = (o) => [o.D, o.E, o.W && o.s[0] === 'd' ? o.W : null].filter(Boolean);
  // (as contas que se repetem)
  const mP = new Map();
  const mV = new Map();
  const passa = (L, f) => {
    const c = L.join('') + [...f].sort().join();
    return mP.get(c) ?? (mP.set(c, passagem(J, L, f)), mP.get(c));
  };
  const ve = (L, f, s) => {
    const c = L.join('') + [...f].sort().join() + s;
    return mV.get(c) ?? (mV.set(c, vista ? vista(L, f, s) : visiveis(J, L, f, s, G)), mV.get(c));
  };
  const norma = (o) => {
    const L = assenta(J, o.L, fora(o));
    const s = L.some((e, i) => e !== o.L[i]) ? segue(J, o.L, L, o.s) : o.s;
    const q = { ...o, L, s };
    if (q.W) return q; // (parado no lugar da lâmina: não anda)
    return { ...q, s: canon(passa(L, fora(q)), s) };
  };
  const chave = (o) => `${o.L.join('')}|${o.D ?? ''}|${o.E ?? ''}|${o.W ?? ''}|${o.s}`;
  const ini = norma({ L: J.lajes.map(() => DEITADA), D: null, E: null, W: null, s: de });
  const N = [{ o: ini, d: 0, de: [] }];
  const idx = new Map([[chave(ini), 0]]);
  const fins = [];
  for (let n = 0; n < N.length && N.length < max; n++) {
    const { o, d } = N[n];
    const f = fora(o);
    const P = passa(o.L, f);
    const R = o.W ? new Set([o.s]) : regiao(P, o.s);
    if ([...R].some(meta)) {
      fins.push(n);
      continue;
    }
    const poe = (nome, q0) => {
      const q = norma(q0);
      const k = chave(q);
      let i = idx.get(k);
      if (i === undefined) (idx.set(k, (i = N.length)), N.push({ o: q, d: d + 1, de: [] }));
      N[i].de.push([n, nome]);
    };
    // riscar, de qualquer lugar da região
    if (!o.D) {
      const feito = new Set();
      for (const s of R)
        for (const [k, b] of ve(o.L, f, s)) {
          const id = lam(k, b);
          // (onde ele estava conta: de um lado ou de outro, debaixo ou em cima)
          const q = { ...o, D: id, s };
          const c = `${id}|${s}`;
          if (!feito.has(c)) (feito.add(c), poe(`risca ${id}`, q));
        }
    }
    const solta = (nome, q0, quem) => {
      // (ele pode estar parado no lugar dela: ela espera)
      const [k, b] = quem ? [+quem[1], +quem[2]] : [];
      const m = `d${k},${b}`;
      const fica = q0.D === quem || q0.E === quem || calcada(J, o.L, k, b);
      if (quem && !fica && R.has(m) && !o.W) poe(`${nome} (parado em ${quem})`, { ...q0, W: quem, s: m });
      if (o.W) return poe(nome, q0);
      const lados = new Set();
      const F2 = fora(q0);
      const L2 = assenta(J, o.L, F2);
      const P2 = passa(L2, F2);
      for (const s of R) {
        if (!fica && s === m) continue;
        const c = canon(P2, segue(J, o.L, L2, s));
        if (!lados.has(c)) (lados.add(c), poe(nome, { ...q0, s }));
      }
    };
    if (o.D) {
      solta('recolhe', { ...o, D: null }, o.D);
      if (!semEco) solta('recolhe com eco', { ...o, D: null, E: o.D }, o.E);
    }
    if (o.E) solta('desfaz o eco', { ...o, E: null }, o.E);
    if (o.W) for (const s of P.vai.get(o.s) ?? []) poe('sai', { ...o, W: null, s });
    if (!o.W && !semCair) for (const s of R) for (const q of P.quedas.get(s) ?? []) if (!R.has(q)) poe(`cai ${q}`, { ...o, s: q });
    if (o.W && !semCair) for (const q of P.quedas.get(o.s) ?? []) poe(`cai ${q}`, { ...o, W: null, s: q });
  }
  return { N, fins, cheio: N.length >= max };
}
// as situações de que ainda se chega ao fim; e de quantas maneiras (só a ordem das quedas) se vai do começo a ele
export function vivos({ N, fins }) {
  const v = new Set(fins);
  const q = [...fins];
  while (q.length) for (const [p] of N[q.pop()].de) if (!v.has(p)) (v.add(p), q.push(p));
  return v;
}
export function ordens({ N, fins }, v = vivos({ N, fins })) {
  const c = (n) => N[n].o.L.join('');
  const ar = new Map();
  N.forEach((x, n) => { if (v.has(n)) for (const [p] of x.de) if (v.has(p) && c(p) !== c(n)) (ar.get(c(p)) ?? ar.set(c(p), new Set()).get(c(p))).add(c(n)); });
  const fim = new Set(fins.map(c));
  const m = new Map();
  const f = (a) => (fim.has(a) ? 1 : m.get(a) ?? (m.set(a, [...(ar.get(a) ?? [])].reduce((t, b) => t + f(b), 0)), m.get(a)));
  return f(c(0));
}
// quem só sobe: risca sempre o que o deixa chegar mais alto (nos empates, ao acaso); chega?
export function trepa({ N, fins }, J, rnd, vezes = 40, passagem = passagens) {
  const F = new Set(fins);
  const sai = N.map(() => []);
  N.forEach((x, n) => { for (const [p, nome] of x.de) sai[p].push([nome, n]); });
  const alto = (n) => {
    const { o } = N[n];
    const f = [o.D, o.E].filter(Boolean);
    return Math.max(...[...regiao(passagem(J, o.L, f), o.s)].map((s) => (s[0] === 'p' ? -1 : s[0] === 'r' ? J.lajes[+s.slice(1)].k : +s.slice(1).split(',')[0])));
  };
  const mA = new Map();
  const A = (n) => mA.get(n) ?? (mA.set(n, alto(n)), mA.get(n));
  let sim = 0;
  for (let t = 0; t < vezes; t++) {
    let n = 0;
    for (let p = 0; p < 40; p++) {
      if (F.has(n)) { sim++; break; }
      const r = sai[n].filter(([x]) => x.startsWith('risca'));
      if (r.length) {
        const m = Math.max(...r.map(([, q]) => A(q)));
        const b = r.filter(([, q]) => A(q) === m);
        n = b[Math.floor(rnd() * b.length)][1];
      } else {
        const q = sai[n].filter(([x]) => x === 'recolhe');
        if (!q.length) break;
        const m = Math.max(...q.map(([, z]) => A(z)));
        const b = q.filter(([, z]) => A(z) === m);
        n = b[Math.floor(rnd() * b.length)][1];
      }
    }
  }
  return sim / vezes;
}
// os caminhos mais curtos, só com os gestos que mexem nas lajes ou riscam
export function plano(N, fim) {
  const out = [];
  for (let n = fim; N[n].d > 0; ) {
    const [p, nome] = N[n].de.find(([p]) => N[p].d === N[n].d - 1);
    out.unshift([nome, N[n].o.L.join(''), N[n].o.s]);
    n = p;
  }
  return out;
}
export function desenha(J, L = J.lajes.map(() => 0)) {
  const lin = [];
  for (let k = J.K; k >= 0; k--) {
    let c = '';
    for (let i = 0; i < J.N; i++) {
      const fx = J.fixos.some(([q, v]) => q === k && v === i);
      const n = J.lajes.findIndex((l) => l.k === k && l.a <= i && i < l.b);
      c += '+' + (k === 0 || fx ? '######' : n < 0 ? '      ' : (L[n] === 0 ? '------' : L[n] === 1 ? '/////^' : L[n] === 2 ? '^\\\\\\\\\\' : '  xx  ')) .slice(0, 6);
      if (n >= 0 && J.lajes[n].a < i) c = c.slice(0, -7) + '-' + c.slice(-6);
    }
    lin.push(c + '+');
    if (k > 0) lin.push('#' + Array.from({ length: J.N }, (_, i) => ((J.escadas ?? []).some(([q, v]) => q === k - 1 && v === i) ? ' ESC  ' : '      ') + (i < J.N - 1 ? { r: '|', x: '#', a: 'n', '.': ' ' }[J.el[k - 1][i]] : '#')).join(''));
  }
  return lin.join('\n');
}
export { chao, DEITADA, CAIU };
