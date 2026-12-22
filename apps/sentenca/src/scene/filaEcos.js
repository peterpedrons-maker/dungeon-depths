// A FILA DOS ECOS (a s15 do capítulo 4, «Embaixo do Rio»; docs/cap4/puzzles.md §15). JavaScript puro, sem dependências: a sala
// (rooms/c4embaixodorio.ts) e o verificador (tools/verify_c4_embaixodorio.mjs) usam ESTE arquivo. Os tipos estão em filaEcos.d.ts.
//
// Uma frase entra por uma ponta e passa de eco em eco. Cada eco repete o que o de antes disse, com UMA mania: em vez de uma palavra, diz outra (em
// toda a frase, todas as vezes que ela aparece). Se a palavra dele não está na frase, ele a repete inteira.
export function filaEcos(SALA) {
  const FRASE = SALA.frase;
  const MANIA = Object.fromEntries(SALA.ecos.map((e) => [e.id, e.mania]));
  const LUGARES = SALA.lugares.map((l) => l.id);
  const diz = (frase, eco) => {
    const [de, para] = MANIA[eco];
    return frase.map((w) => (w === de ? para : w));
  };
  // o que cada lugar diz, em ordem (`em`: lugar -> eco)
  const vozes = (em) => {
    const out = [];
    let f = FRASE;
    for (const l of LUGARES) {
      f = diz(f, em[l]);
      out.push(f);
    }
    return out;
  };
  const igual = (a, b) => a.length === b.length && a.every((w, i) => w === b[i]);
  // a Casa aceita: o que o último diz é o que a pedra diz
  const aceita = (em) => igual(vozes(em)[LUGARES.length - 1], FRASE);
  return { FRASE, MANIA, LUGARES, diz, vozes, igual, aceita };
}
