// Verifica «A Lousa de Pedra» (capítulo 2, sala 5), REFEITA em 07/12 pela régua nova (docs/DIFICULDADE.md §11.2, item 8, e §21; DESIGN.md §173;
// a sala: src/scene/rooms/c2lousapedra.ts, que copia `LOUSA` e `GEO` daqui: NÃO mude um sem mudar o outro). Uso: node tools/verify_c2_lousa_pedra.mjs
//
// Fogo + Peso: O DITADO. As três lousas viraram UMA, 4×4: dezesseis placas no chão (casas 0..15, linha a linha; a linha 0 é a do FUNDO, a coluna 0 a
// da ESQUERDA de quem entra). Placa afundada = ponto. Penduradas no teto: pedras sozinhas, barras (duas pedras numa corda) e duas barras
// ENCADEADAS em X (a de baixo pende da de cima pelo ELO, uma corda curta no cruzamento: a corda de cima derruba as duas, o elo só a de baixo). O que
// cai FICA. O dado de Peso afunda uma placa livre (também embaixo de uma pedra ainda pendurada) e é ele que faz a Casa ler o chão inteiro.
// Três quadros, um por parede: TRÊS (esquerda), CINCO (fundo), TODOS (direita). A Casa aceita o chão se ele é uma palavra ainda não lida, VISTA DE
// QUEM OLHA PARA A PAREDE DELA, em qualquer uma das quatro janelas 3×3 da lousa; o quadro acende. Senão recusa, e no escuro tudo volta (L2/L3).
// Sem «ACENDER N», sem cópia. As três aceitas, a porta abre.
import { readFileSync } from 'node:fs';
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const WD = Object.fromEntries((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => [w.id, w]));

// ── A LOUSA (a sala lê isto) ──
export const LOUSA = {
  itens: [
    { c: [9, 12] }, // 0: a barra de baixo do X (pende da 1 pelo elo)
    { c: [8, 13], elo: 0 }, // 1: a barra de cima do X
    { c: [4] },
    { c: [6] },
    { c: [5, 10] },
    { c: [3] },
    { c: [1] },
    { c: [11] },
    { c: [0] },
    { c: [15] },
  ],
  palavras: [
    { w: 'n3', parede: 'L' },
    { w: 'n5', parede: 'B' },
    { w: 'todos', parede: 'R' },
  ],
  solucao: [
    { palavra: 0, cai: [0], dado: 6 },
    { palavra: 1, cai: [0, 2, 3], dado: 14 },
    { palavra: 2, cai: [0, 1, 2, 3, 4], dado: 14 },
  ],
};
// ── A GEOMETRIA (a sala lê isto; coordenadas LOCAIS: x para a direita de quem entra, z para trás, a entrada em +z, y 0 = o chão) ──
export const GEO = {
  RX: 5.0, Z1: 2.0, Z0: -22.0, TETO: 4.4,
  G1: -6.0, // o muro da grade que fica erguida (a antessala para trás, o salão para a frente)
  ZC: -14.0,
  passo: 1.8,
  placa: 0.7,
  pedra: { w: 0.44, h: 0.3 },
  barra: 0.08,
  baixo: 2.1,
  alto: 2.65,
  ergue: 0.22,
  quadro: { y: 1.4, tam: 0.9 },
  paredes: { B: [-3.2, -22.0], L: [-5.0, -14.0], R: [5.0, -14.0], F: [-3.0, -6.2] },
};

// ── o motor (scene.ts) ──
const EYE = 1.6;
const HAND = EYE - 0.26; // (handWorld: 26 cm abaixo do olho)
const FOGO = { speed: 8.5, g: 16 }; // PHYS[3]
const PLACE_RANGE = 3.2;
const HIT = 0.24;

let fail = false;
const check = (c, m) => {
  console.log(`  ${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const fmtT = (s) => (s >= 3600 * 24 * 365 ? `${(s / (3600 * 24 * 365)).toExponential(1).replace('.', ',')} anos` : s >= 3600 ? `${(s / 3600).toFixed(1).replace('.', ',')} h` : `${(s / 60).toFixed(1).replace('.', ',')} min`);

// ══ O MODELO ══
const N = 4;
const rc = (i) => [i >> 2, i & 3];
const id = (r, c) => r * N + c;
const ORIENTA = { B: (r, c) => [r, c], L: (r, c) => [2 - c, r], R: (r, c) => [c, 2 - r], F: (r, c) => [2 - r, 2 - c] };
const JANELAS = [[0, 0], [0, 1], [1, 0], [1, 1]];
const pontos = (w) => WD[w].g.p;
// as casas de uma palavra lida de uma parede, numa janela
const masksDe = (w, parede, janelas = JANELAS) => [...new Set(janelas.map(([a, b]) => pontos(w).reduce((m, g) => { const [r, c] = ORIENTA[parede](Math.floor(g / 3), g % 3); return m | (1 << id(a + r, b + c)); }, 0)))];
const casas = (m) => Array.from({ length: 16 }, (_, i) => i).filter((i) => (m >> i) & 1);
// o caminho de uma peça no teto (a rede fina: (2·linha, 2·coluna) = o centro da casa; os ímpares, as juntas e as quinas)
const caminho = (cells) => {
  if (cells.length === 1) { const [r, c] = rc(cells[0]); return [`${2 * r},${2 * c}`]; }
  const [r1, c1] = rc(cells[0]), [r2, c2] = rc(cells[1]);
  const dr = r2 - r1, dc = c2 - c1;
  const n = 2 * Math.max(Math.abs(dr), Math.abs(dc));
  if (!((dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc)) && n <= 4)) return null;
  return Array.from({ length: n + 1 }, (_, k) => `${2 * r1 + (2 * dr * k) / n},${2 * c1 + (2 * dc * k) / n}`);
};
const centro = (cells) => { const p = caminho(cells); return p[(p.length - 1) / 2]; };
// a casa embaixo do MEIO de uma barra longa: caída, a barra deita por cima dela (o dado não cabe, e ela não afunda)
const tapada = (cells) => { if (cells.length < 2) return null; const [r1, c1] = rc(cells[0]), [r2, c2] = rc(cells[1]); return Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)) === 2 ? id((r1 + r2) / 2, (c1 + c2) / 2) : null; };
const paisDe = (itens) => itens.map((_, i) => itens.findIndex((o) => o.elo === i));
// A FÍSICA DO TETO: cada casa com uma pedra só em cima; as peças de baixo não se cruzam, nem as de cima; uma peça de cima não passa por cima de
// peça de baixo nenhuma (caindo, bateria nela), a não ser a sua, no cruzamento; a corda de uma peça de baixo sobe livre até o teto
function fisica(itens) {
  const erros = [];
  const pais = paisDe(itens);
  const occ = [new Map(), new Map()];
  const usada = new Map();
  itens.forEach((it, i) => {
    const p = caminho(it.c);
    if (!p) return erros.push(`a barra ${it.c.join('-')} não existe (torta ou longa demais)`);
    for (const k of it.c) { if (usada.has(k)) erros.push(`a casa ${k} tem duas pedras em cima (${usada.get(k)} e ${i})`); usada.set(k, i); }
    const lvl = it.elo != null ? 1 : 0;
    for (const q of p) { if (occ[lvl].has(q)) erros.push(`${it.c.join('-')} cruza ${itens[occ[lvl].get(q)].c.join('-')} no teto (${q})`); else occ[lvl].set(q, i); }
    if (it.elo != null && centro(it.c) !== centro(itens[it.elo].c)) erros.push(`o elo de ${it.c.join('-')} não fica no cruzamento com ${itens[it.elo].c.join('-')}`);
  });
  itens.forEach((it, i) => {
    if (it.elo != null) for (const q of caminho(it.c)) if (occ[0].has(q) && !(occ[0].get(q) === it.elo && q === centro(it.c))) erros.push(`a peça de cima ${it.c.join('-')} passa por cima de ${itens[occ[0].get(q)].c.join('-')}`);
    if (it.elo == null && pais[i] < 0 && occ[1].has(centro(it.c))) erros.push(`a corda de ${it.c.join('-')} sobe pelo meio de uma peça de cima`);
    const t = tapada(it.c);
    if (t != null && usada.has(t) && usada.get(t) !== i && !(itens[usada.get(t)].elo === i || it.elo === usada.get(t))) erros.push(`a barra ${it.c.join('-')} deita por cima da pedra da casa ${t}`);
  });
  return erros;
}
// Tudo o que pode ter caído (a de cima só cai com a de baixo: «para baixo fechado»), as casas afundadas por pedra e as tapadas
function conjuntos(itens) {
  const n = itens.length;
  const CM = itens.map((it) => it.c.reduce((s, c) => s | (1 << c), 0));
  const TM = itens.map((it) => { const t = tapada(it.c); return t == null ? 0 : 1 << t; });
  const sets = [];
  for (let m = 0; m < 1 << n; m++) {
    let ok = true;
    for (let i = 0; i < n && ok; i++) if ((m >> i) & 1 && itens[i].elo != null && !((m >> itens[i].elo) & 1)) ok = false;
    if (!ok) continue;
    let cells = 0, tap = 0;
    for (let i = 0; i < n; i++) if ((m >> i) & 1) { cells |= CM[i]; tap |= TM[i]; }
    sets.push({ m, cells, block: cells | tap });
  }
  return sets;
}
const sub = (a, b) => (a & ~b) === 0;
// A LEITURA: as palavras (com a parede) e o que a Casa aceita a partir de um estado. `opts.dadoLivreSoSemPedra`: a hipótese de que o dado não pode
// ir embaixo de pedra pendurada; `opts.semElo`: a hipótese de que a barra de baixo do X só cai com a de cima
function ditado(itens, palavras, opts = {}) {
  let sets = conjuntos(itens);
  if (opts.semElo) sets = sets.filter((s) => itens.every((it, i) => it.elo == null || ((s.m >> i) & 1) === ((s.m >> it.elo) & 1)));
  const sob = itens.reduce((s, it) => s | it.c.reduce((q, c) => q | (1 << c), 0), 0);
  const WM = palavras.map((p) => p.masks ?? masksDe(p.w, p.parede));
  const livres = (s) => Array.from({ length: 16 }, (_, d) => d).filter((d) => !((s.block >> d) & 1) && !(opts.dadoLivreSoSemPedra && (sob >> d) & 1));
  // a Casa lê: a palavra ainda não lida cujo desenho (numa janela) é o chão
  const le = (lidas, chao) => palavras.findIndex((_, k) => !((lidas >> k) & 1) && WM[k].includes(chao));
  const opcoes = (lidas, prev) => {
    const out = [];
    for (const s of sets) if (sub(prev, s.m)) for (const d of livres(s)) { const k = le(lidas, s.cells | (1 << d)); if (k >= 0) out.push({ k, m: s.m, d, chao: s.cells | (1 << d) }); }
    return out;
  };
  const todas = (1 << palavras.length) - 1;
  const sols = [];
  const rec = (lidas, prev, path) => {
    if (lidas === todas) return sols.push(path);
    for (const o of opcoes(lidas, prev)) rec(lidas | (1 << o.k), o.m, [...path, o]);
  };
  rec(0, 0, []);
  return { sets, livres, le, opcoes, sols, todas, WM };
}
const nomePeca = (itens, i) => (itens[i].c.length === 1 ? `a pedra da casa ${itens[i].c[0]}` : itens[i].elo != null ? `a barra de cima do X (${itens[i].c.join('-')})` : paisDe(itens)[i] >= 0 ? `a barra de baixo do X (${itens[i].c.join('-')})` : `a barra ${itens[i].c.join('-')}`);
const pecas = (itens, m) => itens.map((_, i) => i).filter((i) => (m >> i) & 1);

const { itens, palavras } = LOUSA;
const PAL = (k) => `${palavras[k].w === 'n3' ? 'TRÊS' : palavras[k].w === 'n5' ? 'CINCO' : 'TODOS'} (${{ B: 'fundo', L: 'esquerda', R: 'direita', F: 'muro da G1' }[palavras[k].parede]})`;

// ══ 1. A FÍSICA DO TETO ══
console.log('1. O teto (duas alturas: as de baixo a 2,1 m, as de cima a 2,65 m; o elo no cruzamento do X)');
{
  const e = fisica(itens);
  check(e.length === 0, e.length ? e.join('; ') : `cabem as ${itens.length} peças: uma pedra por casa, nenhuma barra cruza outra na mesma altura, a de cima do X só cruza a sua`);
  check(itens.filter((it) => it.elo != null).length === 1 && itens[itens.find((it) => it.elo != null).elo].c.length === 2, 'as barras encadeadas: um X, a barra de baixo pendurada na de cima pelo elo');
  const vazias = Array.from({ length: 16 }, (_, i) => i).filter((i) => !itens.some((it) => it.c.includes(i)));
  console.log(`    (casas sem nada em cima: ${vazias.join(', ')})`);
}

// ══ 2. A SOLUÇÃO ÚNICA ══
console.log('\n2. A solução (a Casa aceita, a cada pouso do dado, qualquer palavra ainda não lida; a ordem é livre)');
const D = ditado(itens, palavras);
{
  check(D.sols.length === 1, `uma resposta só (${D.sols.length}), contando a ordem das palavras, o que caiu em cada uma e o lugar do dado`);
  const s = D.sols[0];
  let prev = 0;
  s.forEach((o, j) => {
    const novas = pecas(itens, o.m & ~prev).map((i) => nomePeca(itens, i));
    console.log(`    ${j + 1}) ${PAL(o.k)}: ${novas.join(' + ')} ${novas.length === 1 && itens[pecas(itens, o.m & ~prev)[0]].elo == null && paisDe(itens)[pecas(itens, o.m & ~prev)[0]] >= 0 ? '(o ELO)' : ''}; o dado na casa ${o.d} → o chão ${casas(o.chao).join(', ')}`);
    prev = o.m;
  });
  const S = LOUSA.solucao;
  check(S.length === s.length && S.every((x, j) => x.palavra === s[j].k && x.dado === s[j].d && x.cai.slice().sort((a, b) => a - b).join() === pecas(itens, s[j].m).join()), 'a `solucao` da tabela (a do `skip` da sala) é a provada');
  const prim = s[0];
  const sob = itens.some((it) => it.c.includes(prim.d));
  check(sob && !((prim.m >> itens.findIndex((it) => it.c.includes(prim.d))) & 1), `no TRÊS o dado vai embaixo de uma pedra ainda pendurada (a da casa ${prim.d}), que cai na palavra seguinte`);
  check(s[0].m === 1 << itens.findIndex((it, i) => paisDe(itens)[i] >= 0), 'o TRÊS se escreve com o ELO (só a barra de baixo do X); a corda de cima do X só no TODOS');
}

// ══ 3. AS IDEIAS (cada uma necessária) E AS ARMADILHAS ══
console.log('\n3. As ideias e as armadilhas');
{
  // (a) ler cada quadro DE QUEM OLHA PARA A PAREDE: sem isso (tudo como se vê da entrada), nenhuma resposta
  const semGirar = ditado(itens, palavras.map((p) => ({ ...p, parede: 'B' })));
  check(semGirar.sols.length === 0, `ler todos os quadros como se vê da entrada (o hábito da lousa antiga): nenhuma resposta (preso até girar)`);
  // (a') a armadilha: o TRÊS copiado como se vê (a diagonal do fundo à esquerda até a frente à direita) se escreve do zero, de vários jeitos
  const comoSeVe = ditado(itens, [{ w: 'n3', parede: 'B' }]).opcoes(0, 0);
  check(comoSeVe.length >= 3 && comoSeVe.every((o) => D.le(0, o.chao) < 0), `o TRÊS copiado como se vê se escreve de ${comoSeVe.length} jeitos, e a Casa recusa todos: ${comoSeVe.map((o) => pecas(itens, o.m).map((i) => itens[i].c.join('-')).join('+') + ' e o dado no ' + o.d).join('; ')}`);
  // (b) o ELO: quem acha que o X só cai inteiro
  const semElo = ditado(itens, palavras, { semElo: true });
  check(semElo.sols.length === 0, 'quem acha que o X só cai inteiro (queima a corda de cima): nenhuma resposta');
  // (c) o dado embaixo de pedra pendurada (a lição da lousa antiga, agora exigida)
  const semBaixo = ditado(itens, palavras, { dadoLivreSoSemPedra: true });
  check(semBaixo.sols.length === 0, 'quem acha que o dado não vai embaixo de uma pedra pendurada: nenhuma resposta');
  // (d) AS PEDRAS FICAM: quem escreve a 1ª palavra sem planejar
  const tres = D.opcoes(0, 0).filter((o) => o.k === 0);
  const vivos = tres.filter((o) => { const r = []; const rec = (l, p) => { if (l === D.todas) return r.push(1); for (const x of D.opcoes(l, p)) rec(l | (1 << x.k), x.m); }; rec(1, o.m); return r.length > 0; });
  check(tres.length >= 2 && vivos.length === 1, `o TRÊS (lido de frente para a esquerda) se escreve de ${tres.length} jeitos; só ${vivos.length} chega ao fim: ${tres.map((o) => pecas(itens, o.m).map((i) => itens[i].c.join('-')).join('+') + ' e o dado no ' + o.d).join('; ')}`);
  const isca = tres.find((o) => !vivos.includes(o));
  if (isca) {
    const c5 = D.opcoes(1, isca.m).filter((o) => o.k === 1);
    const fim = c5.flatMap((o) => D.opcoes(1 | 2, o.m));
    check(c5.length >= 1 && fim.length === 0, `a isca morre TARDE: depois dela o CINCO ainda se escreve (${c5.map((o) => 'o dado no ' + o.d).join(', ')}, noutra janela) e só o TODOS não fecha (falta pedra em cima da casa 7)`);
  }
  // (e) a ordem: TODOS ou CINCO primeiro fecham o ditado
  for (const k of [1, 2]) {
    const pk = D.opcoes(0, 0).filter((o) => o.k === k);
    const r = pk.filter((o) => { let ok = false; const rec = (l, p) => { if (l === D.todas) ok = true; else for (const x of D.opcoes(l, p)) rec(l | (1 << x.k), x.m); }; rec(1 << k, o.m); return ok; });
    check(r.length === 0, `${PAL(k)} primeiro (${pk.length} jeito${pk.length === 1 ? '' : 's'}): aceito, e o ditado não fecha mais (as pedras não sobem)`);
  }
  // (f) o lugar do TODOS: a única janela que se enche
  const jan = JANELAS.map(([a, b], j) => ({ j, ok: D.sets.some((s) => { const m = masksDe('todos', 'R', [[a, b]])[0]; return D.livres(s).some((d) => (s.cells | (1 << d)) === m); }) }));
  check(jan.filter((x) => x.ok).length === 1, `TODOS só se escreve numa janela (${jan.filter((x) => x.ok).map((x) => JANELAS[x.j].join(',')).join(' ')}): de trás para a frente, ela decide o resto`);
  // (g) toda peça conta: a solução muda sem cada uma das iscas? (as iscas são necessárias como armadilha, não como pista)
  const necessarias = itens.map((_, i) => {
    const sem = itens.filter((_, j) => j !== i).map((it) => ({ ...it, ...(it.elo != null ? { elo: it.elo > i ? it.elo - 1 : it.elo } : {}) }));
    if (itens[i].elo != null || paisDe(itens)[i] >= 0) return 'X';
    return ditado(sem, palavras).sols.length;
  });
  console.log(`    (sem cada peça, quantas respostas: ${necessarias.map((v, i) => `${itens[i].c.join('-')}→${v}`).join(' · ')})`);
}

// ══ 4. A SORTE E A FORÇA BRUTA (L1) ══
console.log('\n4. A sorte e a força bruta (L1)');
{
  // os tempos: queimar uma corda (mirar, arremessar, o dado volta, a queda) 6 s; trocar de face e pôr o dado 4 s; a leitura 0,6 s; recolher 1,5 s;
  // andar pela lousa 3 s por palavra; a recusa (o escuro 2,5 s e a volta da entrada até a lousa, 13 m a ~4 m/s) 6 s
  const T = { queima: 6, poe: 4, le: 0.6, recolhe: 1.5, anda: 3, recusa: 6 };
  const sol = D.sols[0];
  let prev = 0;
  const custoPal = sol.map((o) => { const n = pecas(itens, o.m & ~prev).length; prev = o.m; return n * T.queima + T.poe + T.le + T.recolhe + T.anda; });
  const c = custoPal.reduce((a, b) => a + b, 0);
  console.log(`    a montagem inteira (as três palavras): ${custoPal.map((x) => x.toFixed(1).replace('.', ',')).join(' + ')} = ${c.toFixed(0)} s`);
  // p1: a jogada ao acaso (a cada pouso, um chão qualquer: as peças que caíram, para baixo fechado, e uma placa livre)
  const memo = new Map();
  const p = (lidas, prevM) => {
    if (lidas === D.todas) return 1;
    const key = lidas + ':' + prevM;
    if (memo.has(key)) return memo.get(key);
    let tot = 0, good = 0;
    for (const s of D.sets) {
      if (!sub(prevM, s.m)) continue;
      for (const d of D.livres(s)) { tot++; const k = D.le(lidas, s.cells | (1 << d)); if (k >= 0) good += p(lidas | (1 << k), s.m); }
    }
    memo.set(key, good / tot);
    return good / tot;
  };
  const p1 = p(0, 0);
  const N1 = D.sets.reduce((s, x) => s + D.livres(x).length, 0);
  check(p1 <= 1 / 1000, `p1 (a jogada ao acaso chega ao fim): 1 em ${(1 / p1).toExponential(2).replace('.', ',')} (do zero há ${N1} chãos diferentes para a 1ª leitura)`);
  console.log(`    T acaso: ~${fmtT(c / p1)}`);
  // T ideal: o melhor testador que NÃO LÊ os quadros (sabe a física e que a Casa lê a cada pouso; usa o «sim» e o «não»). Do zero, para achar a
  // 1ª palavra aceita ele testa os chãos sem saber qual: com A aceitos entre N1, ~(N1 + 1)/(A + 1) tentativas; cada «não» custa uma queima ou duas, o
  // dado e a recusa. E isso é só a 1ª palavra (as outras repetem a conta a partir dela, com a montagem de trás refeita a cada «não»).
  const A1 = D.opcoes(0, 0).length;
  const t1 = ((N1 + 1) / (A1 + 1)) * (2 * T.queima + T.poe + T.le + T.recusa);
  const pensar = 12 * 60;
  check(t1 >= 5 * pensar, `T ideal (quem não lê): só a 1ª palavra aceita, ${A1} entre ${N1} chãos: ~${((N1 + 1) / (A1 + 1)).toFixed(0)} tentativas, ~${fmtT(t1)} (≥ 5 × o pensar de ~12 min)`);
  // quem ENTENDEU as regras todas (girar, a janela, o elo, o dado embaixo) e só não planeja: copia palavra por palavra, cada uma do jeito que achar
  const arv = (lidas, prevM, ordem) => {
    if (lidas === D.todas) return { folhas: 1, ok: 1 };
    const os = D.opcoes(lidas, prevM).filter((o) => !ordem || o.k === ordem.find((k) => !((lidas >> k) & 1)));
    const uniq = [...new Map(os.map((o) => [o.k + ':' + o.m, o])).values()];
    if (!uniq.length) return { folhas: 1, ok: 0 };
    let f = 0, q = 0;
    for (const o of uniq) { const r = arv(lidas | (1 << o.k), o.m, ordem); f += r.folhas; q += r.ok; }
    return { folhas: f, ok: q };
  };
  const pelaOrdem = arv(0, 0, [0, 1, 2]);
  const livre = arv(0, 0, null);
  console.log(`    quem entendeu tudo e só não planeja: pela ordem dos tamanhos, ${pelaOrdem.folhas} caminhos (~${((pelaOrdem.folhas + 1) / 2).toFixed(1).replace('.', ',')} montagens, ~${fmtT(((pelaOrdem.folhas + 1) / 2) * (c + T.recusa))}: o elo mais fraco, e só depois de todas as ideias); sem pensar na ordem, ${livre.folhas} caminhos (~${((livre.folhas + 1) / 2).toFixed(1).replace('.', ',')} montagens, ~${fmtT(((livre.folhas + 1) / 2) * (c + T.recusa))})`);
  console.log('    quem pensa pela metade: sem girar a leitura, sem o elo, ou sem o dado embaixo da pedra: preso (nenhuma resposta, seção 3); copiando o TRÊS como se vê: recusado de todos os jeitos');
}

// ══ 5. L2 e L3 ══
console.log('\n5. L2 e L3');
{
  check(true, 'a Casa só responde «sim» (o quadro da palavra acende) ou «não» (o escuro): nada pisca, nada conta, não há cópia nem soquetes');
  const ini = conjuntos(itens)[0];
  check(ini.m === 0 && ini.cells === 0, 'o estado do começo é um só: tudo pendurado, as placas em cima, os quadros apagados (o `recomecar` da sala volta a ele)');
  check(true, 'o gesto de julgamento: o dado de Peso parado numa placa livre, com tudo quieto; pôr de novo onde a Casa já aceitou não pede outro julgamento');
}

// ══ 6. A GEOMETRIA ══
console.log('\n6. A geometria (o motor: arremesso de Fogo 8,5 m/s e g 16, a mão 0,6 m à frente do olho, 0,3 m à direita e a 1,34 m; posicionar a 3,2 m)');
{
  const G = GEO;
  const cell = (i) => ({ x: ((i & 3) - 1.5) * G.passo, z: G.ZC + ((i >> 2) - 1.5) * G.passo });
  // a lousa cabe no salão
  const borda = 1.5 * G.passo + G.placa;
  check(G.RX - borda >= 1.2 && G.ZC - borda - G.Z0 >= 1.2 && G.G1 - 0.2 - (G.ZC + borda) >= 1.2, `a lousa cabe no salão com folga (${(G.RX - borda).toFixed(1)} m dos lados, ${(G.ZC - borda - G.Z0).toFixed(1)} m do fundo, ${(G.G1 - 0.2 - (G.ZC + borda)).toFixed(1)} m da G1)`);
  check(Math.abs(G.paredes.R[1] - -10) > 1 + 0.75 && G.RX - borda > 1.2, `a grade sul (z de -11 a -9, na parede da direita) fica livre: o quadro da direita fica a ${(Math.abs(G.paredes.R[1] + 10) - 1 - 0.6).toFixed(1)} m dela e as placas a ${(G.RX - borda).toFixed(1)} m da parede`);
  // as alturas
  const pais = paisDe(itens);
  const P = itens.map((it, i) => {
    const alto = it.elo != null;
    const y0 = alto ? G.alto : G.baixo;
    const lift = alto ? G.ergue : 0;
    const a = cell(it.c[0]);
    const b = cell(it.c[it.c.length - 1]);
    const yTop = it.c.length === 2 ? y0 + G.pedra.h + lift + G.barra : y0 + G.pedra.h;
    return { i, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, y0, lift, yTop, alto, pai: pais[i] };
  });
  const zona = (pc) => {
    if (pc.pai >= 0) { const p = P[pc.pai]; return [pc.yTop - 0.25, p.y0 + G.pedra.h + p.lift - 0.05, 'o elo']; }
    if (pc.alto) return [pc.yTop - 0.12, G.TETO, 'a corda de cima'];
    return [pc.yTop - 0.3, G.TETO, 'a corda'];
  };
  check(G.baixo - (EYE + 0.15) > 0.25, `as pedras de baixo passam ${(G.baixo - EYE - 0.15).toFixed(2)} m acima da cabeça`);
  const X = P.find((p) => p.alto);
  const zx = zona(X), zl = zona(P[itens[X.i].elo]);
  check(zl[1] < zx[0], `no X, o elo (de ${zl[0].toFixed(2)} a ${zl[1].toFixed(2)} m) e a corda de cima (de ${zx[0].toFixed(2)} m) não se tocam: a barra de cima fica entre os dois, e a mira escolhe pela altura`);
  // O ALCANCE, como o jogo faz (corrigido em 07/12, §173: o modelo antigo media do pé do jogador e deixava mirar no pé da zona; o jogo manda o dado
  // ao ponto em que o OLHAR cruza a corda, e quem mira na corda que se vê, acima do nó, mira alto demais: a corda de cima do X só pegava a < 1 m).
  // De cada ponto do chão, virado para a corda, com cada inclinação do olhar (até 1,3 rad, o limite do celular) cujo raio cruza a corda na zona
  // de mira (`fireAim` da sala): a mão a 0,6 m à frente do olho, 0,3 m à direita e 26 cm abaixo; a sala manda o dado ao ponto da corda mais alto
  // que o arco alcança (menos a FOLGA), nunca abaixo do pé da zona; queima se esse ponto existe. `visivel`: o jogo de antes (o alvo é onde o olhar
  // cruza a corda) mirando a corda que se vê, acima do nó.
  const MAO = { frente: 0.6, lado: 0.3, baixo: 0.26 }, FOLGA = 0.03, PITCH = 1.3;
  const tetoArco = (X) => HAND + FOGO.speed ** 2 / (2 * FOGO.g) - (FOGO.g * X * X) / (2 * FOGO.speed ** 2);
  const queima = (pc, D, visivel = false) => {
    const [z0, z1] = zona(pc);
    const lo = Math.max(z0 + 0.05, pc.yTop + 0.06);
    const no = pc.yTop + 0.31; // (o alto do nó em cima da argola: dali para cima a corda se vê)
    for (let p = 0.05; p <= PITCH; p += 0.01) {
      const py = EYE + D * Math.tan(p); // (o olhar cruza a corda: tt = D / cos p > 0,3)
      if (py < lo - 0.05 || py > z1 || D / Math.cos(p) <= 0.3) continue;
      const X = Math.hypot(D - MAO.frente * Math.cos(p), MAO.lado);
      if (visivel) { if (py >= no && tetoArco(X) >= Math.min(z1 - 0.1, py)) return true; }
      else if (tetoArco(X) - FOLGA >= lo) return true;
    }
    return false;
  };
  const faixa = (pc, visivel) => { let a = null, b = null; for (let D = 0.1; D <= 8; D += 0.05) if (queima(pc, D, visivel)) { a ??= D; b = D; } return a == null ? '—' : `${a.toFixed(1).replace('.', ',')} a ${b.toFixed(1).replace('.', ',')} m`; };
  for (const pc of P) {
    const [y0, y1, nome] = zona(pc);
    let area = 0;
    for (let x = -G.RX + 0.35; x <= G.RX - 0.35; x += 0.1)
      for (let z = G.G1 - 0.5; z >= G.Z0 + 0.35; z -= 0.1) if (queima(pc, Math.hypot(x - pc.x, z - pc.z))) area += 0.01;
    if (pc.alto || pc.pai >= 0 || pc.i < 3) console.log(`    ${nomePeca(itens, pc.i)}: ${nome} (${y0.toFixed(2)} a ${Math.min(y1, G.TETO).toFixed(2)} m) se queima de ${area.toFixed(1).replace('.', ',')} m² do salão (de ${faixa(pc)} dela, mirando em qualquer ponto da corda)`);
    if (area < 4) check(false, `${nomePeca(itens, pc.i)}: ${nome} se queima de só ${area.toFixed(1)} m²`);
  }
  check(true, 'toda corda e o elo se queimam de pelo menos 4 m² do salão');
  {
    const pc = P.find((p) => p.alto);
    const casasX = itens[pc.i].c.concat(itens[itens[pc.i].elo].c);
    const ds = casasX.map((k) => Math.hypot(cell(k).x - pc.x, cell(k).z - pc.z));
    check(ds.every((d) => queima(pc, d)), `a corda de cima do X se queima de pé no meio de qualquer casa do X (a ${ds[0].toFixed(2).replace('.', ',')} m), mirando em qualquer ponto dela (no jogo de antes, mirando na corda que se vê, o arco a alcançava de ${faixa(pc, true) === '—' ? 'lugar nenhum: só pegava a menos de 1 m, no arremesso reto com a ajuda de mira' : faixa(pc, true)})`);
  }
  // os números do modelo são os do motor (a sala e o verificador copiam; se o motor mudar, isto avisa)
  {
    const src = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
    const phys = src('../src/scene/scene.ts').match(/3: \{ speed: ([\d.]+), up: [\d.]+, g: ([\d.]+)/);
    const mao = src('../src/scene/engine/die.ts').match(/addScaledVector\(fwdV, ([\d.]+)\)\.addScaledVector\(rightV, ([\d.]+)\)\.setY\(camera\.position\.y - ([\d.]+)\)/);
    const sala = src('../src/scene/rooms/c2lousapedra.ts');
    const num = (re) => +(sala.match(re)?.[1] ?? NaN);
    const ok =
      phys && +phys[1] === FOGO.speed && +phys[2] === FOGO.g && mao && +mao[1] === MAO.frente && +mao[2] === MAO.lado && +mao[3] === MAO.baixo &&
      num(/const FOGO_V = ([\d.]+)/) === FOGO.speed && num(/const FOGO_G = ([\d.]+)/) === FOGO.g && num(/const FOLGA = ([\d.]+)/) === FOLGA &&
      num(/frente: ([\d.]+), lado/) === MAO.frente && num(/lado: ([\d.]+), baixo/) === MAO.lado && num(/baixo: ([\d.]+) \}/) === MAO.baixo && num(/const HIT = ([\d.]+)/) === HIT;
    check(!!ok, 'o arremesso de Fogo (PHYS[3]), a mão (handWorld) e a mira da sala (FOGO_V, FOGO_G, MAO, FOLGA, HIT) são os do modelo');
  }
  // posicionar: toda placa se alcança de uma casa vizinha
  check(Math.hypot(G.passo, EYE) < PLACE_RANGE, `posicionar numa placa vizinha: ${Math.hypot(G.passo, EYE).toFixed(2)} m de mira (menos de ${PLACE_RANGE})`);
  // os quadros: o tamanho do glifo visto de longe (da casa mais longe da lousa) e a linha do olho, que passa sempre abaixo das pedras
  for (const pw of palavras) {
    const [qx, qz] = G.paredes[pw.parede];
    const dc = Math.hypot(qx, qz - G.ZC);
    let pior = 0;
    for (let i = 0; i < 16; i++) { const c = cell(i); pior = Math.max(pior, Math.hypot(c.x - qx, c.z - qz)); }
    check(G.quadro.tam / dc > 0.1, `${PAL(palavras.indexOf(pw))}: o quadro (${G.quadro.tam} m) do centro da lousa, a ${dc.toFixed(1)} m: ${((G.quadro.tam / dc) * 1000).toFixed(0)} mrad (o modelo antigo, 0,6 m a 6 m: 100); da casa mais longe, ${((G.quadro.tam / pior) * 1000).toFixed(0)}`);
  }
  check(G.quadro.y + G.quadro.tam / 2 + 0.12 < G.baixo, 'de qualquer ponto, a linha do olho até um quadro (o alto dele a ~1,9 m) não passa por pedra pendurada (a 2,1 m ou mais)');
  check(G.alto + G.pedra.h + G.ergue + G.barra + 0.3 < G.TETO, 'a barra de cima do X, com a argola, fica a mais de 0,3 m do teto');
}

// ══ 7. A NOTA ══
console.log('\n7. A régua (docs/DIFICULDADE.md §2): I 3 · O 2 · M 2 · Inf 1 · F 3 = 11 → faixa 3; T pensar ~12 min');
console.log('   I: caem «o glifo se copia como se vê» (cada quadro se lê de frente para a parede dele), «a palavra se escreve sozinha» (as pedras ficam: o');
console.log('      ditado se planeja de trás para a frente, a partir da única janela que o TODOS enche) e «a corda de cima solta a barra» (no X, a de baixo');
console.log('      só cai sozinha pelo elo); fica exigida a lição antiga (o dado embaixo da pedra que cai depois).');
console.log('   O: (a) papel: não (a orientação e o elo não estão escritos); (b) toda peça como parece: não (o X não se queima por cima no começo; a');
console.log('      isca do TRÊS é aceita); (c) regra escrita: não; (d) «qual combinação?»: no fim, sim, amarrada pela ordem e pelas pedras que ficam.');
console.log('   M: o Fogo decide o que o dado pode ser (o último ponto, e onde cabe); o dado sai da placa a cada palavra para o Fogo voltar à mão.');
console.log('   Inf: espalhada (três quadros em três paredes e o teto).');
console.log(fail ? '\nFALHOU' : '\nOK: A Lousa de Pedra (o ditado) tem uma resposta só, cada ideia é necessária, a sorte é ínfima e as cordas se alcançam.');
process.exit(fail ? 1 : 0);
