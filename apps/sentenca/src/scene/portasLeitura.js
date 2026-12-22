// A REGRA DE «PORTAS IGUAIS» (a s11 do capítulo 4; docs/cap4/puzzles.md §11; PUZZLES.md Sala 72). JavaScript puro, sem dependências: a sala
// (rooms/c4portasiguais.ts) e o verificador (tools/verify_c4_portasiguais.mjs) usam ESTE arquivo. Os tipos estão em portasLeitura.d.ts.
//
// Os ecos leem só os PONTOS (cap. 3). Numa placa há a palavra TALHADA (que a Troca leva embora) e o GIZ (que fica): quem só vê pontos lê os dois
// JUNTOS, a união. As nove casas da grade 3 × 3: 0 1 2 em cima, 3 4 5 no meio, 6 7 8 embaixo.
// `portasLeitura(SALA, { lex })` (`lex` = o léxico: [{ id, g: { p, l } }], src/story/lexicon.json) devolve:
//  · `S(s)`: a chave de um padrão (os pontos em ordem, «0,2,6»); `PTS(id)`: os pontos de uma palavra do léxico (os do glifo e as pontas das linhas);
//  · `NM`: o nome de cada morador (lista de pontos); `PORTAS`: os ids das quatro portas; `LUGARES`: as cinco placas (o marco e as portas);
//  · `le(lugar, palavras, giz)`: o que se lê numa placa: os pontos da palavra talhada que está nela agora, os do giz velho e os do giz do jogador;
//  · `resp(pts)`: o que os ecos fazem com o que o MARCO diz: 'braço' (NOME: cada um ergue o braço e escreve o nome), 'aponta' (PORTA: cada um
//    aponta a porta dele), 'quem' (o nome de um deles: os outros o apontam) ou 'abaixa' (outra coisa);
//  · `quem(pts)`: de quem é o nome escrito, ou null;
//  · `aceita(palavras, giz)`: «Tentar abrir» a saída: em CADA uma das quatro portas lê-se, exatamente, o nome de quem mora nela.
export function portasLeitura(SALA, o = {}) {
  const lex = o.lex ?? [];
  const S = (s) => [...new Set(s)].sort((a, b) => a - b).join(',');
  const memo = {};
  const PTS = (id) => {
    if (!memo[id]) {
      const g = lex.find((w) => w.id === id)?.g;
      memo[id] = g ? [...new Set([...(g.p || []), ...(g.l || []).flat()])].sort((a, b) => a - b) : [];
    }
    return memo[id];
  };
  const NM = Object.fromEntries(Object.entries(SALA.moradores).map(([k, m]) => [k, m.nome]));
  const PORTAS = SALA.portas.map((p) => p.id);
  const LUGARES = ['marco', ...PORTAS];
  const velho = Object.fromEntries(SALA.portas.map((p) => [p.id, p.giz_velho ?? []]));
  const NOME = S(PTS(SALA.perguntas.nome));
  const PORTA = S(PTS(SALA.perguntas.porta));
  const le = (lugar, palavras, giz = {}) => [...new Set([...PTS(palavras[lugar]), ...(velho[lugar] ?? []), ...(giz[lugar] ?? [])])].sort((a, b) => a - b);
  const quem = (pts) => Object.keys(NM).find((k) => S(NM[k]) === S(pts)) ?? null;
  const resp = (pts) => {
    const k = S(pts);
    if (k === NOME) return 'braço';
    if (k === PORTA) return 'aponta';
    return quem(pts) ? 'quem' : 'abaixa';
  };
  const morador = Object.fromEntries(Object.entries(SALA.moradores).map(([k, m]) => [m.porta, k]));
  const aceita = (palavras, giz = {}) => PORTAS.every((p) => S(le(p, palavras, giz)) === S(NM[morador[p]]));
  return { S, PTS, NM, PORTAS, LUGARES, NOME, PORTA, morador, le, quem, resp, aceita };
}
