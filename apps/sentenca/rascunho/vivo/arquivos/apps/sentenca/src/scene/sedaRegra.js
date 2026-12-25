// A REGRA DA SEDA (cap. 6, s12; docs/cap6/puzzles.md §13). A sala (rooms/c6papeldeseda.ts) e o verificador (tools/verify_c6_papeldeseda.mjs) usam ESTA.
// Uma folha tem uma palavra talhada de cada lado. Onde está talhada, é fina: com fogo ATRÁS dela, o talho de lá brilha através, ao contrário, e soma-se ao de cá.
// Quem lê vê uma palavra só: os traços das duas. As folhas estão em fila, da esquerda para a direita de quem entra; do lado do fundo leem-se ao contrário.
// Lados: 'e' = o da entrada, 'f' = o do fundo. Estado: { folhas: [{ e, f }], fora: [bool], espera: [bool], fogo: { e: bool, f: bool } }.
// `espera` = ninguém a risca, mas há alguém dentro dela e ela ainda não voltou: não é riscada nem inteira. Com uma folha assim a fila está por acabar, e não se julga
// (senão, dois riscos e o próprio corpo calavam três folhas, e as duas que ficam diziam CINCO CINCO)

// ── os traços ── a grade dos glifos é de 3 × 3 (0 a 8); vista de trás, a coluna da esquerda é a da direita
const VISTO = [2, 1, 0, 5, 4, 3, 8, 7, 6];
const MOLDURA = { L: 'R', R: 'L' };
const passos = (a, b) => {
  const [x0, y0, x1, y1] = [a % 3, Math.floor(a / 3), b % 3, Math.floor(b / 3)];
  const [dx, dy] = [x1 - x0, y1 - y0];
  const n = [0, 2].includes(Math.abs(dx)) && [0, 2].includes(Math.abs(dy)) ? 2 : 1; // (um traço comprido são dois curtos)
  return Array.from({ length: n }, (_, k) => {
    const p = (q) => x0 + (dx * q) / n + (y0 + (dy * q) / n) * 3;
    return [p(k), p(k + 1)].sort((u, v) => u - v).join('-');
  });
};
const tinta = (g, deTras) => {
  const m = (i) => (deTras ? VISTO[i] : i);
  return {
    F: deTras ? (MOLDURA[g.F] ?? g.F) : g.F,
    s: new Set([...g.p.map((i) => (g.big.includes(i) ? 'P' : 'p') + m(i)), ...g.ring.map((i) => 'o' + m(i)), ...g.l.flatMap(([a, b]) => passos(m(a), m(b)).map((q) => 'l' + q))]),
  };
};
const cara = (F, s) => {
  // (um ponto pequeno em cima de um traço não se vê)
  const pontas = new Set([...s].filter((k) => k[0] === 'l').flatMap((k) => k.slice(1).split('-')));
  return F + '|' + [...s].filter((k) => k[0] !== 'p' || !pontas.has(k.slice(1))).sort().join(' ');
};
// `lexico` = as entradas de src/story/lexicon.json. Devolve soma(minha, deLa): a palavra que se lê com as duas somadas, ou null (não é palavra nenhuma)
export function fazSoma(lexico) {
  const por = new Map();
  const G = new Map();
  for (const w of lexico) {
    if (!w.g || w.c) continue;
    G.set(w.id, w.g);
    const t = tinta(w.g, false);
    por.set(cara(t.F, t.s), w.id);
  }
  return (minha, deLa) => {
    if (!G.has(minha) || !G.has(deLa)) return null;
    const [a, b] = [tinta(G.get(minha), false), tinta(G.get(deLa), true)];
    if (a.F !== b.F) return null;
    return por.get(cara(a.F, new Set([...a.s, ...b.s]))) ?? null;
  };
}

// o que se lê de um lado, folha a folha, na ordem de quem lê; null = riscos que não são palavra. Sem fogo nenhum, nada se lê
export function leitura(est, lado, soma) {
  if (!est.fogo.e && !est.fogo.f) return [];
  const la = lado === 'e' ? 'f' : 'e';
  const o = [];
  est.folhas.forEach((q, i) => {
    if (!est.fora[i]) o.push(est.fogo[la] ? soma(q[lado], q[la]) : q[lado]);
  });
  return lado === 'e' ? o : o.reverse();
}
const mesma = (a, b) => a.length === b.length && a.every((w, i) => w !== null && w === b[i]);
const acabada = (est) => !est.espera.some(Boolean);
// a porta: de cada lado, as folhas dizem o que a figura por cima delas mostra
export const abre = (S, est, soma) => acabada(est) && mesma(leitura(est, 'e', soma), S.diz.e) && mesma(leitura(est, 'f', soma), S.diz.f);
// o segredo: dos dois lados lê-se o mesmo
export const igual = (est, soma) => {
  const a = leitura(est, 'e', soma);
  return acabada(est) && a.length > 1 && mesma(a, leitura(est, 'f', soma));
};
export const comeco = (S) => ({ folhas: S.folhas.map((q) => ({ e: q.e, f: q.f })), fora: S.folhas.map(() => false), espera: S.folhas.map(() => false), fogo: { ...S.fogo } });
