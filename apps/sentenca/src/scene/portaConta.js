// A PORTA QUE CONTA O QUE DIZ (a s17 do capítulo 4, «Quatro Linhas»; docs/cap4/puzzles.md §17). JavaScript puro, sem dependências: a sala
// (rooms/c4quatrolinhas.ts) e o verificador (tools/verify_c4_quatrolinhas.mjs) usam ESTE arquivo. Os tipos estão em portaConta.d.ts.
//
// Cada linha diz «PORTA DIZER n X»: a porta diz n vezes a palavra X. É verdade quando, em TUDO o que está escrito na porta e se lê (a verga, as quatro
// linhas, as marcas das ombreiras à luz), a palavra X aparece exatamente n vezes. As próprias linhas contam. No escuro, a escrita não está lá.
const VALOR = { n0: 0, n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 };
export function portaConta(SALA) {
  const GIZ = Object.fromEntries(Object.keys(VALOR).filter((w) => w !== 'n0').map((w) => [SALA.pontos[w].join(','), w]));
  // o que o giz escreveu numa casa: os pontos (0..8) de um número, ou null
  const leGiz = (pts) => GIZ[[...new Set(pts)].sort((a, b) => a - b).join(',')] ?? null;
  // as quatro linhas agora: [[n, X], ...]. `st`: { t: { casa: palavra }, gira: { bloco: índice da face }, giz: { casa: pontos }, luz: [oeste, leste] }
  const cela = (c, st) => (c.tipo === 'troca' ? st.t[c.id] : c.tipo === 'gira' ? SALA.blocos[c.id][st.gira[c.id]] : leGiz(st.giz[c.id] ?? []));
  const linhas = (st) => SALA.linhas.map((l) => [cela(l.n, st), cela(l.x, st)]);
  // tudo o que a porta diz (as que se leem)
  const diz = (st) => {
    const out = [...SALA.verga];
    for (const [n, x] of linhas(st)) out.push(...SALA.comeco, ...[n, x].filter(Boolean));
    SALA.ombreiras.forEach((o, i) => st.luz[i] && out.push(...o.frase));
    return out;
  };
  const verdade = (st) => {
    const conta = {};
    for (const w of diz(st)) conta[w] = (conta[w] ?? 0) + 1;
    return linhas(st).map(([n, x]) => !!n && !!x && n in VALOR && conta[x] === VALOR[n]);
  };
  const aceita = (st) => verdade(st).every(Boolean);
  return { VALOR, leGiz, linhas, diz, verdade, aceita };
}
