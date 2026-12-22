// A REGRA DE «SEM NOME» (a s12 do capítulo 4; docs/cap4/puzzles.md §12; PUZZLES.md Sala 73). JavaScript puro, sem dependências: a sala
// (rooms/c4semnome.ts) e o verificador (tools/verify_c4_semnome.mjs) usam ESTE arquivo. Os tipos estão em semnomeLeitura.d.ts.
//
// O ARQUIVO junta numa coluna as tábuas que DIZEM O MESMO (não as parecidas), e nunca abre duas colunas para a mesma coisa.
// A gramática (LINGUA.md), só com o que as tábuas usam:
//   · quantos: o número ANTES da coisa conta («TRÊS PEDRA»); DEPOIS dela, é o nome («PEDRA TRÊS»); E soma («DOIS PEDRA E UM PEDRA» = três pedras);
//   · ordem: «X ANTES Y» = «Y DEPOIS X»;
//   · quem vê e quem faz: «ALGUÉM VER VOCÊ PEGAR …» = «VOCÊ PEGAR … E ALGUÉM VER» (ou «… VER VOCÊ»); o contrário é outra coisa.
// `sentido(palavras)` devolve o que a tábua diz, numa forma só (uma chave de texto): duas tábuas dizem o mesmo se as chaves são iguais; null se a
// frase não é uma das que a gramática cobre. `semnomeLeitura(SALA)` devolve `COLUNAS`, `ALTO` (as tábuas do alto de cada coluna, que não se tocam),
// `FRASE` (a frase de cada tábua), `SENT` (o sentido de cada uma) e `aceita(onde)`: o julgamento. `onde` = a coluna de cada tábua solta ou
// guardada (null = fora da estante): toda tábua guardada, cada coluna com um sentido só (as do alto contam) e cada sentido numa coluna só.
const NUM = { n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 };

// o que se pega: «TRÊS PEDRA», «PEDRA UM E PEDRA DOIS», «LIVRO»... Devolve [a chave, quantas palavras leu], ou null
function itens(ws, i0, M) {
  let i = i0;
  let qtd = 0;
  const nomes = [];
  let livro = false;
  for (;;) {
    if (ws[i] in NUM && ws[i + 1] === 'pedra') {
      if (M.nomeConta) nomes.push(ws[i]);
      else qtd += NUM[ws[i]];
      i += 2;
    } else if (ws[i] === 'pedra' && ws[i + 1] in NUM) {
      if (M.contaNome) qtd += NUM[ws[i + 1]];
      else nomes.push(ws[i + 1]);
      i += 2;
    } else if (ws[i] === 'livro') {
      livro = true;
      i += 1;
    } else return null;
    // (E só continua a lista se depois dele vem outra coisa que se pega; «E ALGUÉM VER» é outra oração)
    if (ws[i] === 'e' && (ws[i + 1] in NUM || ws[i + 1] === 'pedra' || ws[i + 1] === 'livro')) i++;
    else break;
  }
  return [[livro ? 'o livro' : '', qtd ? `${qtd} pedras` : '', nomes.length ? `as pedras ${nomes.sort().join(' ')}` : ''].filter(Boolean).join(' + '), i];
}
// «PEGAR X (ANTES|DEPOIS Y)»: os passos, na ordem em que aconteceram
function pegar(ws, i0, M) {
  if (ws[i0] !== 'pegar') return null;
  const a = itens(ws, i0 + 1, M);
  if (!a) return null;
  const rel = ws[a[1]];
  if (rel !== 'antes' && rel !== 'depois') return [a[0], a[1]];
  const b = itens(ws, a[1] + 1, M);
  if (!b) return null;
  if (M.semOrdem) return [[a[0], b[0]].sort().join(' & '), b[1]];
  return [rel === 'antes' ? `${a[0]} > ${b[0]}` : `${b[0]} > ${a[0]}`, b[1]];
}
const GENTE = new Set(['voce', 'alguem']);
// `M` = os modelos errados (só o verificador os usa): `semOrdem` (ANTES e DEPOIS iguais), `contaNome` (PEDRA TRÊS = três pedras), `nomeConta` (TRÊS
// PEDRA = a pedra TRÊS), `semQuem` (tanto faz quem vê e quem faz)
export function sentido(ws, M = {}) {
  let quem = null;
  let viu = null;
  let i = 0;
  if (!GENTE.has(ws[0])) return null;
  if (ws[1] === 'ver') {
    viu = ws[0];
    quem = ws[2];
    i = 3;
  } else {
    quem = ws[0];
    i = 1;
  }
  if (!GENTE.has(quem)) return null;
  const p = pegar(ws, i, M);
  if (!p) return null;
  i = p[1];
  if (ws[i] === 'e' && GENTE.has(ws[i + 1]) && ws[i + 2] === 'ver') {
    if (viu) return null;
    viu = ws[i + 1];
    i += 3;
    if (ws[i] === quem) i++;
  }
  if (i !== ws.length || viu === quem) return null;
  if (M.semQuem) return `${viu ? 'visto' : 'sem ninguém ver'}: ${p[0]}`;
  return `${quem} pega ${p[0]}${viu ? `; ${viu} vê` : ''}`;
}
export function semnomeLeitura(SALA, M = {}) {
  const COLUNAS = SALA.estante.colunas.map((c) => c.id);
  const FRASE = Object.fromEntries(Object.entries(SALA.tabuas));
  const SENT = Object.fromEntries(Object.entries(FRASE).map(([k, f]) => [k, sentido(f, M)]));
  const ALTO = Object.fromEntries(SALA.estante.colunas.map((c) => [c.id, c.alto]));
  const MOVEIS = Object.keys(SALA.inicio);
  function aceita(onde) {
    if (MOVEIS.some((t) => !onde[t])) return false;
    const visto = new Set();
    for (const c of COLUNAS) {
      const s = new Set([...ALTO[c].map((f) => sentido(f, M)), ...MOVEIS.filter((t) => onde[t] === c).map((t) => SENT[t])]);
      if (s.size > 1) return false;
      for (const x of s) {
        if (visto.has(x)) return false;
        visto.add(x);
      }
    }
    return true;
  }
  return { COLUNAS, FRASE, SENT, ALTO, MOVEIS, aceita };
}
