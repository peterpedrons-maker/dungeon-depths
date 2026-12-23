// A REGRA DA MÁQUINA DE CALHAS (capítulo 5, s5, chave «Ferrugem»; docs/cap5/puzzles.md §5). Num lugar só, sem Three.js: a sala
// (src/scene/rooms/c5ferrovelho.ts) chama daqui, e o verificador (tools/verify_c5_ferrovelho.mjs) prova com estas mesmas funções.
//
// Uma CALHA: { id, n, alto, baixo, vao }: da coluna `alto` (a ponta de cima) à `baixo`; `vao` = o tamanho de bola que ela já deixa passar
// (0 = chapa, não passa nada; 1 = passa a pequena; 2 = passam a pequena e a média). `n` = o glifo da placa (null = a ferrugem comeu o nome).
// Uma BOLA: { id, tam, col, taca }: tam 0 a 2, a coluna em que cai e a coluna da taça dela.
// A ORDEM: os ids das calhas, da de cima à de baixo.

// a coluna em que a bola sai desta calha (a mesma coluna = a calha não a pegou)
export function passa(c, tam, col) {
  if (tam < c.vao) return col;
  const pega = c.alto < c.baixo ? col >= c.alto && col < c.baixo : col <= c.alto && col > c.baixo;
  return pega ? c.baixo : col;
}

// o caminho de uma bola: [{ id, de, para }] (as calhas que a levaram) e a coluna em que ela chega embaixo
export function cai(calhas, ordem, bola) {
  let col = bola.col;
  const por = [];
  ordem.forEach((id, i) => {
    const para = passa(calhas.find((q) => q.id === id), bola.tam, col);
    if (para !== col) por.push({ id, i, de: col, para });
    col = para;
  });
  return { por, col };
}

// todas as bolas na taça delas?
export const certa = (calhas, ordem, bolas) => bolas.every((b) => cai(calhas, ordem, b).col === b.taca);

// A FRASE «s PALAVRA r»: a calha s sai do lugar e entra LOGO acima (ou logo abaixo) da r; as outras fecham o vão. Devolve a ordem nova, ou null se
// nada muda (já está lá, ou s = r)
export function manda(ordem, s, palavra, r) {
  if (s === r || !ordem.includes(s) || !ordem.includes(r)) return null;
  const nova = ordem.filter((x) => x !== s);
  nova.splice(nova.indexOf(r) + (palavra === 'abaixo' ? 1 : 0), 0, s);
  return nova.every((x, i) => x === ordem[i]) ? null : nova;
}
