// A REGRA DA GEMA 3 DE «OS QUE FICARAM» (a s10 do capítulo 4, a cidade dos ecos; docs/cap4/puzzles.md §10; PUZZLES.md Sala 71). JavaScript puro,
// sem dependências: a sala (rooms/c4osqueficaram.ts) e o verificador (tools/verify_c4_osqueficaram.mjs) usam ESTE arquivo. Os tipos estão em
// cidadeNomes.d.ts.
//
// O nome de um Contável é o padrão de pontos do corpo dele (MUNDO §4): um conjunto das nove casas da grade 3 × 3 (0 1 2 em cima, 3 4 5 no meio, 6 7 8
// embaixo). O da criança são os pontos que os dois mais velhos têm em comum (MUNDO §12).
// `cidadeNomes(SALA, { lex })` (`lex` = o léxico: [{ id, g: { p, l } }], src/story/lexicon.json) devolve:
//  · `NM`: o nome de cada um (um Set de pontos); `FAM`: as famílias (os dois mais velhos e a criança de cada casa; H3, a que falta);
//  · `S(s)`: a chave de um padrão (os pontos em ordem, «0,2,6,7»); `PTS(w)`: os pontos de uma palavra do léxico (os do glifo e as pontas das linhas:
//    o eco lê só os pontos, cap. 3); `PERG`: os de NOME, a pergunta;
//  · `resp(casa, s)`: o que os ecos da casa fazem quando lêem o padrão `s` (Set ou lista) na parede da família: 'braço' (NOME: cada um ergue o braço
//    e escreve o próprio nome), 'aponta' (o nome de quem está à mesa: olham para ele, um aponta), 'vai' (o nome de quem falta: o mais velho vai ao
//    canto escondido) ou 'abaixa' (outra coisa);
//  · `tampa(a, b)`: a tampa da gema abre com estes dois padrões lado a lado? (o de um dos mais velhos de H3 e o da criança, em qualquer ordem: amar é
//    escrever o padrão do outro ao lado do seu).
export function cidadeNomes(SALA, o = {}) {
  const lex = o.lex ?? [];
  const S = (s) => [...s].sort((a, b) => a - b).join(',');
  const PTS = (w) => {
    const g = w?.g;
    return g ? [...new Set([...(g.p || []), ...(g.l || []).flat()])].sort((a, b) => a - b).join(',') : null;
  };
  const NM = Object.fromEntries(Object.entries(SALA.nomes).map(([k, v]) => [k, new Set(v)]));
  const FAM = SALA.familias;
  const PERG = PTS(lex.find((w) => w.id === SALA.conversa.pergunta));
  const aqui = (casa) => {
    const f = FAM[casa];
    return [...f.velhos, ...(f.falta ? [] : [f.crianca])];
  };
  function resp(casa, s) {
    const k = S(s);
    if (k === PERG) return 'braço';
    const f = FAM[casa];
    if (aqui(casa).some((n) => S(NM[n]) === k)) return 'aponta';
    if (f.falta && S(NM[f.crianca]) === k) return 'vai';
    return 'abaixa';
  }
  // quem a casa aponta (o nome escrito é de quem está à mesa)
  const quem = (casa, s) => aqui(casa).find((n) => S(NM[n]) === S(s)) ?? null;
  function tampa(a, b) {
    const f = Object.values(FAM).find((x) => x.falta);
    if (!f) return false;
    const par = [S(a), S(b)].sort().join('|');
    return f.velhos.some((v) => [S(NM[v]), S(NM[f.crianca])].sort().join('|') === par);
  }
  return { NM, FAM, S, PTS, PERG, aqui, resp, quem, tampa };
}
