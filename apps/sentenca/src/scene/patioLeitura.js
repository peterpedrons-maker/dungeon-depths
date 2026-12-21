// A REGRA DE «O PÁTIO PARTIDO» (a s7 do capítulo 4; docs/cap4/puzzles.md §7; PUZZLES.md Sala 68). JavaScript puro, sem dependências: a sala
// (rooms/c4patiopartido.ts) e o verificador (tools/verify_c4_patiopartido.mjs) usam ESTE arquivo, como a de «Por Cima das Casas»
// (porcimaLeitura.js). Os tipos estão em patioLeitura.d.ts.
//
// `patioLeitura(SALA, { fam, nome })` lê o bloco SALA da sala e devolve a regra (`fam(w)` = a família da palavra, src/story/lexicon.json; `nome(w)`
// = como a palavra se escreve nos motivos, só para os testes e o verificador):
//  · `lerFora(arr)` / `lerDentro(arr)`: a tela lida do pátio (as faces SUL, de oeste para leste) e de dentro (as faces NORTE, de leste para oeste);
//    `arr` = a estela de cada lugar, f1 a f6;
//  · `faz(w)`: a Casa faz a ordem inteira ou nada («PEGAR PEDRA n (E PEDRA m)* E ABRIR PORTA», a Lacuna; o portão só abre com a laje erguida):
//    null = faz; senão, o porquê (só para os testes);
//  · `julga(arr, o)`: o julgamento de «Tentar abrir» o portão: as duas leituras têm de ser a MESMA frase, e ela, uma ordem feita. null = abre.
//    `o.soFrente` / `o.semAvesso`: os modelos errados de quem pensa pela metade (o verificador);
//  · `verdade(f, nm)`: a gema: o lintel diz uma verdade da sala? «COISA n IGUAL COISA m» com os dois nomes nomeando a mesma coisa (a laje tem
//    dois: DOIS de um lado, CINCO do outro). Nenhuma outra coisa da sala tem nome; nenhum outro verbo diz fato que a Casa conheça.
export function patioLeitura(SALA, o = {}) {
  const fam = o.fam ?? (() => '');
  const nome = o.nome ?? ((w) => w);
  const frase = (ws) => ws.map(nome).join(' ');
  const ST = SALA.estelas;
  const LUG = SALA.tela.lugares.map((l) => l.id); // de oeste para leste (a ordem de quem lê do pátio)
  const lerFora = (arr) => arr.map((s) => ST[s][0]);
  const lerDentro = (arr) => arr.slice().reverse().map((s) => ST[s][1]);
  // os nomes talhados nas coisas da sala (a laje tem dois: um de cada face); cada nome tem de nomear uma coisa só (a Lacuna)
  const NOMES = {};
  for (const w of [SALA.laje.sul, SALA.laje.norte]) (NOMES[w] ??= []).push('laje');

  function faz(w) {
    let i = 0;
    const ergue = new Set();
    if (w[0] === 'pegar') {
      i = 1;
      for (;;) {
        if (w[i] !== 'pedra' || fam(w[i + 1]) !== 'numero') return 'PEGAR sem «PEDRA nome»'; // i18n-ok (testes)
        const quem = NOMES[w[i + 1]] ?? [];
        if (quem.length !== 1) return `PEDRA ${nome(w[i + 1])} nomeia ${quem.length}`; // i18n-ok (testes)
        ergue.add(quem[0]);
        i += 2;
        if (w[i] !== 'e') return 'falta o E'; // i18n-ok (testes)
        i++;
        if (w[i] === 'pedra') continue;
        break;
      }
    }
    if (w[i] !== 'abrir' || w[i + 1] !== 'porta' || i + 2 !== w.length) return 'não é a ordem «… ABRIR PORTA»'; // i18n-ok (testes)
    if (!ergue.has('laje')) return 'a laje tranca o portão'; // i18n-ok (testes)
    return null;
  }

  function julga(arr, m = {}) {
    const fora = lerFora(arr);
    const dent = m.semAvesso ? arr.map((s) => ST[s][1]) : lerDentro(arr);
    if (!m.soFrente && fora.join() !== dent.join()) return `de fora «${frase(fora)}», de dentro «${frase(dent)}»: a Casa não sabe qual fazer`; // i18n-ok (testes)
    return faz(fora);
  }

  // a gema: o que a Casa sabe ser verdade
  const nomeia = (c, n) => (c === 'pedra' && (NOMES[n] ?? []).length === 1 ? NOMES[n][0] : null);
  const verdade = ([c1, n1, v, c2, n2], nm = nomeia) => v === 'igual' && nm(c1, n1) !== null && nm(c1, n1) === nm(c2, n2);

  return { ST, LUG, NOMES, lerFora, lerDentro, faz, julga, nomeia, verdade };
}
