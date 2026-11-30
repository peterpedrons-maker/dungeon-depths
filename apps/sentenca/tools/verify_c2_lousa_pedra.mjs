// Verifica «A Lousa de Pedra» (capítulo 2, sala 5, nível 4; docs/cap2/puzzles.md, ficha s5, 3ª rodada; DESIGN.md §130; a sala:
// src/scene/rooms/c2lousapedra.ts, que copia `LOUSAS` e `GEO` daqui: NÃO mude um sem mudar o outro). Uso: node tools/verify_c2_lousa_pedra.mjs
//
// Fogo + Peso: ESCREVER COM PESO. No chão, nove placas numa grade 3×3 (casas 0..8, linha a linha, como os glifos: a linha 0 é a do FUNDO, a da
// parede onde estão o modelo e a cópia; a coluna 0 é a da esquerda de quem olha para lá). Placa afundada = PONTO. Em cima, penduradas no teto,
// PEDRAS: uma corda segura uma pedra SOZINHA, ou uma BARRA de ferro com uma pedra em cada ponta (duas casas de uma vez). O dado de Fogo queima a
// corda e o que ela segura cai e FICA. O dado de Peso afunda UMA placa livre, e só ele faz a Casa ler. «ACENDER N» = N cordas (os soquetes contam;
// a N-ésima esfria as outras). Quando as N caíram e o dado de Peso descansa numa placa livre, a Casa lê: a casa lisa ao lado do modelo copia ao
// vivo o que está escrito no chão. Errou: escuro (2,5 s), e no escuro as pedras voltam para cima.
//
// A 3ª RODADA (o que a ficha da 2ª não aguentava no espaço): a ficha tratava as cordas como conjuntos soltos ([0], [4], [0,4] numa mesma lousa). No
// chão de verdade, cada casa tem UM lugar em cima dela; uma barra ocupa as duas pontas e o caminho entre elas (o meio de uma barra longa é a casa
// do meio; o de uma barra curta, a quina ou a junta entre as casas), e duas coisas não se cruzam. As três lousas da ficha se chocam (o «4» três
// vezes na lousa 2; o «4» e o «5» duas vezes na porta). E uma barra longa CAÍDA deita por cima da casa do meio, na altura da pedra: o dado não
// cabe embaixo (a barra 0-8 da ficha tampava o centro, que era onde o dado ia). As lousas abaixo são as da ficha refeitas para caber, com as mesmas
// lições (o dado é o último ponto; uma corda pode ser dois pontos; o dado vai embaixo de uma pedra que não é dele) e os mesmos modelos e frases.
import { readFileSync } from 'node:fs';
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const W = Object.fromEntries((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => [w.id, w]));
const pts = (id) => [...W[id].g.p].sort((a, b) => a - b);

// ── AS TRÊS LOUSAS (a sala lê isto) ── cada grupo: as casas que ele derruba (uma = pedra sozinha; duas = barra)
export const LOUSAS = [
  // regra: queimar a pedra sozinha do canto do fundo à esquerda (0) e pôr o dado no canto da frente à direita (8), onde não há nada pendurado.
  // Iscas: a pedra do CENTRO (quem lê «UM» pelo desenho, o ponto do meio) e a barra da frente (6-7: mostra que uma corda derruba duas)
  { nome: 'Lousa 1 · copiar DOIS · «ACENDER UM»', alvo: 'n2', n: 1, grupos: [[0], [4], [6, 7]], solucao: { queima: [[0]], dado: 8 } },
  // torção: três pontos e uma corda: só uma BARRA dá dois. A barra 4-8 (o centro e o canto da frente à direita) e o dado no canto do fundo à
  // esquerda (0), EMBAIXO da pedra sozinha que está lá: o hábito da lousa 1 (queimar a pedra sozinha que está em cima do glifo) deixa dois pontos
  // para um dado só. A pedra do canto do fundo à direita (2) é a do glifo lido ao contrário (2, 4, 6)
  { nome: 'Lousa 2 · copiar TRÊS · «ACENDER UM»', alvo: 'n3', n: 1, grupos: [[4, 8], [0], [2]], solucao: { queima: [[4, 8]], dado: 0 } },
  // porta: cinco pontos e duas cordas: as duas têm de ser barras inteiras em cima do glifo (2 + 2 + o dado). Três grupos estão inteiros em cima
  // do CINCO (a barra longa do fundo 0-2, a barra 4-6 e a pedra sozinha do canto 8): não dá para queimar os três, e a conta diz quais. O dado vai
  // no 8, embaixo da pedra sozinha. Iscas: a barra 5-7 (casas fora do glifo) e a pedra sozinha da esquerda (3)
  { nome: 'Porta · CINCO · «ACENDER DOIS»', alvo: 'n5', n: 2, grupos: [[0, 2], [4, 6], [8], [5, 7], [3]], solucao: { queima: [[0, 2], [4, 6]], dado: 8 } },
];
// ── A GEOMETRIA (a sala lê isto; coordenadas LOCAIS da sala: x para a direita de quem entra, z para trás, a entrada em +z, y 0 = o chão) ──
export const GEO = {
  RX: 5.0, Z1: 2.0, Z0: -22.0, TETO: 4.4,
  passo: 1.8, // de uma casa à outra
  placa: 0.7, // a meia largura da placa (a de pesoFisica.ts)
  secoes: [
    { zc: -2.0, parede: -6.0 }, // lousa 1: o centro da grade e a parede do fundo dela (com a grade G1 no arco)
    { zc: -10.0, parede: -14.0 }, // lousa 2 (G2)
    { zc: -18.0, parede: -22.0 }, // a porta (a parede do fundo da sala)
  ],
  pedra: { w: 0.44, h: 0.3 }, // a pedra (um PEQUENO, a mesma em todas: aqui o peso não conta, toda pedra afunda a placa)
  barra: 0.08, // a barra de ferro, deitada por cima das duas pedras
  pendura: 2.1, // o pé das pedras penduradas (o jogador passa por baixo: o olho a 1,6 m)
  // o MODELO (o glifo a copiar) e a CÓPIA (a casa lisa que copia o chão), lado a lado na parede do fundo, à ESQUERDA do arco: à direita, o dado
  // da mão os cobria (no PC e no celular ele fica embaixo, à direita da tela); «ACENDER N» em cima do modelo, os soquetes em cima da cópia
  modelo: { x: -3.85, y: 1.35, tam: 0.6 },
  copia: { x: -2.55, y: 1.35, tam: 0.6 },
  frase: { y: 1.85 }, // «ACENDER N» em cima do modelo; os soquetes em cima da cópia
};

// ── o motor (scene.ts) ──
const EYE = 1.6;
const HAND = EYE - 0.26; // (handWorld: 26 cm abaixo do olho, 60 cm à frente)
const FOGO = { speed: 8.5, g: 16 }; // PHYS[3]
const PLACE_RANGE = 3.2;
const PLAYER_R = 0.3;

// ── a física do teto: cada casa tem UM lugar; a barra ocupa o caminho dela (centros, juntas de lado e quinas) ──
// pontos da rede fina: (2·linha, 2·coluna) = o centro da casa; os ímpares são as juntas e as quinas entre as casas
const rc = (i) => [Math.floor(i / 3), i % 3];
function caminho(g) {
  if (g.length === 1) {
    const [r, c] = rc(g[0]);
    return [[2 * r, 2 * c]];
  }
  const [r1, c1] = rc(g[0]);
  const [r2, c2] = rc(g[1]);
  const dr = r2 - r1;
  const dc = c2 - c1;
  const n = 2 * Math.max(Math.abs(dr), Math.abs(dc));
  const ok = (dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc)) && n <= 4;
  if (!ok) return null; // (barra torta ou comprida demais: não existe)
  const out = [];
  for (let k = 0; k <= n; k++) out.push([2 * r1 + (2 * dr * k) / n, 2 * c1 + (2 * dc * k) / n]);
  return out;
}
// a casa (ou nada) embaixo do MEIO de uma barra longa: ela fica tapada depois que a barra cai
const tapada = (g) => {
  if (g.length !== 2) return null;
  const [r1, c1] = rc(g[0]);
  const [r2, c2] = rc(g[1]);
  if (Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)) !== 2) return null;
  return ((r1 + r2) / 2) * 3 + (c1 + c2) / 2;
};
function fisica(L) {
  const usado = new Map();
  const erros = [];
  for (const g of L.grupos) {
    const p = caminho(g);
    if (!p) {
      erros.push(`a barra ${g.join('-')} não existe (torta ou longa demais)`);
      continue;
    }
    for (const q of p) {
      const k = q.join(',');
      if (usado.has(k)) erros.push(`${g.join('-')} e ${usado.get(k)} ocupam o mesmo lugar no teto (${k})`);
      else usado.set(k, g.join('-'));
    }
  }
  return erros;
}

// ── a leitura ──
const combos = (arr, k, st = 0) => (k === 0 ? [[]] : arr.slice(st).flatMap((x, i) => combos(arr, k - 1, st + i + 1).map((c) => [x, ...c])));
const caidas = (queima) => [...new Set(queima.flat())];
// as casas onde o dado pode descansar NUMA PLACA depois destas queimas: nem embaixo de pedra caída, nem embaixo de barra longa caída (embaixo de
// pedra AINDA PENDURADA, pode: ela está a 2 m)
const livres = (queima) => {
  const fora = new Set([...caidas(queima), ...queima.map(tapada).filter((x) => x != null)]);
  return [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => !fora.has(i));
};
const desenho = (queima, d) => [...new Set([...caidas(queima), ...(d == null ? [] : [d])])].sort((a, b) => a - b);
const igual = (a, b) => a.join() === b.join();
// todas as respostas com k queimas (o dado sempre numa casa livre)
const respostas = (L, alvo, k = L.n) => {
  const out = [];
  for (const q of combos(L.grupos, k)) for (const d of livres(q)) if (igual(desenho(q, d), alvo)) out.push({ q, d });
  return out;
};
const tentativas = (L) => combos(L.grupos, L.n).reduce((s, q) => s + livres(q).length, 0);
const nome = (q) => q.map((g) => (g.length === 1 ? `a pedra ${g[0]}` : `a barra ${g.join('-')}`)).join(' + ');

let fail = false;
const check = (c, m) => {
  console.log(`  ${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};

// ── A FICHA DA 2ª RODADA: o que não cabia (só para registro; precisa FALHAR na física) ──
console.log('A ficha da 2ª rodada no espaço de verdade (tem de falhar: é o porquê da 3ª rodada)');
{
  const velhas = [
    { nome: 'lousa 1', grupos: [[0], [4], [0, 4]] },
    { nome: 'lousa 2', grupos: [[0, 8], [4], [2, 4]] },
    { nome: 'porta', grupos: [[4], [4, 6], [0, 2], [5, 7], [8], [3, 5]] },
  ];
  for (const v of velhas) {
    const e = fisica(v);
    check(e.length > 0, `${v.nome}: não cabe (${e[0] ?? '?'})`);
  }
  // e a barra 0-8 da lousa 2, caída, tampa o centro: o dado não vai lá
  check(livres([[0, 8]]).indexOf(4) < 0, 'a barra longa 0-8 caída deita por cima do centro: a resposta da ficha (o dado no 4) não existe');
}

const custo = []; // (para o resumo)
for (const L of LOUSAS) {
  console.log('\n' + L.nome);
  const alvo = pts(L.alvo);
  // 1) cabe no teto
  const e = fisica(L);
  check(e.length === 0, e.length ? e.join('; ') : 'cabe no teto: cada casa com uma coisa só em cima, nenhuma barra cruza outra');
  // 2) uma resposta só
  const R = respostas(L, alvo);
  const tot = tentativas(L);
  const sol = L.solucao;
  check(R.length === 1 && igual(R[0].q.map((g) => g.join('-')).sort(), sol.queima.map((g) => g.join('-')).sort()) && R[0].d === sol.dado, `uma resposta só entre ${tot}: queimar ${R[0] ? nome(R[0].q) : '?'} e o dado na casa ${R[0]?.d}`);
  // 3) o dado é sempre um ponto: com as N cordas (ou menos), só com pedras o desenho nunca fica igual ao modelo. Com MAIS cordas, ficaria (a
  //    pedra embaixo da qual o dado vai também cai): é isso que «ACENDER N» guarda (a N-ésima corda esfria as outras)
  const soPedras = (kk) => combos(L.grupos, kk).some((q) => igual(desenho(q, null), alvo));
  check(!Array.from({ length: L.n }, (_, k) => k + 1).some(soPedras), `com ${L.n === 1 ? 'uma corda' : 'as duas cordas'}, só com pedras não dá: o dado é um dos pontos (e entra por último: o Fogo precisa dele na mão)`);
  const mais = [L.n + 1, L.n + 2].filter((kk) => kk <= L.grupos.length && soPedras(kk));
  if (mais.length) console.log(`    (com ${mais[0]} cordas as pedras escreveriam o modelo sozinhas: «ACENDER ${L.n === 1 ? 'UM' : 'DOIS'}» é necessária, ela esfria as outras)`);
  // 4) com menos cordas, a casa lisa nunca mostra o glifo inteiro antes da hora (senão ela "aprova" e a Casa recusa)
  const antes = Array.from({ length: L.n }, (_, k) => k).some((k) => respostas(L, alvo, k).length > 0);
  check(!antes, `com menos de ${L.n} corda${L.n > 1 ? 's' : ''} o desenho nunca fecha (a cópia só fica igual ao modelo quando as cordas acabaram)`);
  // 5) «ACENDER N» (o número de cordas): sem ele, ainda uma resposta só? (o dado sempre acrescenta um ponto: a conta já decide; o número é a regra
  //    que esfria as cordas, e a pista que faz a conta: registro, não exigência)
  const semN = [0, 1, 2, 3, 4].flatMap((k) => (k <= L.grupos.length ? respostas(L, alvo, k) : []));
  console.log(`    (sem o limite de cordas, respostas que a Casa lê (com o dado): ${semN.length}; a conta já decide, e o número é a pista que a faz)`);
  // 6) as armadilhas
  const espelho = alvo.map((i) => (2 - Math.floor(i / 3)) * 3 + (i % 3)).sort((a, b) => a - b); // (o modelo deitado ao contrário: o fundo vira a frente)
  if (!igual(espelho, alvo)) check(respostas(L, espelho).length === 0, `o modelo lido ao contrário (o fundo na frente: ${espelho.join(', ')}) não tem resposta`);
  const glifoDoN = pts(L.n === 1 ? 'n1' : 'n2'); // ler o número da frase pelo DESENHO (UM = o ponto do meio; DOIS = os cantos 0 e 8)
  const pelosPontos = L.grupos.filter((g) => g.some((i) => glifoDoN.includes(i)));
  const resp = L.solucao.queima.map((g) => g.join('-')).sort().join();
  if (pelosPontos.length === L.n && pelosPontos.map((g) => g.join('-')).sort().join() === resp)
    console.log(`    (ler «UM» pelo desenho, o ponto do meio, aponta aqui para a resposta (${nome(pelosPontos)}): a lousa 1 já fechou essa leitura com o escuro, e o soquete mostrou que UM é uma corda)`);
  else if (pelosPontos.length === L.n) {
    const r = livres(pelosPontos).some((d) => igual(desenho(pelosPontos, d), alvo));
    check(!r, `ler «${L.n === 1 ? 'UM' : 'DOIS'}» pelo desenho (queimar o que está em cima de ${glifoDoN.join(' e ')}: ${nome(pelosPontos)}) não fecha`);
  }
  // o hábito da lousa 1: queimar as PEDRAS SOZINHAS que estão em cima do glifo
  const sozinhas = L.grupos.filter((g) => g.length === 1 && alvo.includes(g[0]));
  if (L !== LOUSAS[0]) {
    const h = combos(sozinhas, Math.min(L.n, sozinhas.length)).some((q) => q.length === L.n && livres(q).some((d) => igual(desenho(q, d), alvo)));
    check(!h, `o hábito da lousa 1 (queimar ${sozinhas.length > 1 ? 'as pedras sozinhas' : 'a pedra sozinha'} em cima do glifo: ${nome(sozinhas)}) não fecha: sobram pontos demais para um dado`);
  }
  // queimar TUDO o que está inteiro em cima do glifo (quem só olha, sem contar)
  const inteiros = L.grupos.filter((g) => g.every((i) => alvo.includes(i)));
  const vis = combos(inteiros, L.n);
  const visOk = vis.filter((q) => livres(q).some((d) => igual(desenho(q, d), alvo))).length;
  if (inteiros.length > L.n) check(true, `há ${inteiros.length} grupos inteiros em cima do glifo (${nome(inteiros)}) para ${L.n} corda${L.n > 1 ? 's' : ''}: olhar não basta, é a conta que escolhe`);
  if (L.alvo === 'n5') {
    check(respostas(L, alvo).every((r) => r.d !== 4), 'o hábito «o dado no centro» não fecha: o centro é a ponta da barra 4-6, que tem de cair');
    check(combos(L.grupos, 1).every((q) => livres(q).every((d) => !igual(desenho(q, d), alvo))), 'com uma corda só é impossível');
  }
  // 7) O CUSTO DE QUEM NÃO PENSA (cada tentativa: N queimas de ~5 s, o dado ~3 s, a leitura e o erro ~1,5 s, o escuro 2,5 s, a volta 1,5 s)
  const seg = 8.5 + 5 * L.n;
  const nq = combos(L.grupos, L.n).length;
  const media = (k) => (k + 1) / 2; // (k opções, uma certa, sem repetir: (k + 1) / 2 tentativas na média)
  const linhas = [
    ['ao acaso (cordas e casa do dado)', media(tot), tot],
    ['cordas ao acaso, o dado onde a cópia mais parece o modelo', media(nq), nq],
    ['só o que está inteiro em cima do glifo, sem contar', inteiros.length >= L.n ? media(vis.length) : NaN, vis.length],
    ['quem conta', 1, 1],
  ];
  console.log('    o custo (tentativas na média · no pior caso · tempo na média, a ~' + seg.toFixed(1).replace('.', ',') + ' s cada):');
  for (const [k, m, w] of linhas) if (!Number.isNaN(m)) console.log(`      ${k.padEnd(60)} ${String(m).replace('.', ',').padStart(5)} · ${String(w).padStart(3)} · ${((m * seg) / 60).toFixed(1).replace('.', ',')} min`);
  if (inteiros.length >= L.n) check(visOk === 1, `quem só olha acerta ${visOk} de ${vis.length} (não é só sorte: precisou pôr o modelo no chão e ver as barras)`);
  custo.push({ L, tot, nq, seg });
}

// ── A GEOMETRIA: o que se alcança e o que se vê ──
console.log('\nA geometria (o motor de verdade: arremesso de Fogo 8,5 m/s e g 16, a mão 26 cm abaixo do olho; posicionar a 3,2 m)');
{
  const G = GEO;
  // o arco baixo do Fogo até um ponto a X na horizontal e dy acima da mão: alcança se o discriminante não é negativo (arcTo em scene.ts)
  const alcanca = (X, dy) => FOGO.speed ** 4 - FOGO.g * (FOGO.g * X * X + 2 * dy * FOGO.speed ** 2) >= 0;
  const xMax = (dy) => Math.sqrt(Math.max(0, FOGO.speed ** 4 / FOGO.g ** 2 - (2 * dy * FOGO.speed ** 2) / FOGO.g));
  const topo = G.pendura + G.pedra.h;
  const dy = topo + 0.05 - HAND;
  console.log(`    a corda começa a ${topo.toFixed(2)} m (a pedra de ${G.pendura} a ${topo.toFixed(2)}): o Fogo a alcança a até ${xMax(dy).toFixed(2)} m da mão na horizontal`);
  // o jogador anda na grade (gente não afunda placa): a corda mais longe de onde se pode estar fica a meio passo (o vão entre as placas)
  check(alcanca(G.passo, dy), `de uma casa vizinha (${G.passo} m) o Fogo alcança qualquer corda (o jogador anda em cima das placas)`);
  check(G.pendura - (EYE + 0.15) > 0.25, `as pedras penduradas passam ${(G.pendura - EYE - 0.15).toFixed(2)} m acima da cabeça (olho a 1,6 m)`);
  // posicionar: em cima de cada placa, a mira acha o chão a menos de 3,2 m (a casa vizinha: o olho a 1,6 m de altura e 1,8 m de distância)
  check(Math.hypot(G.passo, EYE) < PLACE_RANGE, `posicionar numa placa vizinha: ${Math.hypot(G.passo, EYE).toFixed(2)} m de mira (menos de ${PLACE_RANGE})`);
  // a grade e os corredores em volta: cabe o jogador (raio 0,3) entre a grade e as paredes
  const borda = G.passo + G.placa;
  check(G.RX - borda >= 2 * PLAYER_R + 0.6, `entre a grade e a parede sobram ${(G.RX - borda).toFixed(1)} m de cada lado (anda-se em volta)`);
  // o modelo e a cópia se leem POR BAIXO das pedras: do pé da grade (a linha da frente, meio passo para trás), a linha do olho até eles passa
  // abaixo do pé das pedras do meio e do fundo
  // (de qualquer ponto entre o pé da grade e a linha do fundo dela, olhando para a parede: só as pedras ENTRE o olho e a parede atrapalham)
  for (const [k, s] of G.secoes.entries()) {
    let pior = Infinity;
    for (let zEye = s.zc - G.passo + 0.3; zEye <= s.zc + G.passo + G.placa + 1.2; zEye += 0.1) {
      const dist = zEye - s.parede;
      for (const alvo of [G.modelo, G.copia, { y: G.frase.y, tam: 0.3 }]) {
        const yTop = alvo.y + alvo.tam / 2;
        for (const zr of [s.zc - G.passo, s.zc, s.zc + G.passo]) {
          const d = zEye - (zr + G.pedra.w / 2); // (a borda da pedra do lado do olho)
          if (d < 0.05 || d > dist) continue;
          const yy = EYE + ((yTop - EYE) * d) / dist;
          pior = Math.min(pior, G.pendura - yy);
        }
      }
    }
    check(pior > 0.05, `seção ${k + 1}: de qualquer ponto da grade, o modelo, a cópia, a frase e os soquetes se leem por baixo das pedras (a linha do olho passa ${pior.toFixed(2)} m abaixo delas, no pior lugar)`);
  }
  // o comprimento: as três seções cabem entre a entrada e a porta
  const s = G.secoes;
  check(G.Z1 - (s[0].zc + G.passo + G.placa) >= 1.2 && s.every((x, i) => x.zc - G.passo - G.placa - x.parede >= 1.2 && (i === 0 || s[i - 1].parede - (x.zc + G.passo + G.placa) >= 1.2)), 'antes e depois de cada grade ficam 1,2 m ou mais (lê-se o modelo de pé, fora da grade)');
}

console.log('\nResumo do custo (o caminho de quem não pensa):');
for (const { L, tot, nq, seg } of custo) console.log(`  ${L.nome.padEnd(40)} ${tot} combinações; cordas ao acaso ${nq} (${(((nq + 1) / 2) * seg / 60).toFixed(1).replace('.', ',')} min na média)`);
console.log(fail ? '\nFALHOU' : '\nOK: A Lousa de Pedra cabe no espaço, tem uma resposta por lousa e as iscas fecham.');
process.exit(fail ? 1 : 0);
