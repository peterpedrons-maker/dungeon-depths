// A QUEDA DAS DUAS PEDRAS DE «POR UM TRIZ» (cap. 6, s2; docs/cap6/puzzles.md §3), pura: a sala (rooms/c6porumtriz.ts) e o verificador
// (tools/verify_c6_porumtriz.mjs) usam a mesma conta.
//  Os lugares: 'Q2' (a prateleira de cima), 'Q1' (a de baixo), 'calha', 'topo' (em cima da lâmina do vão), 'vao' (dentro do vão), 'p2' (a placa DOIS).
//  A pedra pequena está sempre por baixo da grande quando as duas estão no mesmo lugar (ela sai primeiro).
//  aberto = { Q2, Q1, L }: a coisa não é agora (riscada, ou esperando para voltar); lado = 'topo' | 'p2': para onde a calha pende (a placa UM manda).
export function cai(e, aberto, lado) {
  const { s, b } = e;
  const n = { s, b };
  if (s === 'Q1' && aberto.Q1) n.s = 'calha';
  else if (s === 'calha') n.s = lado;
  else if (s === 'topo' && aberto.L) n.s = 'vao';
  if (n.s !== s) return n; // (uma de cada vez: a pequena passa, depois a grande)
  if (b === 'Q2' && aberto.Q2) n.b = 'Q1';
  else if (b === 'Q1' && aberto.Q1 && s !== 'Q1' && s !== 'calha') n.b = 'calha';
  else if (b === 'calha') n.b = lado;
  else if (b === 'topo' && aberto.L && s !== 'topo') n.b = 'vao';
  return n;
}
// o que a placa DOIS sente: só a grande a afunda (duas pequenas pesam uma grande, e só há uma)
export const pesoEm = (e, lugar) => (e.s === lugar ? 1 : 0) + (e.b === lugar ? 2 : 0);
