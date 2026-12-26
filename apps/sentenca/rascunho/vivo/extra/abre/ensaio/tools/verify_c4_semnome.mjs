// Verifica «SEM NOME» (capítulo 4, s12; SÓ LÍNGUA: o Arquivo guarda junto o que DIZ O MESMO; docs/cap4/puzzles.md §12; docs/cap4/planta.md §4, §7 e
// §8). O verificador lê o bloco SALA da sala (src/scene/rooms/c4semnome.ts) e a regra de src/scene/semnomeLeitura.js, a MESMA da sala. Prova:
//   1. a planta e o lugar: a caixa (18 × 18, pé-direito 18), a entrada e a saída, a estante de noventa nichos, a passarela, sem furo; o lugar da cena
//      do Escrivão longe da estante e da porta;
//   2. as palavras: todas ensinadas; CONDENADO só nos vereditos (avistado); nada do Escrivão nem de final nas tábuas do puzzle;
//   3. a sala como jogo: o que cada tábua diz (a gramática); as colunas ensinam a regra sozinhas; a resposta única entre TODAS as arrumações; o
//      caminho mais curto; a recusa volta ao começo;
//   4. as pistas necessárias e as armadilhas (as leituras erradas da gramática e as outras maneiras de arrumar um arquivo não dão resposta);
//   5. a sorte e o custo de testar (L1, L3); 6. a régua.
// Uso: node tools/verify_c4_semnome.mjs
import { readFileSync } from 'node:fs';
import { lerSala, plantaSala, portaLocal } from './troca_modelo.mjs';
import { semnomeLeitura, sentido } from '../src/scene/semnomeLeitura.js'; // (a regra: a MESMA da sala, rooms/c4semnome.ts)

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c4semnome', 'c4semnome.ts');
console.log(`(o bloco SALA de ${fonte}; a regra de src/scene/semnomeLeitura.js)`);
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const PT = Object.fromEntries(LEX.map((w) => [w.id, w.pt.split(' ')[0].toUpperCase()]));
const frase = (ws) => `«${ws.map((w) => PT[w] ?? w).join(' ')}»`;
const R = semnomeLeitura(SALA);
const { X0, X1, Z0, Z1 } = SALA.caixa;
const min = (s) => (s >= 5400 ? `${(s / 3600).toFixed(s > 36e4 ? 0 : 1)} h` : `${Math.round(s / 60)} min`);
const fmt = (n) => Math.round(n).toLocaleString('pt-BR');
const CAP = SALA.estante.baixo.length;
const colDe = (v) => (v.startsWith('b') ? null : v.split(':')[0]);
const INI = Object.fromEntries(R.MOVEIS.map((t) => [t, colDe(SALA.inicio[t])]));
const SOLTAS = R.MOVEIS.filter((t) => !INI[t]);
const GUARD = R.MOVEIS.filter((t) => INI[t]);

// ══ 1. A PLANTA E O LUGAR ══
console.log('1. A planta e o lugar');
{
  check(X1 - X0 === SALA.planta.largura && Z1 - Z0 === SALA.planta.comprimento && SALA.planta.teto === 18, `a caixa é a da planta: ${X1 - X0} × ${Z1 - Z0} m, pé-direito ${SALA.planta.teto}, o chão a ${SALA.planta.nivel} m`);
  const P = plantaSala('12');
  const [ox, oy] = SALA.mundo.origem;
  check([ox + X0, oy + Z0, ox + X1, oy + Z1].every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, a caixa da planta (${P.rect.join(', ')})`);
  const ent = portaLocal(P.ent, SALA.mundo.origem);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  check(P.ent.lado === 'S' && ent.x === SALA.mundo.entrada.x && P.ext.lado === 'W' && sai.z === SALA.mundo.saida.z && SALA.porta.z === sai.z, `entra-se pela parede sul (x ${ent.x}, da s11) e sai-se pela oeste (z ${sai.z}, para a s13)`);
  check(R.COLUNAS.length * SALA.estante.linhas === 90, `a estante tem ${R.COLUNAS.length} colunas de ${SALA.estante.linhas} nichos: noventa`);
  check(Math.min(...SALA.estante.baixo) > 0.9 && Math.max(...SALA.estante.baixo) < SALA.passarela.y - 0.5 && Math.min(...SALA.estante.alto) > SALA.passarela.y + 0.5, 'as três fileiras de baixo ficam ao alcance (pela lousa-painel), embaixo da passarela; as duas do alto, na altura do olho de quem está nela');
  // do chão não se leem as do alto: o parapeito cheio da passarela tapa a escrita delas até certa distância; dali para trás, quantas linhas da
  // tela tem um símbolo (0,24 m; a tela tem ~280 linhas no PC, 360 no pixel fino)? Com menos de ~8 não se lê
  const [, , , zp] = SALA.passarela.rect;
  const topo = SALA.passarela.y + SALA.passarela.parapeito;
  let linhas = 0;
  let onde = 0;
  for (const [y, pe] of SALA.estante.alto.flatMap((a) => [0.26, 0, -0.26].map((d) => [a + d, 1.62])))
    for (let z = zp + 0.3; z <= Z1 - 0.3; z += 0.05) {
      const f = (z - (zp + 0.15)) / (z - (Z0 + 0.3));
      if (pe + (y - pe) * f <= topo) continue; // (o parapeito no meio)
      const n = (0.24 / Math.hypot(z - (Z0 + 0.3), y - pe) / (2 * Math.tan((33 * Math.PI) / 180))) * 360;
      if (n > linhas) (linhas = n), (onde = z - Z0);
    }
  check(linhas < 8, `do chão as fileiras do alto não se leem: o parapeito as tapa de perto, e de onde a primeira linha de escrita aparece (${onde.toFixed(1)} m da estante) um símbolo tem ${linhas.toFixed(1)} linhas da tela, no pixel mais fino. Só da passarela`);
  const py = readFileSync(new URL('./planta/planta_cap4.py', import.meta.url), 'utf8').match(/put\(R4\('12'[^\n]*/)[0];
  check(!/hole=/.test(py) && !('furo' in SALA), 'nenhum furo no Arquivo (planta.md §8)');
  const C = SALA.cena;
  const dE = Math.min(...[C.apaga.p, C.senta.p, ...C.marcas.map(([z]) => [X1, z])].map(([x, z]) => Math.hypot(x - 2.6, z - (Z0 + 0.4))));
  check(dE > 9 && C.senta.p[1] < -2 && C.senta.p[0] < X1, `o lugar da cena do Escrivão (a parede leste, perto da entrada) fica a ${dE.toFixed(1)} m da estante e do outro lado da porta: fora do puzzle`);
}

// ══ 2. AS PALAVRAS ══
console.log('\n2. As palavras');
const FORTES = new Set(['efeito', 'demo', 'rotulo', 'figura', 'dado', 'deducao', 'pergunta']);
const TODAS = [...Object.values(SALA.tabuas), ...SALA.estante.colunas.flatMap((c) => c.alto)];
{
  const m = (canal, ...ws) => ws.map((w) => ({ w, canal }));
  const lista = (arq, nomeL, extra = {}) => {
    const src = readFileSync(new URL(arq, import.meta.url), 'utf8');
    const a = src.indexOf(`const ${nomeL} = [`);
    const b = src.indexOf('\n];', a);
    return new Function('m', ...Object.keys(extra), `return ${src.slice(a + `const ${nomeL} = `.length, b + 2)};`)(m, ...Object.values(extra));
  };
  const NUM = (...n) => n.map((x) => `n${x}`);
  const salas = [...lista('./verify_vocabulario.mjs', 'CAP1'), ...lista('./verify_c2_vocabulario.mjs', 'CAP2', { NUM }), ...lista('./verify_c3_vocabulario.mjs', 'CAP3', { NUM })];
  const fortes = new Set();
  for (const s of salas) for (const x of s.mostra) if (FORTES.has(x.canal)) fortes.add(x.w);
  const pede = [...new Set(TODAS.flat())];
  const falta = pede.filter((w) => !fortes.has(w));
  check(!falta.length, `as ${pede.length} palavras das tábuas já foram ensinadas por canal forte nos capítulos 1 a 3: ${pede.map((w) => PT[w]).join(', ')}${falta.length ? ` (FALTA: ${falta})` : ''}`);
  check(!pede.includes('condenado') && SALA.vereditos.frase.includes('condenado'), `CONDENADO só nos vereditos das outras paredes (${frase(SALA.vereditos.frase)}): avistado, nunca exigido`);
  check(!pede.some((w) => ['escrivao', 'juiz', 'julgar', 'lancar', 'acender', 'casa', 'boato', 'conf', 'perg', 'atravessar', 'nome'].includes(w)), 'nas tábuas do puzzle, nada do Escrivão, nada da acusação do jogador (ACENDER, CASA), nenhuma marca e nenhuma palavra de final: força 0');
  check(TODAS.every((f) => f.length <= 9), 'cada tábua cabe em três linhas de três símbolos (todas do mesmo tamanho: por fora, iguais)');
  check(TODAS.every((f) => f.includes('voce')), 'todas dizem VOCÊ e nenhuma diz um nome');
}

// ══ 3. A SALA COMO JOGO ══
console.log('\n3. A sala como jogo');
const SENT = R.SENT;
const CL = [...new Set(Object.values(SENT))];
let SOL = null;
{
  check(TODAS.every((f) => sentido(f) !== null), 'a gramática lê todas as tábuas (nenhuma frase fora dela)');
  for (const s of CL) note(`${s}: ${R.MOVEIS.filter((t) => SENT[t] === s).map((t) => `${t} ${frase(R.FRASE[t])}`).join(' · ')}`);
  for (const c of SALA.estante.colunas) {
    const alto = new Set(c.alto.map((f) => sentido(f)));
    const baixo = GUARD.filter((t) => INI[t] === c.id);
    note(`${c.id}: no alto ${c.alto.length ? c.alto.map(frase).join(' · ') : '(vazio)'}; embaixo ${baixo.length ? baixo.map((t) => `${t}${[...alto][0] && SENT[t] !== [...alto][0] ? ' (outra coisa!)' : ''}`).join(', ') : '(vazio)'}`);
  }
  // a regra se aprende das tábuas guardadas: pares de frases diferentes, na mesma coluna, que dizem o mesmo
  const pares = SALA.estante.colunas.flatMap((c) => {
    const l = [...c.alto, ...GUARD.filter((t) => INI[t] === c.id).map((t) => R.FRASE[t])];
    return l.flatMap((a, i) => l.slice(i + 1).filter((b) => a.join() !== b.join() && sentido(a) === sentido(b)).map((b) => [a, b]));
  });
  check(pares.length >= 4, `${pares.length} pares guardados juntos dizem o mesmo com outras palavras (é o que ensina a regra), em ${new Set(pares.map(([a]) => sentido(a))).size} coisas diferentes`);
  // a resposta: aceita = uma partição pelos sentidos, cada sentido numa coluna só. Todas as maneiras de dar as colunas aos sentidos (o que a regra
  // aceita não pode ser outra coisa: coluna com um sentido só, sentido numa coluna só, nada fora), com a capacidade de cada coluna
  const usa = (a, resto) => (!resto.length ? [a] : R.COLUNAS.filter((c) => !Object.values(a).includes(c)).flatMap((c) => usa({ ...a, [resto[0]]: c }, resto.slice(1))));
  const todas = usa({}, CL);
  const ok = todas.filter((a) => {
    const onde = Object.fromEntries(R.MOVEIS.map((t) => [t, a[SENT[t]]]));
    return R.aceita(onde) && R.COLUNAS.every((c) => R.MOVEIS.filter((t) => onde[t] === c).length <= CAP);
  });
  check(CL.length === R.COLUNAS.length, `as tábuas dizem ${CL.length} coisas diferentes, e há ${R.COLUNAS.length} colunas`);
  check(ok.length === 1, `das ${todas.length} maneiras de dar uma coluna a cada coisa, a Casa aceita UMA`);
  SOL = Object.fromEntries(R.MOVEIS.map((t) => [t, ok[0][SENT[t]]]));
  // por força bruta também, nas seis soltas e na guardada errada (as outras no lugar): 6^7 arrumações
  const erradas = GUARD.filter((t) => SOL[t] !== INI[t]);
  const mexe = [...SOLTAS, ...erradas];
  let n = 0;
  let boas = 0;
  let igual = true;
  const rec = (i, onde, cont) => {
    if (i === mexe.length) {
      n++;
      if (R.aceita(onde)) {
        boas++;
        if (R.MOVEIS.some((t) => onde[t] !== SOL[t])) igual = false;
      }
      return;
    }
    for (const c of [null, ...R.COLUNAS]) {
      if (c && cont[c] >= CAP) continue;
      if (c) cont[c]++;
      rec(i + 1, { ...onde, [mexe[i]]: c }, cont);
      if (c) cont[c]--;
    }
  };
  const cont0 = Object.fromEntries(R.COLUNAS.map((c) => [c, GUARD.filter((t) => !erradas.includes(t) && INI[t] === c).length]));
  rec(0, { ...INI }, cont0);
  check(boas === 1 && igual, `por força bruta (as seis soltas e a guardada errada em qualquer lugar): ${fmt(n)} arrumações, ${boas} aceita, a mesma`);
  check(erradas.length === 1, `uma tábua já guardada está na coluna errada: ${erradas.map((t) => `${t} ${frase(R.FRASE[t])}, na ${INI[t]}, é da ${SOL[t]}`).join('')}`);
  const vazias = R.COLUNAS.filter((c) => !SALA.estante.colunas.find((x) => x.id === c).alto.length && !GUARD.some((t) => INI[t] === c));
  check(vazias.length === 1 && SOLTAS.filter((t) => SOL[t] === vazias[0]).length === 2, `a coluna toda vazia (${vazias}) recebe a coisa que nenhuma outra diz: ${SOLTAS.filter((t) => SOL[t] === vazias[0]).map((t) => frase(R.FRASE[t])).join(' e ')}`);
  const movs = R.MOVEIS.filter((t) => SOL[t] !== INI[t]).length;
  note(`a resposta: ${R.COLUNAS.map((c) => `${c}: ${R.MOVEIS.filter((t) => SOL[t] === c).join(', ')}`).join(' · ')}; ${movs} tábuas mudam de lugar (${movs * 2} toques)`);
  check(!R.aceita(INI), 'do começo, recusa; e a recusa devolve as onze tábuas às vagas do começo (nenhuma arrumação prende ninguém: toda tábua se tira e se põe)');
  check(new Set(Object.values(SALA.inicio)).size === R.MOVEIS.length, 'cada tábua tem uma vaga só no começo');
  globalThis.__S = { movs, n, erradas };
}

// ══ 4. AS PISTAS NECESSÁRIAS E AS ARMADILHAS ══
console.log('\n4. As pistas necessárias e as armadilhas');
{
  const { erradas } = globalThis.__S;
  // as leituras erradas da gramática, rodadas como regra da Casa: nenhuma dá uma arrumação (nem a certa)
  const conta = (M) => {
    const Q = semnomeLeitura(SALA, M);
    const S = [...new Set(Object.values(Q.SENT))];
    const usa = (a, resto) => (!resto.length ? [a] : Q.COLUNAS.filter((c) => !Object.values(a).includes(c)).flatMap((c) => usa({ ...a, [resto[0]]: c }, resto.slice(1))));
    return usa({}, S).filter((a) => {
      const onde = Object.fromEntries(Q.MOVEIS.map((t) => [t, a[Q.SENT[t]]]));
      return Q.aceita(onde) && Q.COLUNAS.every((c) => Q.MOVEIS.filter((t) => onde[t] === c).length <= CAP);
    }).length;
  };
  for (const [M, n] of [[{ semOrdem: true }, 'quem lê ANTES e DEPOIS como a mesma coisa'], [{ contaNome: true }, 'quem conta o nome (PEDRA UM E PEDRA DOIS = três pedras)'], [{ nomeConta: true }, 'quem lê a quantidade como nome (DOIS PEDRA = a pedra DOIS)'], [{ semQuem: true }, 'quem não vê a diferença entre quem vê e quem faz']]) check(conta(M) === 0, `${n}: nenhuma arrumação fecha (duas colunas do alto passariam a dizer o mesmo, ou uma coisa não cabe)`);
  // as outras maneiras de arrumar um arquivo: desmentidas pelas tábuas guardadas (ou não fecham)
  const guard = SALA.estante.colunas.map((c) => [...c.alto, ...GUARD.filter((t) => INI[t] === c.id && !erradas.includes(t)).map((t) => R.FRASE[t])]);
  for (const [n, f] of [
    ['pela primeira palavra', (w) => w[0]],
    ['pelo tamanho da frase', (w) => w.length],
    ['pelas mesmas palavras (em qualquer ordem)', (w) => [...w].sort().join()],
    ['pela palavra do meio (ANTES, DEPOIS, E)', (w) => ['antes', 'depois', 'e'].filter((x) => w.includes(x)).join()],
    ['pela última palavra', (w) => w.at(-1)],
    ['pela quantidade de pedras escritas', (w) => w.filter((x) => x === 'pedra').length],
  ]) {
    const junta = guard.every((l) => new Set(l.map(f)).size <= 1);
    const separa = new Set(guard.filter((l) => l.length).map((l) => f(l[0]))).size === guard.filter((l) => l.length).length;
    check(!(junta && separa), `arrumar ${n}: as tábuas já guardadas desmentem (${!junta ? 'há coluna com duas' : 'duas colunas com a mesma'})`);
  }
  // «o que está guardado está certo»
  const fixa = SOLTAS.length;
  check(erradas.every((t) => SOL[t] !== INI[t]) && !R.aceita({ ...SOL, [erradas[0]]: INI[erradas[0]] }), `«o que está guardado está certo» (mexer só nas ${fixa} soltas): nenhuma resposta`);
  const [t] = erradas;
  const irma = GUARD.find((q) => q !== t && SENT[q] === SENT[t]);
  check(!!irma && INI[irma] !== INI[t], `do chão já se desconfia: ${t} (na ${INI[t]}) diz o mesmo que ${irma} (na ${INI[irma]}), duas colunas para uma coisa só; do alto se vê qual está errada (na ${INI[t]}, as de cima falam das pedras UM e DOIS)`);
  const L = R.FRASE[t].join(' ');
  const viz = SALA.estante.colunas.find((c) => c.id === INI[t]).alto.map((f) => f.join(' ')).find((f) => [...f.split(' ')].sort().join() === [...L.split(' ')].sort().join());
  check(!!viz, `e as duas têm as MESMAS palavras, noutra ordem: ${frase(R.FRASE[t])} e ${frase(viz.split(' '))} (o número antes conta, depois é nome)`);
  // quem não sobe à passarela: que colunas sobram para as coisas que só o alto diz
  const semAlto = { ...SALA, estante: { ...SALA.estante, colunas: SALA.estante.colunas.map((c) => ({ ...c, alto: [] })) } };
  const Q = semnomeLeitura(semAlto);
  const usa = (a, resto) => (!resto.length ? [a] : Q.COLUNAS.filter((c) => !Object.values(a).includes(c)).flatMap((c) => usa({ ...a, [resto[0]]: c }, resto.slice(1))));
  // (ele deixa no lugar as guardadas que não brigam com nada: as da 1ª e as da 2ª coluna)
  const chao = usa({}, CL).filter((a) => ['T1', 'T3'].every((q) => a[SENT[q]] === INI[q]));
  check(chao.length > 1, `quem não sobe à passarela fica com ${chao.length} maneiras (três coisas para três colunas): o alto decide`);
  globalThis.__S.chao = chao.length;
}

// ══ 5. A SORTE E O CUSTO ══
console.log('\n5. A sorte e o custo de testar');
{
  const C = SALA.custo;
  const { movs, chao } = globalThis.__S;
  const c = movs * C.mover + C.andar + C.tentar + C.recusa;
  // as arrumações que a Casa julga: as onze tábuas em cinco colunas de até três (todas guardadas; o lugar dentro da coluna não importa)
  const fat = (n) => (n < 2 ? 1 : n * fat(n - 1));
  let N = 0;
  const rec = (i, rest, div) => {
    if (i === R.COLUNAS.length) return rest === 0 && (N += fat(R.MOVEIS.length) / div), undefined;
    for (let k = 0; k <= Math.min(CAP, rest); k++) rec(i + 1, rest - k, div * fat(k));
  };
  rec(0, R.MOVEIS.length, 1);
  // só as seis soltas, com as guardadas no lugar (o que tenta quem não desconfia): nenhuma serve
  let NS = 0;
  const livre = R.COLUNAS.map((q) => CAP - GUARD.filter((t) => INI[t] === q).length);
  const rs = (i, l) => {
    if (i === SOLTAS.length) return NS++, undefined;
    l.forEach((v, k) => v > 0 && rs(i + 1, l.map((x, j) => (j === k ? x - 1 : x))));
  };
  rs(0, livre);
  check(1 / N <= 1 / 1000, `p1 = 1 em ${fmt(N)} (as onze tábuas nas cinco colunas); a montagem inteira ~${c} s (${movs} tábuas, a ida à porta, o escuro)`);
  const T = C.pensar * 60;
  // o testador ideal que não lê: primeiro só as soltas (todas erradas), depois as soltas e UMA guardada fora do lugar
  let N1 = 0;
  for (const g of GUARD) {
    const l0 = R.COLUNAS.map((q) => CAP - GUARD.filter((t) => t !== g && INI[t] === q).length);
    let k = 0;
    const r1 = (i, l) => {
      if (i === SOLTAS.length + 1) return k++, undefined;
      l.forEach((v, j) => v > 0 && r1(i + 1, l.map((x, q) => (q === j ? x - 1 : x))));
    };
    r1(0, l0);
    N1 += k;
  }
  const Tid = (NS + N1 / 2) * c;
  check(Tid >= 5 * T, `o testador que não lê (as ${fmt(NS)} arrumações das soltas, todas recusadas; depois, com uma guardada a mais fora do lugar, ${fmt(N1)}): ~${fmt(Tid / 3600)} h, ${fmt(Tid / T)} vezes o pensar (~${C.pensar} min; a faixa 3 pede 5)`);
  note(`o elo mais fraco: quem entendeu tudo e não subiu à passarela, ${chao} maneiras, ~${min(((chao + 1) / 2) * c)}`);
  note('a Casa não diz nada até o «Tentar abrir»: nenhum nicho muda quando a coluna está certa (L2)');
  globalThis.__L = { N, Tid, T };
}

// ══ 6. A RÉGUA ══
console.log('\n6. A régua');
{
  const L = globalThis.__L;
  note(`Ficha: sala de puzzle (só língua, sem o dado) · I 3 (cai «juntas estão as parecidas»: juntas estão as que dizem o mesmo; cai «o que está guardado está certo»; o uso novo: a língua como sentido, não como instrução) · O 2 · M 1 · Inf 2 (metade das colunas só se explica da passarela; a regra não está escrita) · F 3 (p1 1 em ${fmt(L.N)}; T ideal ${fmt(L.Tid / L.T)} ×) · nota 11 → faixa 3 · T pensar ~${SALA.custo.pensar} min`);
}
console.log(fail ? '\nFALHOU' : '\nOK: Sem Nome: cada coluna guarda o que diz o mesmo com outras palavras; uma tábua já guardada está no lugar errado e uma coisa abre a coluna vazia; uma arrumação só. O lugar da cena do Escrivão fica fora do puzzle.');
process.exit(fail ? 1 : 0);
