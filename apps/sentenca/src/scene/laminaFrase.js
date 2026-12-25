// A FRASE DE UMA LÂMINA (cap. 6; docs/cap6/arte.md): o tamanho da letra, quantas vezes ela se repete ao longo da pedra, e quanto ocupa. JavaScript puro: quem a escreve
// (rooms/c6kit.ts) e quem confere se ela cabe (tools/verify_c6_frases.mjs) usam ESTE arquivo. Os tipos: laminaFrase.d.ts.
export const VAO = 0.55; // o espaço entre as palavras, em símbolos (o de toda a escrita da Casa, inscription.ts)

export function fraseDaLamina(l) {
  const L = l.ate - l.de;
  const m = l.palavras.length;
  const letra = l.tamanho ?? Math.min(0.5, (L * 0.85) / (m * 1.12));
  return { letra, vezes: Math.max(1, Math.floor(L / (m * letra * 1.12 + 2.4))), vao: l.vao ?? VAO };
}
// a pedra que sobra de cada lado da frase (m; menos que zero = passa da ponta). `simbolos(w)` = quantos símbolos a palavra tem; `borda` = a margem lisa de cada placa de palavra, em
// símbolos (PAD / CELL, glyphcell.ts)
export function margemDaLamina(l, simbolos, borda) {
  const { letra, vezes, vao } = fraseDaLamina(l);
  const tinta = letra * (l.palavras.reduce((a, w) => a + simbolos(w), 0) + (l.palavras.length - 1) * (vao + 2 * borda));
  return ((l.ate - l.de) / vezes - tinta) / 2;
}
