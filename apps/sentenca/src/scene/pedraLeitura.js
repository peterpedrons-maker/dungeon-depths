// A REGRA DE «A PEDRA MAIS VELHA» (a s9 do capítulo 4; docs/cap4/puzzles.md §9; PUZZLES.md Sala 70). JavaScript puro, sem dependências: a sala
// (rooms/c4pedramaisvelha.ts) e o verificador (tools/verify_c4_pedramaisvelha.mjs) usam ESTE arquivo, como as do pátio e do entulho
// (patioLeitura.js, entulhoFogo.js). Os tipos estão em pedraLeitura.d.ts.
//
// `pedraLeitura(SALA)` lê o bloco SALA da sala e devolve a regra:
//  · `INI`: as quinze casas de palavra como estão talhadas, [a pedra (sem a marca PERGUNTA), R1, R2, R3, R4], cada uma [pessoa, verbo, coisa];
//  · `ORIGEM`: a pergunta respondida, a pedra com VOCÊ («VOCÊ ACENDER CASA ?»);
//  · `fato(v, o, ctx, M)`: o que é verdade de um registro [pessoa, verbo, coisa], lido PELO ESTADO na hora de tentar (`ctx.st` = as palavras da
//    pedra não são as talhadas; `ctx.dt` = alguma palavra da porta não é a talhada). Devolve { V, A, N } (verdade com VOCÊ, ALGUÉM, NINGUÉM), ou
//    'amb' (ACENDER numa coisa que não é fogo: a luz do braseiro «acende» a pedra? o verificador roda as três leituras), ou 'casa' (a CASA fora da
//    pedra: a pergunta não é mais a dela). `M.trocaCoisa`: o modelo errado em que «trocar» é mudar a coisa de lugar (o verificador);
//  · `regOk(reg, ctx, amb, M)`: o registro é verdade?
//  · `aceita(est, { amb, fogo, M })`: o julgamento de «Tentar abrir» a porta. `est` = [pedra, R1..R4]; `fogo` = o fogo está no braseiro (sem ele, a
//    Casa não lê a pergunta no escuro). `M.semJ1`: o modelo em que a Casa não julgaria a pedra (o verificador: a pergunta forçada pelas palavras).
export function pedraLeitura(SALA) {
  const REG = SALA.porta.registros;
  const INI = [SALA.pedra.frase.slice(0, 3), ...REG.map((r) => r.frase)];
  const ORIGEM = ['voce', 'acender', 'casa']; // a pergunta respondida (a pedra com VOCÊ)

  function fato(v, o, ctx, M = {}) {
    const T = (V, A, N) => ({ V, A, N });
    if (o === 'casa') return 'casa';
    if (v === 'acender') return o === 'brasa' ? T(false, true, false) : 'amb';
    if (v === 'trocar') {
      if (M.trocaCoisa) return T(false, false, true);
      if (o === 'pedra') return ctx.st ? T(true, true, false) : T(false, false, true);
      if (o === 'porta') return ctx.dt ? T(true, true, false) : T(false, false, true);
      return T(false, false, true); // o fogo do braseiro está nele: ninguém o trocou
    }
    if (v === 'pegar') return T(false, false, true);
    return T(false, false, true);
  }
  const PI = { voce: 'V', alguem: 'A', ninguem: 'N' };
  function regOk([p, v, o], ctx, amb, M) {
    const f = fato(v, o, ctx, M);
    if (f === 'casa') return false;
    if (f === 'amb') return amb === 'falso' ? false : amb === 'N' ? p === 'ninguem' : p !== 'ninguem';
    return !!f[PI[p]];
  }
  function aceita(est, { amb = 'falso', fogo = true, M = {} } = {}) {
    if (!fogo) return false; // a pergunta no escuro: a Casa não a lê
    const st = est[0].join() !== INI[0].join();
    const dt = est.slice(1).some((r, i) => r.join() !== INI[i + 1].join());
    if (!M.semJ1 && est[0].join() !== ORIGEM.join()) return false;
    return est.slice(1).every((r) => regOk(r, { st, dt }, amb, M));
  }

  return { REG, INI, ORIGEM, fato, regOk, aceita };
}
