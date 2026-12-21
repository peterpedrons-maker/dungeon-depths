// A REGRA DE «POR CIMA DAS CASAS» (a s6 do capítulo 4; docs/cap4/puzzles.md §6; PUZZLES.md Sala 67). JavaScript puro, sem dependências: a sala
// (rooms/c4porcimadascasas.ts) e o verificador (tools/verify_c4_porcimadascasas.mjs) usam ESTE arquivo, como a conta de «No Fundo»
// (nofundoConta.js). Os tipos estão em porcimaLeitura.d.ts.
//
// `porcimaLeitura(SALA)` lê o bloco SALA da sala e devolve a regra:
//  · `faz(n, M)`: o que cada eco FAZ, pelas pedras das casas dele (`n` = a pedra de cada nicho, na ordem de NICHOS: o índice em PEDRAS, -1 =
//    vazio). Quem PEGA ergue o que houver no nicho dele (pega o que está NO LUGAR); quem ESCOLHE olha as duas pedras da bancada e pega a GRANDE (em
//    vez da pequena), entre duas iguais não pega nenhuma, com uma só pega-a direto (pega, não escolhe), sem nenhuma, nada (escolhe a PEDRA, não o
//    lado); quem CONTA bate uma vez em cada pedra da prateleira. `M` muda a regra (os modelos errados de quem pensa pela metade: o verificador);
//  · `diz(t, lugar, f, M)`: o que a tábua `t` (o id) diz de quem está embaixo dela, no lugar `lugar` (E, K, P, O), com o que os ecos fazem (`f`).
//    EU = o eco daquele lugar (no lugar vazio, ninguém: EU é falso); ALGUÉM / NINGUÉM = os ecos da sala, de qualquer lugar. ESCOLHER é PEGAR + EM
//    VEZ DE: quem escolhe também PEGA;
//  · `aceita(g, n, M)`: a Casa aceita (em «Tentar abrir») se a tábua de cada um dos quatro lugares diz a verdade (`g` = a tábua de cada gancho, na
//    ordem de GANCHOS: o índice em TABUAS). O cabide não é lido.
export function porcimaLeitura(SALA) {
  const CASAS = SALA.casas;
  const GANCHOS = CASAS.filter((c) => c.colar === 'argola').map((c) => c.id);
  const NICHOS = CASAS.filter((c) => c.colar === 'quadrado').map((c) => c.id);
  const LUGARES = Object.keys(SALA.lugares); // E, K, P, O (os quatro lugares que a Casa lê)
  const PEDRAS = Object.keys(SALA.pedras);
  const TABUAS = Object.keys(SALA.tabuas);
  const TAB = Object.fromEntries(TABUAS.map((t) => [t, SALA.tabuas[t].frase]));
  // as pedras: o nome talhado nela (vai com ela) e o tamanho (GRANDE ou PEQUENA)
  const NOME = PEDRAS.map((p) => SALA.pedras[p].nome);
  const GR = PEDRAS.map((p) => SALA.pedras[p].tamanho === 'GRANDE');
  const NI = Object.fromEntries(NICHOS.map((n, i) => [n, i]));
  const GI = Object.fromEntries(GANCHOS.map((g, i) => [g, i]));
  const LE = SALA.lugares;
  const LUG_G = LUGARES.map((k) => GI[LE[k].gancho]);

  function faz(n, M = {}) {
    const [a, b] = LE.E.casas.map((c) => n[NI[c]]);
    let pegaE = -1;
    let escolhe = -1;
    if (a >= 0 && b >= 0) {
      if (M.lado) escolhe = pegaE = M.lado === 'e2' ? b : a; // o hábito: ele pega sempre do mesmo lado
      else if (GR[a] !== GR[b]) escolhe = pegaE = GR[a] ? a : b;
      else if (M.igual) escolhe = pegaE = M.igual === 'e2' ? b : a; // a leitura errada: entre iguais ele pega uma
    } else if (a >= 0 || b >= 0) {
      pegaE = a >= 0 ? a : b;
      if (M.umaEscolhe) escolhe = pegaE; // a leitura da borda: uma pedra só também seria «escolher»
    }
    const pegaP = n[NI[LE.P.casas[0]]];
    const conta = LE.K.casas.filter((c) => n[NI[c]] >= 0).length;
    return { pegaP, pegaE, escolhe, conta };
  }

  const numDe = (w) => +w.slice(1);
  function diz(t, lugar, f, M = {}) {
    const [s, v, x, y] = TAB[t];
    const pedra = v === 'contar' ? null : NOME.indexOf(y);
    const pegouE = M.escolherNaoPega ? (f.escolhe >= 0 ? -1 : f.pegaE) : f.pegaE;
    const pegou = (q) => (q === 'P' ? f.pegaP : q === 'E' ? (M.pegarSoDoQuePega ? -1 : pegouE) : -1);
    if (s === 'eu') {
      if (lugar === 'O') return false;
      if (v === 'pegar') return pegou(lugar) === pedra && pedra >= 0;
      if (v === 'escolher') return lugar === 'E' && f.escolhe === pedra;
      if (v === 'contar') return lugar === 'K' && f.conta === numDe(x);
    }
    if (s === 'ninguem' || s === 'alguem') {
      const alguem = v === 'pegar' ? f.pegaP === pedra || pegouE === pedra : v === 'escolher' ? f.escolhe === pedra : false;
      return s === 'alguem' ? alguem : !alguem;
    }
    return false;
  }

  function aceita(g, n, M = {}) {
    const f = faz(n, M);
    for (let i = 0; i < LUGARES.length; i++) {
      if (M.semVazio && LUGARES[i] === 'O') continue;
      if (!diz(TABUAS[g[LUG_G[i]]], LUGARES[i], f, M)) return false;
    }
    if (M.cabideLido) for (const c of SALA.cabide) if (!diz(TABUAS[g[GI[c]]], 'O', f, M)) return false;
    return true;
  }

  // (a sala) do estado por id (a tábua de cada gancho, a pedra de cada nicho: os ids do bloco SALA, null = vazio) para os índices da regra
  const indices = (ganchos, nichos) => ({
    g: GANCHOS.map((id) => TABUAS.indexOf(ganchos[id])),
    n: NICHOS.map((id) => (nichos[id] ? PEDRAS.indexOf(nichos[id]) : -1)),
  });

  return { GANCHOS, NICHOS, LUGARES, PEDRAS, TABUAS, TAB, NOME, GR, NI, GI, LUG_G, faz, diz, aceita, indices };
}
