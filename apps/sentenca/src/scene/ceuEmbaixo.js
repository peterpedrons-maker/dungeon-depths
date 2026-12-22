// O CÉU EMBAIXO (a constelação C10, a gema 1 do capítulo 4, num segredo da s14 «Verde»; docs/cap4/puzzles.md §14). JavaScript puro, sem
// dependências: a sala (rooms/c4verde.ts) e o verificador (tools/verify_c4_verde.mjs) usam ESTE arquivo. Os tipos estão em ceuEmbaixo.d.ts.
//
// Nove colares numa grade 3×3 (0 1 2 em cima, 3 4 5, 6 7 8), dentro de uma moldura aberta no chão, e um colar fora dela. Uma coisa só cabe neles: o
// cristal grande, «a que vaga». Cada vez que ela passa de um colar da grade a outro, fica o risco do caminho dela. Os riscos são as linhas de um
// glifo; os pontos dele são as estrelas fixas. Ela sai da grade: o céu se apaga.
const RC = (i) => [i % 3, Math.floor(i / 3)];
const par = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
// uma linha de a até b, nos pedaços de casa em casa (0→2 passa por cima do 1: 0-1 e 1-2); uma linha que não passa por casa nenhuma é um pedaço só
export function pedacos(a, b) {
  const [ca, ra] = RC(a);
  const [cb, rb] = RC(b);
  const dc = cb - ca;
  const dr = rb - ra;
  if (Math.abs(dc) % 2 === 0 && Math.abs(dr) % 2 === 0 && (dc || dr)) {
    const m = ca + dc / 2 + 3 * (ra + dr / 2);
    return [[a, m], [m, b]];
  }
  return [[a, b]];
}
export function ceuEmbaixo(SALA, { lex }) {
  const CASAS = SALA.ceu.casas;
  const idx = Object.fromEntries(CASAS.map((id, i) => [id, i]));
  const linhas = (id) => {
    const g = lex.find((w) => w.id === id).g;
    return new Set((g.l ?? []).flatMap(([a, b]) => pedacos(a, b).map(([p, q]) => par(p, q))));
  };
  const CERTA = linhas(SALA.ceu.palavra);
  // o cristal foi da casa `de` para a casa `para`: os pedaços que o risco ganha (na ordem do caminho), ou null se o céu se apaga (ela saiu dele)
  const passa = (de, para) => {
    if (!(para in idx)) return null;
    if (!(de in idx)) return [];
    return pedacos(idx[de], idx[para]);
  };
  const aceita = (riscos) => {
    const s = new Set(riscos);
    return s.size === CERTA.size && [...CERTA].every((k) => s.has(k));
  };
  return { idx, par, pedacos, linhas, passa, aceita, CERTA: [...CERTA] };
}
