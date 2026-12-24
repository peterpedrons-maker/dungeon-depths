// O QUE O ESCRIVÃO FAZ COM O QUE SE ESCREVE PARA ELE (cap. 5, s10 «Sofá»; docs/cap5/textos.md §13.3; serve também para o cap. 6, s8). JavaScript puro,
// sem dependências: a cena (rooms/sofaCena.ts) e o verificador (tools/verify_c5_sofa.mjs) usam ESTE arquivo. Os tipos estão em sofaRegra.d.ts.
//
// Entrada: as casas da fila, da esquerda para a direita: null = vazia · '' = tem giz e não se lê · 'id' = o símbolo lido (um por casa).
// Saída: o que ele faz:
//   'nada'    a fila está vazia
//   'letras'  há giz e nenhuma casa se lê: ele olha muito tempo e encosta a mão
//   'torta'   alguma casa não se lê: a leitura para nela (`ate`)
//   'apaga'   a pergunta sobre a condenação: a manga leva tudo
//   'esquece' a pergunta sobre a memória dele · 'desvia' quem ele é · 'fica' a oferta de ajuda
//   'copia'   a frase que ele apagou ao chegar o jogador, igual: ele lê e pousa a mão no último símbolo
//   'le'      qualquer outra coisa: ele lê, olha para o jogador, e não responde
export const CASAS = 6;

// uma palavra → os símbolos dela, na ordem (`lex` = a lista de palavras, lexicon.json)
export function simbolos(id, lex) {
  const w = lex.find((q) => q.id === id);
  if (!w) return [id];
  return w.g ? [id] : w.c.flatMap((c) => simbolos(c, lex));
}
const acha = (s, x, de = 0) => {
  for (let i = de; i + x.length <= s.length; i++) if (x.every((q, k) => s[i + k] === q)) return i;
  return -1;
};

export function entende(casas, lex) {
  const cheias = casas.map((id, i) => ({ id, i })).filter((c) => c.id !== null);
  if (!cheias.length) return { faz: 'nada', ate: -1 };
  if (cheias.every((c) => !c.id)) return { faz: 'letras', ate: cheias[0].i };
  const torta = cheias.find((c) => !c.id);
  if (torta) return { faz: 'torta', ate: torta.i };
  const s = cheias.map((c) => c.id);
  const ate = cheias[cheias.length - 1].i;
  const tem = (id) => acha(s, simbolos(id, lex)) >= 0;
  const dele = ['eu', 'escrever', 'sentenca'].flatMap((x) => simbolos(x, lex));
  let faz = s.length === dele.length && acha(s, dele) === 0 ? 'copia' : 'le';
  if (tem('condenar')) faz = 'apaga'; // (CONDENADO = CONDENAR + FEITO)
  else if (tem('voce') && tem('lembrar')) faz = 'esquece'; // (ESQUECER = LEMBRAR + O CONTRÁRIO)
  else if (tem('voce') && (tem('escrivao') || tem('quem') || (tem('alguem') && tem('perg')))) faz = 'desvia';
  else {
    const eu = acha(s, ['eu']);
    if (eu >= 0 && acha(s, ['voce'], eu + 1) >= 0 && tem('com')) faz = 'fica'; // (AJUDAR = DAR + COM)
  }
  return { faz, ate };
}
