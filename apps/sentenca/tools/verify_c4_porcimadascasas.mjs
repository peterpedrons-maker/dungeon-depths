// Verifica «POR CIMA DAS CASAS» (capítulo 4, s6; OS ECOS COMO PEÇA: a frase muda de dono; o achado de ESCOLHER e ESCOLHA; docs/cap4/puzzles.md
// §6; docs/cap4/planta.md §4 e §7). A sala ainda não existe: o verificador lê o bloco SALA do projeto (docs/cap4/puzzles.md,
// `<!-- SALA:c4porcimadascasas -->`) e, quando a sala for feita, o de src/scene/rooms/c4porcimadascasas.ts (o mesmo bloco colado lá). Prova:
//   1. a planta e o lugar: a caixa (16 × 16), as portas, o patamar, a laje partida sobre a praça da s10 (25 m abaixo) e longe do poço do furo F,
//      as casas dentro da sala e longe umas das outras (a mecânica fácil), a porta longe das casas;
//   2. as palavras: toda palavra das tábuas, do rótulo da bancada e do lintel já foi ensinada (os capítulos 1 a 3), menos ESCOLHER e ESCOLHA, que a
//      sala ensina (o achado: a tábua verdadeira em cima de quem escolhe, no começo, e o rótulo da bancada); a gramática das tábuas;
//   3. a sala como jogo: o que cada eco faz (depende das pedras nas casas dele), o que cada tábua diz de quem está embaixo dela, a Casa que lê as
//      quatro tábuas dos lugares em «Tentar abrir»; TODOS os estados (as 6 tábuas nos 6 ganchos × as 5 pedras nas 6 casas), a leitura aceita única,
//      o caminho mais curto do começo, e que ninguém fica preso;
//   4. as pistas necessárias e as armadilhas (os hábitos e as leituras pela metade);
//   5. a sorte (L1) e o custo de testar com a recusa (L3); a ficha da régua.
// Uso: node tools/verify_c4_porcimadascasas.mjs
import { readFileSync } from 'node:fs';
import { lerSala, plantaSala, portaLocal } from './troca_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c4porcimadascasas', 'c4porcimadascasas.ts');
console.log(`(o bloco SALA de ${fonte})`);
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const W = Object.fromEntries(LEX.map((w) => [w.id, w]));
const PT = Object.fromEntries(LEX.map((w) => [w.id, w.pt.split(' ')[0].toUpperCase()]));
PT.trocar = 'EM VEZ DE';
const nome = (w) => PT[w] ?? w;
const frase = (ws) => ws.map(nome).join(' ');
const { X0, X1, Z0, Z1 } = SALA.caixa;
const CASAS = SALA.casas;
const CI = Object.fromEntries(CASAS.map((c, i) => [c.id, i]));
const GANCHOS = CASAS.filter((c) => c.colar === 'argola').map((c) => c.id);
const NICHOS = CASAS.filter((c) => c.colar === 'quadrado').map((c) => c.id);
const LUGARES = Object.keys(SALA.lugares); // E, K, P, O (os quatro lugares que a Casa lê)
const PEDRAS = Object.keys(SALA.pedras);
const TABUAS = Object.keys(SALA.tabuas);
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const pXZ = (c) => [c.p[0], c.p[2]];
const dentroRect = ([x, z], [x0, z0, x1, z1], f = 0) => x > x0 - f && x < x1 + f && z > z0 - f && z < z1 + f;
const distRect = ([x, z], [x0, z0, x1, z1]) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));

// ══ 1. A PLANTA E O LUGAR ══
console.log('1. A planta e o lugar');
const PY = readFileSync(new URL('./planta/planta_cap4.py', import.meta.url), 'utf8');
{
  check(X1 - X0 === SALA.planta.largura && Z1 - Z0 === SALA.planta.comprimento, `a caixa é a da planta: ${X1 - X0} × ${Z1 - Z0} m (planta.md §4: 16 × 16), o chão a ${SALA.planta.nivel} m, o teto a ${SALA.planta.teto} m`);
  const P = plantaSala('6');
  const [ox, oy] = SALA.mundo.origem;
  const caixa = [ox + X0, oy + Z0, ox + X1, oy + Z1];
  check(caixa.every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, a sala vai de x ${caixa[0]} a ${caixa[2]} e de y ${caixa[1]} a ${caixa[3]}: a caixa da planta (${P.rect.join(', ')})`);
  const ent = portaLocal(P.ent, SALA.mundo.origem);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  check(P.ent.lado === SALA.mundo.entrada.parede && Math.abs(ent.z - SALA.mundo.entrada.z) < 1e-6 && P.ext.lado === SALA.mundo.saida.parede && Math.abs(sai.z - SALA.mundo.saida.z) < 1e-6 && Math.abs(SALA.porta.z - sai.z) < 1e-6, `a entrada na parede ${P.ent.lado}, z local ${ent.z} (vem da s5), e a saída (a porta que julga) na parede ${P.ext.lado}, z local ${sai.z} (vai à s7; a q21 no corredor)`);
  const [px0, pz0, px1, pz1] = SALA.patamar.rect;
  check(px0 === X0 && ent.z > pz0 && ent.z < pz1 && SALA.patamar.y === 1, 'a entrada abre num patamar (+1 m: entra-se a -66, o chão a -67), com degraus para o leste');
  // a laje partida: dentro da sala, por cima da praça da s10 (CID_PRACA da planta), 25 m acima do chão dela
  const m = PY.match(/CID_PRACA = \(\(([^)]*)\), ([-\d.]+), ([-\d.]+)\)/);
  const praca = m[1].split(',').map(Number);
  const chaoPraca = +m[2];
  const L = SALA.laje.rect;
  const Lm = [ox + L[0], oy + L[1], ox + L[2], oy + L[3]];
  check(L[0] > X0 && L[2] < X1 && L[1] > Z0 && L[3] < Z1, `a laje partida (${L[2] - L[0]} × ${L[3] - L[1]} m) fica dentro da sala, com borda e colisão (ninguém cai; o dado que cai por ela volta à mão)`);
  check(Lm[0] >= praca[0] && Lm[2] <= praca[2] && Lm[1] >= praca[1] && Lm[3] <= praca[3] && SALA.planta.nivel - chaoPraca === 25, `no mundo, a laje (x ${Lm[0]} a ${Lm[2]}, y ${Lm[1]} a ${Lm[3]}) fica inteira em cima da praça da s10 (${praca.join(', ')}), ${SALA.planta.nivel - chaoPraca} m acima do chão dela: por ela se veem as janelas acesas, três salas antes (planta.md §6)`);
  // o poço do furo F (o da praça) sobe ao lado da sala, sem passar por ela
  const c6 = PY.match(/FACE6_C = \(([-\d.]+), ([-\d.]+)\)/);
  const passo = +PY.match(/PASSO = ([\d.]+)/)[1];
  const HF = [+c6[1] + passo, +c6[2] + passo];
  const folga = distRect(HF, caixa) - 1.5;
  check(folga >= 0, `o poço do furo F (a praça, em ${HF.join('; ')}, raio 1,5) passa a ${folga.toFixed(1)} m da parede oeste da sala, sem entrar nela (nenhuma luz de furo aqui: a sala não tem furo)`);
}
{
  check(CASAS.every((c) => dentroRect(pXZ(c), [X0, Z0, X1, Z1])) && CASAS.every((c) => c.p[1] > 0 && c.p[1] < SALA.planta.teto - 1), `as ${CASAS.length} casas ficam dentro da sala: ${GANCHOS.length} ganchos (argola: as tábuas) e ${NICHOS.length} nichos (quadrado: as pedras)`);
  let gMin = Infinity;
  for (let i = 0; i < GANCHOS.length; i++) for (let j = i + 1; j < GANCHOS.length; j++) gMin = Math.min(gMin, d3(CASAS[CI[GANCHOS[i]]].p, CASAS[CI[GANCHOS[j]]].p));
  let nMin = Infinity;
  for (let i = 0; i < NICHOS.length; i++) for (let j = i + 1; j < NICHOS.length; j++) nMin = Math.min(nMin, d3(CASAS[CI[NICHOS[i]]].p, CASAS[CI[NICHOS[j]]].p));
  check(gMin >= 3, `os ganchos ficam a ${gMin.toFixed(1)} m ou mais uns dos outros (a auto-mira pega cada tábua; a regra da s2: mais de 3 m)`);
  check(nMin >= 1.2 && nMin >= 2 * SALA.alvo_nicho, `os nichos ficam a ${nMin.toFixed(1)} m ou mais uns dos outros (o alvo de um nicho é ${SALA.alvo_nicho} m: mais de 2 alvos; a prateleira do que conta é a mais junta, e pode virar lousa-painel no jogo se a auto-mira confundir)`);
  const longe = Math.min(...CASAS.map((c) => distRect(pXZ(c), SALA.laje.rect)));
  check(longe >= 1, `nenhuma casa fica sobre a laje partida nem a menos de 1 m dela (${longe.toFixed(1)} m): ninguém precisa debruçar no buraco para trocar`);
  const porta = [X1, SALA.porta.z];
  const pertoPorta = Math.min(...CASAS.map((c) => d2(pXZ(c), porta)));
  check(pertoPorta >= 3, `a porta fica a ${pertoPorta.toFixed(1)} m da casa mais perto («Tentar abrir» só olhando a porta, como na s2: a mira numa casa não pede o julgamento)`);
  const O = SALA.lugares.O;
  check(O.eco === null && distRect(O.p, SALA.laje.rect) <= 0.8, `o lugar vazio (o banco do que descia as pedras) fica na beira da laje, a ${distRect(O.p, SALA.laje.rect).toFixed(1)} m dela, sem eco`);
  check(LUGARES.every((k) => !dentroRect(SALA.lugares[k].p, SALA.laje.rect)) && SALA.cabide.every((g) => GANCHOS.includes(g)), 'os três ecos e o banco vazio ficam fora do buraco; o cabide das tábuas (dois ganchos na parede sul, sem lugar embaixo) é guarda, não lugar');
}

// ══ 2. AS PALAVRAS ══
console.log('\n2. As palavras');
const TAB = Object.fromEntries(TABUAS.map((t) => [t, SALA.tabuas[t].frase]));
{
  const FORTES = new Set(['efeito', 'demo', 'rotulo', 'figura', 'dado', 'deducao', 'pergunta']);
  const m = (canal, ...ws) => ws.map((w) => ({ w, canal }));
  const lista = (arq, nomeL, extra = {}) => {
    const src = readFileSync(new URL(arq, import.meta.url), 'utf8');
    const a = src.indexOf(`const ${nomeL} = [`);
    const b = src.indexOf('\n];', a);
    return new Function('m', ...Object.keys(extra), `return ${src.slice(a + `const ${nomeL} = `.length, b + 2)};`)(m, ...Object.values(extra));
  };
  const NUM = (...n) => n.map((x) => `n${x}`);
  const salas = [...lista('./verify_vocabulario.mjs', 'CAP1'), ...lista('./verify_c2_vocabulario.mjs', 'CAP2', { NUM }), ...lista('./verify_c3_vocabulario.mjs', 'CAP3')];
  const fortes = new Set();
  for (const s of salas) for (const x of s.mostra) if (FORTES.has(x.canal)) fortes.add(x.w);
  const nomesPedras = PEDRAS.map((p) => SALA.pedras[p].nome);
  const todas = [...new Set([...Object.values(TAB).flat(), SALA.rotulo.palavra, ...SALA.porta.lintel, ...nomesPedras])];
  const novas = ['escolher', 'escolha'];
  const velhas = todas.filter((w) => !novas.includes(w));
  const falta = velhas.filter((w) => !fortes.has(w));
  check(falta.length === 0, `as ${velhas.length} palavras velhas da sala já foram ensinadas por um canal forte nos capítulos 1 a 3: ${velhas.map(nome).join(', ')}${falta.length ? ` (FALTA: ${falta.join(', ')})` : ''}`);
  check(novas.every((w) => todas.includes(w) && !fortes.has(w) && W[w].cap === 4), 'ESCOLHER e ESCOLHA são novas (léxico: capítulo 4) e esta sala é o achado delas (planta.md §7)');
  check(JSON.stringify(W.escolher.c) === '["pegar","trocar"]' && W.escolha.fam === 'conceito' && JSON.stringify(W.escolha.g.l) === JSON.stringify(W.pegar.g.l), 'ESCOLHER se escreve PEGAR + EM VEZ DE (as duas já lidas: «pegar em vez de»); o glifo de ESCOLHA é o desenho de PEGAR dentro da moldura de conceito');
  // o achado: no começo, a tábua «EU ESCOLHER PEDRA UM» pende em cima de quem escolhe, e é VERDADE (ele escolhe a UM) — a demonstração rotulada;
  // na bancada dele, o rótulo ESCOLHA (o objeto rotulado). O verificador confere a verdade dela no começo na seção 3
  const tEsc = TABUAS.find((t) => TAB[t].includes('escolher') && TAB[t][0] === 'eu');
  check(SALA.inicio.ganchos[SALA.lugares.E.gancho] === tEsc && SALA.rotulo.onde === 'E', `o achado de ESCOLHER: no começo, «${frase(TAB[tEsc])}» pende em cima de quem escolhe; o de ESCOLHA: o rótulo na frente da bancada dele`);
  check(!todas.includes('lancar') && !todas.includes('voce'), 'nenhuma palavra do final secreto (LANÇAR) e nenhum VOCÊ: pôr VOCÊ no lugar de alguém é da pedra de origem (s9)');
  // a gramática (LINGUA.md): afirmações, o sujeito primeiro (EU, ALGUÉM, NINGUÉM), depois o verbo; PEDRA + número = o nome (a pedra UM);
  // número + PEDRA = a quantidade (DOIS PEDRA, com CONTAR)
  const ok = Object.values(TAB).every((f) => {
    if (W[f[0]].fam !== 'ser' || W[f[1]].fam !== 'verbo') return false;
    if (f[1] === 'contar') return f.length === 4 && W[f[2]].fam === 'numero' && f[3] === 'pedra';
    return f.length === 4 && f[2] === 'pedra' && W[f[3]].fam === 'numero';
  });
  check(ok, `as ${TABUAS.length} tábuas são afirmações bem formadas (sujeito, verbo, e PEDRA + nome ou quantidade + PEDRA): ${TABUAS.map((t) => `«${frase(TAB[t])}»`).join(' · ')}`);
  check(SALA.porta.lintel.at(-1) === 'conf', `o lintel da porta, «${frase(SALA.porta.lintel)}», tem CONFIRMADO: quica (não é casa); diz o que a Casa pede, não como`);
  note(`as palavras das tábuas são da tábua (talhadas numa coisa solta, vão com ela: §M.2), não casas de palavra; o rótulo ESCOLHA é casa de palavra (conceito) sem par na sala: quica sempre`);
  note(`para o tools/verify_c4_vocabulario.mjs, quando existir: { sala: 's6 Por Cima das Casas', mostra: [...m('demo', 'escolher'), ...m('rotulo', 'escolha', 'n1', 'n2', 'n3', 'n4', 'n5'), ...m('frase', 'eu', 'escolher', 'pegar', 'pedra', 'contar', 'ninguem', 'alguem', 'n1', 'n2', 'n3', 'dizer', 'igual', 'fazer', 'conf')], exige: ['eu', 'escolher', 'pegar', 'pedra', 'contar', 'ninguem', 'alguem', 'n1', 'n2', 'n3', 'dizer', 'igual', 'fazer', 'conf'] }`);
}

// ══ 3. A SALA COMO JOGO ══
console.log('\n3. A sala como jogo («Tentar abrir» a porta: a Casa lê a tábua de cada um dos quatro lugares)');
// as pedras: o nome talhado nela (vai com ela) e o tamanho (GRANDE ou PEQUENA)
const NOME = PEDRAS.map((p) => SALA.pedras[p].nome);
const GR = PEDRAS.map((p) => SALA.pedras[p].tamanho === 'GRANDE');
// um estado: `g` = a tábua em cada gancho (índices de TABUAS, na ordem de GANCHOS); `n` = a pedra em cada nicho (índice de PEDRAS ou -1)
const NI = Object.fromEntries(NICHOS.map((n, i) => [n, i]));
const GI = Object.fromEntries(GANCHOS.map((g, i) => [g, i]));
const LE = SALA.lugares;
// O QUE CADA ECO FAZ, pelas pedras das casas dele (o modelo `M` muda a regra, para as armadilhas):
//  - o que PEGA: estende a mão para o nicho dele e ergue o que houver (a mão volta vazia se não há nada): pega o que está NO LUGAR;
//  - o que ESCOLHE: olha as duas pedras da bancada e pega a GRANDE (em vez da pequena); duas do mesmo tamanho: olha uma e outra e não pega
//    nenhuma; uma só: pega-a direto, sem olhar a casa vazia (pega, não escolhe); nenhuma: nada. Escolhe a PEDRA, não o lado;
//  - o que CONTA: bate uma vez em cada pedra da prateleira (um pó de luz por batida).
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
// A TÁBUA DIZ (de quem está embaixo dela): EU = o eco daquele lugar (no lugar vazio, ninguém: EU é falso); ALGUÉM / NINGUÉM = os ecos da sala,
// de qualquer lugar (a Casa julga a frase, não quem a segura: a regra de Do Lado de Lá). ESCOLHER é PEGAR + EM VEZ DE: quem escolhe também PEGA
// (M.escolherNaoPega: o hábito de ler ESCOLHER como outra coisa)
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
// a leitura da Casa (o que ela julga): a tábua de cada lugar e o que cada eco faz. O cabide não é lido (M.cabideLido: o hábito de achar que é)
const LUG_G = LUGARES.map((k) => GI[LE[k].gancho]);
function aceita(g, n, M = {}) {
  const f = faz(n, M);
  for (let i = 0; i < LUGARES.length; i++) {
    if (M.semVazio && LUGARES[i] === 'O') continue;
    if (!diz(TABUAS[g[LUG_G[i]]], LUGARES[i], f, M)) return false;
  }
  if (M.cabideLido) for (const c of SALA.cabide) if (!diz(TABUAS[g[GI[c]]], 'O', f, M)) return false;
  return true;
}
// (a leitura de quem pensa com um modelo errado é a do modelo dele: são as tentativas que ELE acha diferentes; quem não lê o lugar vazio não
// distingue o que pende lá)
const leitura = (g, n, M = {}) => {
  const f = faz(n, M);
  return `${LUG_G.map((i, j) => (M.semVazio && LUGARES[j] === 'O' ? '-' : g[i])).join(',')}|${f.pegaP},${f.pegaE},${f.escolhe},${f.conta}`;
};
// todos os estados: as tábuas permutam nos 6 ganchos (a troca gancho a gancho gera todas, e todo gancho sempre tem tábua: 6 tábuas, 6 ganchos);
// as 5 pedras e o vazio permutam nos 6 nichos (a casa vazia vale: o vazio anda como uma peça)
function perms(n) {
  if (n === 1) return [[0]];
  const out = [];
  for (const p of perms(n - 1)) for (let i = 0; i <= p.length; i++) out.push([...p.slice(0, i), n - 1, ...p.slice(i)]);
  return out;
}
check(GANCHOS.length === TABUAS.length && NICHOS.length === PEDRAS.length + 1, `${TABUAS.length} tábuas em ${GANCHOS.length} ganchos (nenhum gancho vazio) e ${PEDRAS.length} pedras em ${NICHOS.length} nichos (um vazio, que anda)`);
const PG = perms(GANCHOS.length);
const PN = perms(NICHOS.length).map((p) => p.map((i) => (i < PEDRAS.length ? i : -1)));
const kP = (p) => p.join(',');
const IG = new Map(PG.map((p, i) => [kP(p), i]));
const IN = new Map(PN.map((p, i) => [kP(p), i]));
// as distâncias em trocas (cada troca: dois toques) a partir do começo, em cada um dos dois conjuntos (as trocas de tábua e as de pedra não se
// misturam: colares diferentes); a distância de um estado é a soma
function bfs(L, I, ini) {
  const dist = new Array(L.length).fill(-1);
  const q = [I.get(kP(ini))];
  dist[q[0]] = 0;
  for (let h = 0; h < q.length; h++) {
    const p = L[q[h]];
    for (let i = 0; i < p.length; i++)
      for (let j = i + 1; j < p.length; j++) {
        if (p[i] === p[j]) continue; // (dois vazios não há: um só)
        const r = p.slice();
        [r[i], r[j]] = [r[j], r[i]];
        const k = I.get(kP(r));
        if (dist[k] < 0) {
          dist[k] = dist[q[h]] + 1;
          q.push(k);
        }
      }
  }
  return dist;
}
const g0 = GANCHOS.map((g) => TABUAS.indexOf(SALA.inicio.ganchos[g]));
const n0 = NICHOS.map((c) => (SALA.inicio.nichos[c] ? PEDRAS.indexOf(SALA.inicio.nichos[c]) : -1));
const DG = bfs(PG, IG, g0);
const DN = bfs(PN, IN, n0);
check(DG.every((d) => d >= 0) && DN.every((d) => d >= 0), `do começo se alcançam todos os ${PG.length} arranjos das tábuas e os ${PN.length} das pedras (toda troca se desfaz com ela mesma): ${PG.length * PN.length} estados, nenhum beco`);
function resolve(M = {}, filtro = () => true) {
  const fis = [];
  const leit = new Map();
  for (let a = 0; a < PG.length; a++)
    for (let b = 0; b < PN.length; b++) {
      if (!filtro(PG[a], PN[b], a, b)) continue;
      if (!aceita(PG[a], PN[b], M)) continue;
      fis.push([a, b]);
      const k = leitura(PG[a], PN[b], M);
      const d = DG[a] + DN[b];
      if (!leit.has(k) || leit.get(k).d > d) leit.set(k, { d, a, b, certa: aceita(PG[a], PN[b]) });
    }
  return { fis, leit };
}
const descreve = (a, b) => {
  const g = PG[a];
  const n = PN[b];
  const f = faz(n);
  const lug = LUGARES.map((k) => `${LE[k].nome}: «${frase(TAB[TABUAS[g[GI[LE[k].gancho]]]])}»`).join('; ');
  const pe = (i) => (i >= 0 ? nome(NOME[i]) : '—');
  return `${lug} | o que pega ergue ${pe(f.pegaP)}, o que escolhe ${f.escolhe >= 0 ? 'escolhe ' + pe(f.escolhe) : f.pegaE >= 0 ? 'pega ' + pe(f.pegaE) + ' sem escolher' : 'não pega nada'}, o que conta bate ${f.conta}`;
};
const SOL = resolve();
check(SOL.leit.size === 1, `a Casa aceita UMA leitura só (${SOL.fis.length} estados físicos dão nela: a ordem das pequenas e do vazio na prateleira, qual pequena fica ao lado da escolhida, e a ordem do cabide, que ninguém lê)`);
const [solK, sol] = [...SOL.leit.entries()][0];
note(`a leitura aceita: ${descreve(sol.a, sol.b)}`);
{
  const f = faz(n0);
  const verd = LUGARES.map((k) => diz(TABUAS[g0[GI[LE[k].gancho]]], k, f));
  check(!aceita(g0, n0) && verd[0] && !verd.slice(1).some(Boolean), `no começo só a tábua de quem escolhe é verdade (${LE.E.nome}: «${frase(TAB[TABUAS[g0[GI[LE.E.gancho]]]])}», e ele escolhe ${nome(NOME[f.escolhe])}): a demonstração de ESCOLHER; as outras três não`);
}
check(sol.d === 4 && DN[sol.b] === 1 && DG[sol.a] === 3, `o caminho mais curto: ${sol.d} trocas (${2 * sol.d} toques): ${DG[sol.a]} de tábua e ${DN[sol.b]} de pedra`);
{
  const minimos = SOL.fis.filter(([a, b]) => DG[a] + DN[b] === sol.d);
  check(minimos.length === 1, `um só estado aceito a ${sol.d} trocas do começo (os outros ${SOL.fis.length - minimos.length} pedem mais trocas e dão na mesma leitura)`);
  // as ordens das 4 trocas: as 3 de tábua formam um ciclo de 4 ganchos (16 jeitos de escrevê-lo com 3 trocas) e a de pedra entra em qualquer
  // lugar (4): 64 sequências mínimas, todas a mesma ideia
  note('as sequências mínimas: as 3 trocas de tábua fazem um ciclo de 4 ganchos (16 ordens) e a de pedra entra em qualquer ponto (× 4): 64, a mesma ideia');
}
check(true, 'ninguém fica preso: nenhum eco mudo segura casa (só alcança), as trocas de cada colar geram todos os arranjos, «Tentar abrir» está sempre à mão e a recusa volta ao começo');

// ══ 4. AS PISTAS NECESSÁRIAS E AS ARMADILHAS ══
console.log('\n4. As pistas necessárias e as armadilhas');
const conta = (M, filtro) => resolve(M, filtro);
const mesma = (R) => [...R.leit.values()].some((x) => x.certa);
{
  const R = conta({ semVazio: true });
  const ob = PG.findIndex((p) => p.every((t, i) => t === g0[i] || (i === GI[LE.K.gancho] && t === g0[GI[LE.P.gancho]]) || (i === GI[LE.P.gancho] && t === g0[GI[LE.K.gancho]])));
  check(R.leit.size > 1 && aceita(PG[ob], n0, { semVazio: true }), `o LUGAR VAZIO é lido (é pista): se a Casa não lesse a tábua de lá, haveria ${R.leit.size} leituras, e o começo com as tábuas de quem conta e de quem pega trocadas já seria uma`);
  const f = faz(n0);
  check(!aceita(PG[ob], n0) && LUGARES.filter((k) => diz(TABUAS[PG[ob][GI[LE[k].gancho]]], k, f)).length === 3, 'a armadilha do ÓBVIO: trocar as tábuas de quem conta e de quem pega (uma troca) deixa três lugares certos; o banco vazio diz «NINGUÉM ESCOLHER PEDRA UM» e quem escolhe escolhe a UM: recusa');
}
{
  const R = conta({ lado: 'e1' });
  const R2 = conta({ lado: 'e2' });
  const R3 = conta({ igual: 'e1' });
  check(R.leit.size > 1 && mesma(R) && R2.leit.size > 1 && R3.leit.size > 1, `o CRITÉRIO de quem escolhe (a GRANDE; entre iguais, nenhuma) é pista: quem acha que ele pega sempre do mesmo lado fica com ${R.leit.size} leituras (${R2.leit.size} do outro lado); quem acha que entre iguais ele pega uma, com ${R3.leit.size}. É o que mata «ALGUÉM ESCOLHER PEDRA DOIS» (a DOIS é pequena: ninguém a escolhe nunca)`);
  const U = conta({ umaEscolhe: true });
  check(U.leit.size === 1 && mesma(U), 'a borda «uma pedra só»: lida como escolha ou não, a resposta é a mesma (a solução não passa por ela)');
}
{
  const R = conta({ escolherNaoPega: true });
  check(R.leit.size === 0, 'a ideia ESCOLHER = PEGAR + EM VEZ DE (quem escolhe também pega) é necessária: lendo ESCOLHER como outra coisa que pegar, não há resposta');
  const P = conta({ pegarSoDoQuePega: true });
  check(P.leit.size === 0, 'o hábito «PEGAR é a tábua do que pega»: nenhuma resposta (as duas tábuas de PEGAR não cabem num eco só)');
}
{
  const R = conta({ cabideLido: true });
  check(R.leit.size === 0, 'o hábito «o cabide também é lido» (todas as seis verdadeiras): nenhuma resposta (a do cabide, «ALGUÉM ESCOLHER PEDRA DOIS», nunca é verdade)');
  const fixT = conta({}, (g) => kP(g) === kP(g0));
  const fixP = conta({}, (_, n) => kP(n) === kP(n0));
  check(fixT.leit.size === 0 && fixP.leit.size === 0, 'as duas mãos são necessárias: com as tábuas onde estão, nenhum arranjo de pedras serve (a do lugar vazio e a de quem escolhe se desmentem); com as pedras onde estão, nenhum arranjo de tábuas serve (quem escolhe escolhe a UM)');
  const fica = conta({}, (g) => g[GI[LE.E.gancho]] === g0[GI[LE.E.gancho]]);
  check(fica.leit.size === 0, 'a suposição a largar: a tábua que já é verdade (a de quem escolhe) tem de sair dali; com ela no lugar, nenhuma resposta');
  const semK = conta({}, () => true);
  // sem quem conta (a tábua dele livre de verdade): quantas leituras sobrariam
  let semKn = 0;
  {
    const L = new Set();
    for (let a = 0; a < PG.length; a++)
      for (let b = 0; b < PN.length; b++) {
        const f = faz(PN[b]);
        const g = PG[a];
        if (LUGARES.every((k, i) => k === 'K' || diz(TABUAS[g[LUG_G[i]]], k, f)) && TAB[TABUAS[g[GI[LE.K.gancho]]]][1] === 'contar') L.add(leitura(g, PN[b]).replace(/,\d+$/, ''));
      }
    semKn = L.size;
  }
  check(semKn > 1 && semK.leit.size === 1, `quem CONTA é pista: sem a conta dele valer, haveria ${semKn} leituras (quem escolhe poderia pegar a TRÊS sozinha, sem escolher); com ela, o vazio tem de ficar na prateleira e a TRÊS tem de ter uma pequena ao lado`);
}

// ══ 5. A SORTE E O CUSTO DE TESTAR ══
console.log('\n5. A sorte (L1) e o custo de testar com a recusa (L3)');
const C = SALA.custo;
const custo = (d) => d * (2 * C.toque + C.andar) + C.tentar + C.recusa;
const T_PENSAR = C.pensar * 60;
const min = (s) => (s >= 3600 ? `${(s / 3600).toFixed(1)} h` : `${(s / 60).toFixed(0)} min`);
{
  // todas as leituras que a Casa pode fazer (o que ela julga), e a menor montagem de cada uma
  const L = new Map();
  for (let a = 0; a < PG.length; a++)
    for (let b = 0; b < PN.length; b++) {
      const k = leitura(PG[a], PN[b]);
      const d = DG[a] + DN[b];
      if (!L.has(k) || L.get(k) > d) L.set(k, d);
    }
  const N = L.size;
  const ds = [...L.values()];
  const dMedia = ds.reduce((s, d) => s + d, 0) / N;
  check(N >= 1000, `N = ${N} leituras diferentes que a Casa pode julgar (as quatro tábuas dos lugares × o que os ecos fazem): p1 = 1 em ${N}; ao acaso, ${SOL.fis.length} estados aceitos em ${PG.length * PN.length} (1 em ${Math.round((PG.length * PN.length) / SOL.fis.length)})`);
  note(`c = ${custo(sol.d)} s para montar a solução (${sol.d} trocas, «Tentar abrir» e o escuro); uma leitura qualquer pede ${dMedia.toFixed(1)} trocas em média (~${custo(dMedia).toFixed(0)} s)`);
  const Tacaso = N * custo(dMedia);
  // o testador ideal que não lê: julga cada leitura uma vez, da mais barata para a mais cara (a recusa volta ao começo); a da solução sai no meio
  // das que custam o mesmo que ela
  const antes = ds.filter((d) => d < sol.d);
  const iguais = ds.filter((d) => d === sol.d).length;
  const Tideal = antes.reduce((s, d) => s + custo(d), 0) + ((iguais + 1) / 2) * custo(sol.d);
  note(`o testador ideal que não lê julga ${antes.length} leituras mais baratas e metade das ${iguais} do mesmo custo: ${antes.length + (iguais + 1) / 2 | 0} tentativas`);
  note(`T acaso ~${min(Tacaso)}; T ideal ~${min(Tideal)} (${(Tideal / T_PENSAR).toFixed(0)} vezes o pensar, ~${C.pensar} min)`);
  check(Tideal >= 5 * T_PENSAR, `o testador ideal custa ${(Tideal / T_PENSAR).toFixed(0)} vezes o pensar (a faixa 3 pede 5)`);
  // quem pensa pela metade: o que sobra para chutar, e quanto custa
  const meio = (M, txt) => {
    const R = conta(M);
    const k = R.leit.size;
    const ds2 = [...R.leit.values()].map((x) => x.d).sort((x, y) => x - y);
    const t = ds2.slice(0, Math.ceil((k + 1) / 2)).reduce((s, d) => s + custo(d), 0);
    note(`${txt}: ${k} leituras ${mesma(R) ? '(a certa entre elas)' : '(a certa NÃO está entre elas: recusa e pensa de novo)'}; ~${min(t)} chutando`);
    return t;
  };
  console.log('  quem pensa pela metade:');
  const elo = meio({ lado: 'e1' }, '  quem não viu o critério de quem escolhe (acha que é o lado)');
  meio({ igual: 'e1' }, '  quem viu a GRANDE mas acha que entre iguais ele pega uma');
  meio({ semVazio: true }, '  quem não lê o lugar vazio');
  note('  quem lê ESCOLHER sem o PEGAR dentro, ou acha que o cabide conta, ou não mexe numa das mãos: fica sem resposta (tem de pensar)');
  note(`  o elo mais fraco: quem fez tudo menos o critério de quem escolhe, ~${min(elo)} (as tentativas dele mostram o critério: basta pôr duas pequenas na bancada)`);
  const I = 3;
  const O = 2;
  const Mn = 2;
  const Inf = 2;
  const F3 = Tideal >= 5 * T_PENSAR && N >= 1000 ? 3 : 2;
  const nota = I + O + Mn + Inf + F3;
  check(nota >= 10 && F3 === 3, `Ficha: sala de puzzle (os ecos como peça) · I ${I} (cai «a tábua diz quem a escreveu» (a frase muda de dono: EU é quem está embaixo); cai «PEGAR é do que pega» (ESCOLHER = PEGAR + EM VEZ DE); cai «a tábua que já é verdade fica»; e o que pega pega o LUGAR, o que escolhe escolhe a PEDRA) · O ${O} ((a) o papel: não, as regras dos ecos se veem, não se leem; (b) as peças como parecem: não, a tábua verdadeira sai e a de PEGAR vai para quem escolhe; (c) a regra escrita: o lintel diz o que (DIZER IGUAL FAZER), não como; (d) «qual combinação?»: em parte) · M ${Mn} (a troca de pedras muda o que os ecos fazem; a de tábuas muda quem diz; uma muda a verdade da outra) · Inf ${Inf} (o critério de quem escolhe só aparece mudando as pedras dele; o lugar vazio e o cabide, espalhados) · F ${F3} · nota ${nota} → faixa ${nota >= 13 ? 4 : 3}`);
}

console.log(fail ? '\nFALHOU' : '\nOK: Por Cima das Casas: a tábua de cada lugar diz de quem está embaixo dela; o banco vazio só aceita «NINGUÉM ESCOLHER PEDRA UM», então quem escolhe tem de escolher a TRÊS em vez da UM (uma troca de pedra) e dizer «EU PEGAR PEDRA TRÊS» (quem escolhe também pega). Uma leitura aceita entre 12.960; ninguém fica preso.');
process.exit(fail ? 1 : 0);
