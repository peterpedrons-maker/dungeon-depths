// Verifica «A Balança Acesa» (capítulo 2, sala 7, nível 5; docs/cap2/puzzles.md, ficha s7, 3ª rodada; no jogo com ?cap2=1,
// src/scene/rooms/c2balancaacesa.ts; DESIGN.md §132). Uso: node tools/verify_c2_balanca_acesa.mjs
// Este verificador LÊ a sala: o bloco JSON entre `const SALA =` e `// fim da SALA` em rooms/c2balancaacesa.ts (os braseiros, os pesos, as
// frases, as medidas). A lógica e a geometria saem da mesma fonte que o jogo usa.
// Fogo + Peso. Uma balança de pratos por cima (Roberval: os dois travessões embaixo, os pratos ficam sempre na horizontal e o que cai de cima
// entra neles livre), travada pelo ferrolho. Sobre cada prato, braseirinhos de ferro PENDURADOS por cordas que descem até a boca deles: aceso, o
// fogo come a corda (quando a cena do dado queimando termina) e o braseiro CAI no prato, ainda aceso, na areia da bacia. O tamanho é o peso
// (PEQUENO = 1, GRANDE = 2; o dado de Peso = 2, como em makeScale). O número no aro é o NOME.
//   sobre o prato da ESQUERDA: UM, DOIS, TRÊS (pequenos)
//   sobre o prato da DIREITA:  QUATRO, o GRANDE (sem número: o aro tem o glifo GRANDE) e CINCO (pequenos)
// A porta: «ACENDER TRÊS BRASEIRO» (três soquetes; a 3ª ignição esfria os outros braseiros) e, na cartela da balança, «IGUAL CONFIRMADO». O dado
// de Peso parado num prato manda a Casa pesar (só com os três caídos): o Peso é parte da conta (2, e o lado) e o julgamento.
// Na moldura, atrás da balança: a lei «UM BOATO IGUAL VERDADE CONFIRMADO» e os boatos
//   «ACENDER BRASEIRO UM BOATO» · «UM E GRANDE BOATO» · «TRÊS E QUATRO BOATO» · «TRÊS E GRANDE BOATO»
// («a E b» = os dois acesos, o relevo da s4; «ACENDER BRASEIRO UM» = o braseiro UM aceso: o número DEPOIS da coisa é nome, e a porta, na mesma
// sala, diz «ACENDER TRÊS BRASEIRO» com o número ANTES, a quantidade: um par mínimo.)
// O erro (a lei L2/L3, DESIGN.md §159): só «não». O ferrolho não corre, nada pende, a Casa não conta os boatos e a lei não pulsa; ela recusa e,
// no escuro, a sala inteira volta ao começo. (O que vinha antes, o lado e a conta, está aqui embaixo só como registro do que saiu.)
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/scene/rooms/c2balancaacesa.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('const SALA = ');
const a1 = src.indexOf('; // fim da SALA', a0);
if (a0 < 0 || a1 < 0) throw new Error('não achei o bloco SALA em rooms/c2balancaacesa.ts');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, a1));

let fail = false;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) fail = true;
};

// ══ A LÓGICA ══
const BR = SALA.braseiros;
const N = BR.length;
const NOME = { n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO', grande: 'GRANDE' };
const nome = (i) => NOME[BR[i].nome];
const PESO = BR.map((b) => SALA.tam[b.tam].peso);
const LADO = BR.map((b) => b.lado);
const G = BR.findIndex((b) => b.tam === 'G');
const K = SALA.porta.n; // «ACENDER TRÊS BRASEIRO»: a 3ª ignição esfria os outros (só conjuntos de três chegam ao julgamento)
const DADO = SALA.dado;
const BOATOS = SALA.boatos.map((b) => ({ e: b.e, w: b.w }));
const LEI = SALA.lei.k;
const SOL = { set: SALA.solucao.set, lado: SALA.solucao.lado };
const txt = (c) => c.w.filter((w) => w !== 'boato').map((w) => ({ acender: 'ACENDER', brasa: 'BRASEIRO', e: 'E', grande: 'GRANDE' })[w] ?? NOME[w] ?? w).join(' ');
check(new Set(BR.map((b) => b.nome)).size === N && G >= 0 && BR.filter((b) => b.tam === 'G').length === 1, `seis braseiros, um só GRANDE (o «GRANDE» das frases é ele): ${BR.map((b, i) => `${nome(i)}${b.tam === 'G' ? '' : ''} (${b.lado < 0 ? 'esq' : 'dir'}, ${b.tam === 'G' ? 'grande, 2' : 'pequeno, 1'})`).join(' · ')}`);
check(SALA.tam.P.peso === 1 && SALA.tam.G.peso === 2 && DADO === 2, 'as massas são as do motor (pesoFisica.ts, `massOf` e `mass`): PEQUENO 1, GRANDE 2, o dado de Peso 2');
// cada boato: os braseiros que ele diz acesos (um = «ACENDER BRASEIRO a»; dois = «a E b»), e as palavras batem com isso
for (const c of BOATOS) {
  const ok = c.e.length === 1 ? c.w.join(' ') === `acender brasa ${BR[c.e[0]].nome} boato` : c.w.join(' ') === `${BR[c.e[0]].nome} e ${BR[c.e[1]].nome} boato`;
  check(ok, `o boato «${txt(c)} BOATO» diz o que o verificador lê: ${c.e.map(nome).join(' e ')} aceso${c.e.length > 1 ? 's' : ''}`);
}

const SETS = (k) => {
  const r = [];
  for (let m = 0; m < 1 << N; m++) {
    let c = 0;
    for (let i = 0; i < N; i++) c += (m >> i) & 1;
    if (k == null || c === k) r.push(m);
  }
  return r;
};
const lit = (m, i) => !!((m >> i) & 1);
// a leitura do E (o certo: os dois acesos) e as leituras erradas que o relevo da s4 tem de derrubar
const E_LEITURAS = {
  'os dois acesos (o certo)': (x, y) => x && y,
  'mesmo estado (os dois acesos ou os dois apagados)': (x, y) => x === y,
  'um ou outro aceso (OU)': (x, y) => x || y,
  'só um dos dois aceso': (x, y) => x !== y,
};
const holdsWith = (E, umQtd = false) => (c, m) => {
  if (c.e.length === 1) return umQtd ? popcount(m) === 1 : lit(m, c.e[0]);
  return E(lit(m, c.e[0]), lit(m, c.e[1]));
};
const popcount = (m) => {
  let c = 0;
  for (let i = 0; i < N; i++) c += (m >> i) & 1;
  return c;
};
const holds = holdsWith(E_LEITURAS['os dois acesos (o certo)']);
const pesa = (m, lado, P = PESO, dado = DADO) => {
  let e = 0;
  let d = 0;
  for (let i = 0; i < N; i++) if (lit(m, i)) LADO[i] < 0 ? (e += P[i]) : (d += P[i]);
  lado === 'esq' ? (e += dado) : (d += dado);
  return e === d ? 'no meio' : e > d ? 'a esquerda desce' : 'a direita desce';
};
const TENT_K = (k) => SETS(k).flatMap((m) => ['esq', 'dir'].map((lado) => ({ m, lado })));
const TENT = TENT_K(K);
const show = (t) => `${BR.map((_, i) => i).filter((i) => lit(t.m, i)).map(nome).join(' + ') || 'nada'}, o dado na ${t.lado === 'esq' ? 'esquerda' : 'direita'}`;
const aceita = (t, { B = BOATOS, lei = LEI, balanca = true, P = PESO, dado = DADO, h = holds } = {}) =>
  (!balanca || pesa(t.m, t.lado, P, dado) === 'no meio') && (lei == null || B.filter((c) => h(c, t.m)).length === lei);
const solM = SOL.set.reduce((s, n) => s | (1 << BR.findIndex((b) => b.nome === n)), 0);
const ehSol = (t) => t.m === solM && t.lado === SOL.lado;
const lista = (r) => (r.length ? r.map(show).join(' | ') : 'nenhuma resposta');

console.log('A lógica (o que se lê e o que se pesa)');
const full = TENT.filter((t) => aceita(t));
check(full.length === 1 && ehSol(full[0]), `uma resposta só entre ${TENT.length} (conjuntos de três × o lado do dado): ${lista(full)}`);
// 1) o PESO é parte da dedução: só a balança, sem frase nenhuma, deixa seis; só as frases, sem a balança, deixam vários
const soBal = TENT.filter((t) => pesa(t.m, t.lado) === 'no meio');
check(soBal.length === 6, `só com a balança (o dado pesa 2, o GRANDE 2, os outros 1): ${soBal.length} jeitos de ficar no meio: ${lista(soBal)}`);
check(soBal.every((t) => lit(t.m, G) && t.lado === 'esq'), 'a balança sozinha já diz duas coisas: o GRANDE cai, e o dado vai no prato da ESQUERDA (um de cada lado, mais o GRANDE)');
const semBal = SETS(K).filter((m) => BOATOS.filter((c) => holds(c, m)).length === LEI);
check(semBal.length >= 5, `sem a balança (só as frases e a lei): ${semBal.length} conjuntos, e ainda o lado do dado; o peso é necessário`);
// 2) a interação: com o GRANDE caído (a balança obriga), «ACENDER BRASEIRO UM» e «UM E GRANDE» dizem a mesma coisa; a lei (um só) derruba as duas
check(soBal.every((t) => holds(BOATOS[0], t.m) === holds(BOATOS[1], t.m)), 'com a balança no meio, «ACENDER BRASEIRO UM» e «UM E GRANDE» são verdade juntas ou mentira juntas (como os dois boatos do Tribunal): a lei UM as derruba, o UM fica apagado');
check(soBal.every((t) => holds(BOATOS[3], t.m) === lit(t.m, BR.findIndex((b) => b.nome === 'n3'))), '...e «TRÊS E GRANDE» passa a dizer só «o TRÊS caiu»: sem o TRÊS (só o DOIS à esquerda) nenhum boato seria verdade; com o TRÊS, «TRÊS E QUATRO» tem de mentir: o CINCO');
// 3) cada frase e a lei são necessárias
const tv = BOATOS.map((c) => holds(c, solM));
check(tv.filter(Boolean).length === LEI, `na resposta, ${LEI} boato verdadeiro: ${tv.map((x) => (x ? 'V' : 'F')).join(' ')}`);
BOATOS.forEach((c, i) => {
  const r = TENT.filter((t) => aceita(t, { B: BOATOS.filter((_, j) => j !== i), lei: tv[i] ? LEI - 1 : LEI }));
  check(!(r.length === 1 && ehSol(r[0])), `sem o boato «${txt(c)}»: ${r.length} respostas (era necessário)`);
});
check(TENT.filter((t) => aceita(t, { lei: null })).length > 1, `sem a lei: ${TENT.filter((t) => aceita(t, { lei: null })).length} respostas`);
const h0 = TENT.filter((t) => aceita(t, { lei: 0 }));
const hT = TENT.filter((t) => aceita(t, { lei: BOATOS.length }));
check(h0.length !== 1 && hT.length === 0, `os hábitos: «boato é mentira» deixa ${h0.length} (${lista(h0)}), não decide; «boato é verdade», ${hT.length} (contradição)`);
// 3b) «ACENDER TRÊS BRASEIRO» é necessária: sem a conta (qualquer número de braseiros), a balança e a lei deixam várias
{
  const r = TENT_K(null).filter((t) => aceita(t));
  check(r.length > 1, `sem «ACENDER TRÊS BRASEIRO» (acender quantos quiser): ${r.length} respostas (a conta da porta é necessária)`);
}
// 4) o dado pesa 2 e o tamanho é o peso: as regras do Peso entram na conta
for (const dado of [1, 3]) {
  const r = TENT.filter((t) => aceita(t, { dado }));
  check(!(r.length === 1 && ehSol(r[0])), `se o dado pesasse ${dado}: ${lista(r)} (o peso do dado, da s2, é parte da dedução)`);
}
{
  const r = TENT.filter((t) => aceita(t, { P: BR.map(() => 1) }));
  check(!(r.length === 1 && ehSol(r[0])), `quem não conta o GRANDE como dois: ${lista(r)} (o tamanho é o peso)`);
}
{
  // o número do aro lido como peso (a armadilha da Balança do cap. 1): UM 1, DOIS 2, ...; o GRANDE, sem número, pesa pelo tamanho
  const P = BR.map((b) => (b.tam === 'G' ? 2 : Number(b.nome.slice(1))));
  const r = TENT.filter((t) => aceita(t, { P }));
  check(!(r.length === 1 && ehSol(r[0])), `quem lê o número do aro como peso: ${lista(r)} (o número é o nome)`);
}
// 5) o Fogo é parte da dedução: o que cai é o que se acendeu (sem acender, o dado sozinho nunca deixa a balança no meio)
check(['esq', 'dir'].every((lado) => pesa(0, lado) !== 'no meio'), 'sem fogo, o dado sozinho nunca deixa a balança no meio: o Fogo escolhe os pesos, o Peso fecha a conta');

// ══ O E (o relevo refeito da s4, pedido do narrador) ══
console.log('\nO E: o relevo da s4 e as leituras erradas');
// o relevo: em cima, dois acesos com o E entre eles; embaixo, dois pares SEM o E (aceso e apagado; apagado e apagado)
const RELEVO_NOVO = [[true, true, true], [true, false, false], [false, false, false]];
const RELEVO_VELHO = [[true, true, true], [true, false, false]];
const cabe = (rel) => Object.entries(E_LEITURAS).filter(([, f]) => rel.every(([x, y, tem]) => f(x, y) === tem && f(y, x) === tem)).map(([n]) => n);
const velho = cabe(RELEVO_VELHO);
const novo = cabe(RELEVO_NOVO);
check(velho.length === 2 && velho.includes('mesmo estado (os dois acesos ou os dois apagados)'), `o relevo velho (só o par aceso/apagado embaixo) deixava duas leituras: ${velho.join(' · ')}`);
check(novo.length === 1 && novo[0] === 'os dois acesos (o certo)', `o relevo novo (o par apagado/apagado também sem E) deixa uma só: ${novo.join(' · ')}`);
for (const [n, f] of Object.entries(E_LEITURAS)) {
  if (n.startsWith('os dois acesos')) continue;
  const r = TENT.filter((t) => aceita(t, { h: holdsWith(f) }));
  check(!(r.length === 1 && ehSol(r[0])), `E lido como «${n}»: ${lista(r)}${r.length > 1 ? ' (não decide)' : r.length === 0 ? ' (contradição)' : ''}`);
  if (n.startsWith('mesmo estado')) {
    check(r.length === 2 && r.some(ehSol) && r.some((t) => !ehSol(t)), '...com o «mesmo estado», o DOIS + CINCO + GRANDE também passava («TRÊS E QUATRO», os dois apagados, seria a verdadeira): o relevo novo e o erro fecham isso');
    const t = r.find((x) => !ehSol(x));
    if (t) check(BOATOS.filter((c) => holds(c, t.m)).length === 0, `...e quem tenta ${show(t)} vê a Casa contar: nenhum boato acende e o UM da lei pulsa («TRÊS E QUATRO» com os dois apagados NÃO é verdade)`);
  }
}
// «ACENDER UM» (a forma da 2ª rodada) lido como quantidade, o hábito da s5, da s6 e do Fio (ACENDER N = N ignições): deixava três respostas.
// Por isso o boato virou «ACENDER BRASEIRO UM» (o número depois da coisa é nome), ao lado de «ACENDER TRÊS BRASEIRO» na porta
{
  const r = TENT.filter((t) => aceita(t, { h: holdsWith(E_LEITURAS['os dois acesos (o certo)'], true) }));
  check(r.length !== 1, `o boato do UM lido como QUANTIDADE («um braseiro aceso», o hábito de «ACENDER UM» na s5 e na s6): ${lista(r)}; com a forma «ACENDER UM» isso era uma ambiguidade de verdade, por isso a sala diz «ACENDER BRASEIRO UM»`);
}

// ══ A GEOMETRIA (o motor de verdade) ══
console.log('\nA geometria (arremesso de Fogo 8,5 m/s, g 16, a mão 26 cm abaixo do olho; posicionar a 3,2 m; olho a 1,6 m; 200 linhas em 66° no celular)');
const FOGO = { speed: 8.5, g: 16 };
const EYE = 1.6;
const HAND = EYE - 0.26;
const PLACE_RANGE = 3.2;
const PX = (tam, dist) => ((tam / dist) * (180 / Math.PI) * 200) / 66; // altura em pixels na tela do celular
const S = SALA.sala;
const BA = SALA.balanca;
const T = SALA.tam;
const panX = (lado) => BA.x + lado * BA.arm;
const pos = BR.map((b) => ({ x: panX(b.lado) + b.dx, z: BA.z + SALA.dz, y0: SALA.pendura, r: T[b.tam].r, h: T[b.tam].h }));
const bowlC = (p) => ({ x: p.x, y: p.y0 + p.h / 2, z: p.z });
const R = { x: SALA.leitura[0], z: SALA.leitura[1] };
const alcanca = (X, dy) => FOGO.speed ** 4 - FOGO.g * (FOGO.g * X * X + 2 * dy * FOGO.speed ** 2) >= 0;
const apex = (X, dy) => {
  const v2 = FOGO.speed ** 2;
  const disc = v2 * v2 - FOGO.g * (FOGO.g * X * X + 2 * dy * v2);
  const th = Math.atan((v2 - Math.sqrt(disc)) / (FOGO.g * X));
  const vy = FOGO.speed * Math.sin(th);
  return HAND + Math.max(dy, (vy * vy) / (2 * FOGO.g));
};
// (1) os braseiros cabem nos pratos (a bacia, menos a borda) e deixam livre a metade da frente, onde o dado pousa
{
  const DIE = 0.22;
  let ok = true;
  for (const [i, p] of pos.entries()) {
    const cx = p.x - panX(BR[i].lado);
    const cz = SALA.dz;
    if (Math.hypot(Math.abs(cx) + p.r, Math.abs(cz) + p.r) > BA.panR - 0.03) ok = false;
    if (cz + p.r > SALA.dado_z - DIE - 0.03) ok = false;
  }
  check(ok && Math.hypot(DIE, SALA.dado_z + DIE) < BA.panR - 0.03, `os seis cabem na bacia (raio ${BA.panR} m) atrás, e o dado (44 cm) cabe na frente, em z ${SALA.dado_z} do centro do prato`);
  const gap = Math.min(...pos.flatMap((p, i) => pos.filter((q, j) => j > i && BR[i].lado === BR[j].lado).map((q) => Math.abs(p.x - q.x) - p.r - q.r)));
  check(gap >= 0.05, `entre dois braseiros do mesmo prato sobram ${(gap * 100).toFixed(0)} cm (um não cai em cima do outro)`);
}
// (2) o Fogo alcança cada braseiro de onde se lê a moldura, e o arco passa abaixo do teto
{
  let ok = true;
  let pior = 0;
  let alto = 0;
  for (const p of pos) {
    const c = bowlC(p);
    const X = Math.hypot(c.x - R.x, c.z - R.z);
    const dy = c.y - HAND;
    if (!alcanca(X, dy)) ok = false;
    pior = Math.max(pior, X);
    alto = Math.max(alto, apex(X, dy));
  }
  check(ok, `do lugar de leitura (${R.x}, ${R.z}) o Fogo alcança os seis braseiros (o mais longe a ${pior.toFixed(2)} m na horizontal)`);
  check(alto < S.TETO - 0.3, `o arco mais alto sobe a ${alto.toFixed(2)} m (o teto está a ${S.TETO})`);
  const cab = SALA.pendura - (EYE + 0.15);
  check(cab > 0.4, `os braseiros pendurados ficam ${cab.toFixed(2)} m acima da cabeça`);
}
// (3) posicionar: o dado se põe em cada prato da frente da balança, a menos de 3,2 m de mira
{
  const zf = BA.z + BA.panR + SALA.frente; // de onde se põe: na frente do prato, encostado na balança
  const d = Math.hypot(zf - (BA.z + SALA.dado_z), EYE - BA.panY);
  check(d < PLACE_RANGE, `posicionar no prato, de pé na frente dele: ${d.toFixed(2)} m de mira (menos de ${PLACE_RANGE})`);
  const dR = Math.hypot(R.z - (BA.z + SALA.dado_z), EYE - BA.panY);
  console.log(`    (do lugar de leitura são ${dR.toFixed(2)} m: ${dR < PLACE_RANGE ? 'alcança dali mesmo' : 'é preciso dar dois passos'})`);
}
// (4) o que se lê de onde: os números nos aros e a moldura, do mesmo lugar
{
  const M = SALA.moldura;
  const dists = pos.map((p) => Math.hypot(p.x - R.x, bowlC(p).y - EYE, p.z - R.z));
  const pxAro = Math.min(...dists.map((d) => PX(SALA.aro, d)));
  check(pxAro >= 8, `os números nos aros, do lugar de leitura: ${pxAro.toFixed(1)} px no celular no mais longe (a ${Math.max(...dists).toFixed(2)} m; o mínimo é 8)`);
  const dM = Math.hypot(Math.abs(R.x - M.x) + M.col + 0.7, M.z - R.z);
  const pxM = PX(M.size, dM);
  check(pxM >= 8, `a moldura, do mesmo lugar: ${pxM.toFixed(1)} px no celular na ponta mais longe (a ${dM.toFixed(2)} m)`);
  // a linha do olho até as linhas da moldura passa por cima da balança (a cartela e o que caiu nos pratos) e por baixo dos braseiros
  const alvoBaixo = Math.min(...M.linhas) - M.size / 2 - 0.02;
  const alvoAlto = M.lei + M.leiSize / 2 + 0.02;
  const dist = R.z - M.z;
  const at = (zz, y) => EYE + ((y - EYE) * (R.z - zz)) / dist;
  const topoBal = Math.max(BA.cartela + 0.22, BA.panY + T.G.h + SALA.chamaCaida.G, BA.panY + T.P.h + SALA.chamaCaida.P); // (a capa da cartela, e o GRANDE caído com a chama baixa da areia)
  const passa = at(BA.z, alvoBaixo) - topoBal;
  const sob = SALA.pendura - at(BA.z + SALA.dz, alvoAlto);
  check(passa > 0.05 && sob > 0.05, `a moldura se lê inteira dali, também durante a conta (os três caídos, acesos): a linha mais baixa passa ${passa.toFixed(2)} m acima da cartela e das chamas baixas na areia, a mais alta ${sob.toFixed(2)} m abaixo dos braseiros pendurados`);
  check(M.linhas.every((y) => y >= 1.3 && y <= 2.0) && M.lei <= 2.4, `os boatos entre 1,3 e 2,0 m e a lei logo acima (${[M.lei, ...M.linhas].join(', ')})`);
}
// (5) o furo de luz longe da balança, da moldura e da porta (nenhum furo ilumina coisa de puzzle)
{
  const [hx, hz] = SALA.furo;
  const coisas = [['o prato da direita', panX(1) + BA.panR, BA.z], ['a moldura', SALA.moldura.x + SALA.moldura.col + 0.75, SALA.moldura.z], ['a frase da porta', SALA.porta.x - 0.8, S.Z0], ['o lugar de leitura', R.x, R.z]];
  const ds = coisas.map(([n, x, z]) => [n, Math.hypot(x - hx, z - hz) - 1.5]);
  check(ds.every(([, d]) => d >= 2.5), `o facho do furo (${hx}, ${hz}; raio 1,5 m no chão) fica longe: ${ds.map(([n, d]) => `${n} a ${d.toFixed(1)} m`).join(', ')}`);
}

// ══ O SEGREDO DA p21 (docs/cap2/puzzles.md §3.5; camada 1: notar, não deduzir) ══
// O nicho da folha, FECHADO, no canto da entrada à direita (a parede leste). No chão, na frente dele, duas placas lado a lado; na da direita (de
// quem olha o nicho), um dado de pedra, frio e sem rosto, que a afunda. A placa é a de sempre (pesoFisica.ts, `makePlate`): afunda com pedra ou
// com o dado de PESO parado nela; gente não afunda placa; com outra face, «Leve demais». As duas afundadas e quietas um tempo: o nicho abre.
console.log('\nO segredo da p21 (opcional)');
{
  const P = SALA.p21;
  const zP = P.nz + P.pedra * P.dz; // a do dado de pedra
  const zV = P.nz - P.pedra * P.dz; // a vazia
  // (1) a regra: todas as maneiras de deixar o dado (e o jogador) perto delas; abre só uma
  const afunda = (onde, face) => onde === 'vazia' && face === 2; // (a da pedra fica sempre embaixo: a pedra)
  const casos = [];
  for (const onde of ['mão', 'vazia', 'em cima do dado de pedra', 'no chão ao lado']) for (const face of [2, 3]) for (const pisa of [false, true]) casos.push({ onde, face, pisa, abre: afunda(onde, face) });
  const abrem = casos.filter((c) => c.abre);
  check(abrem.length === 2 && abrem.every((c) => c.onde === 'vazia' && c.face === 2), `um gesto só abre o nicho: o dado de Peso parado na placa vazia, do lado do de pedra (com o jogador em cima da placa ou não: a Casa não pesa gente); com o dado de Fogo, «Leve demais»`);
  // (2) onde ficam: lado a lado, na frente do nicho, a pedra à direita de quem olha o nicho (olhando para +x, a direita é +z)
  const gap = 2 * P.dz - 2 * P.half;
  check(gap > 0.1 && gap < 0.4 && Math.min(zP, zV) < P.nz && Math.max(zP, zV) > P.nz && zP > zV, `as duas placas lado a lado (${gap.toFixed(2)} m entre elas) na frente do nicho, o dado de pedra na da direita de quem olha para ele`);
  // (3) longe da balança, da moldura, do lugar de leitura e da luz do furo (o segredo não se mistura com o puzzle)
  const BAp = SALA.balanca;
  const pans = [-1, 1].map((s) => [BAp.x + s * BAp.arm, BAp.z]);
  const dPan = Math.min(...[zP, zV].flatMap((z) => pans.map(([x, pz]) => Math.hypot(P.x - x, z - pz) - BAp.panR - P.half)));
  const dLei = Math.min(...[zP, zV].map((z) => Math.hypot(P.x - SALA.leitura[0], z - SALA.leitura[1])));
  const dFuro = Math.min(...[zP, zV].map((z) => Math.hypot(P.x - SALA.furo[0], z - SALA.furo[1]) - 1.5));
  check(dPan >= 4 && dLei >= 4 && dFuro >= 2, `longe do puzzle: ${dPan.toFixed(1)} m dos pratos, ${dLei.toFixed(1)} m do lugar de leitura, ${dFuro.toFixed(1)} m do facho do furo`);
  // (4) não interfere: as placas não são prato (o dado nelas não manda a Casa pesar: o julgamento pede o dado num prato), e o que pesa nos pratos
  // são só os braseiros caídos e o dado; o escuro do erro repõe os braseiros e não toca nas placas
  const dentroDoPrato = [zP, zV].some((z) => pans.some(([x, pz]) => Math.hypot(P.x - x, z - pz) < BAp.panR + P.half));
  check(!dentroDoPrato, 'o dado na placa não está em prato nenhum: a balança não pesa e a solução da sala não muda (os pratos só contam os braseiros caídos e o dado)');
  // (5) o alcance: posicionar de pé na frente das placas
  const ex = P.x - P.half - 0.5, ey = 1.6;
  const dPos = Math.hypot(P.x - ex, 0.07 - ey, zV - P.nz);
  check(dPos <= 3.2, `de pé na frente delas, a placa vazia fica a ${dPos.toFixed(2)} m do olho (posicionar alcança 3,2)`);
  console.log(`  da entrada, o canto fica à direita (a ${Math.round((Math.atan2(P.x, SALA.sala.Z1 - P.nz) * 180) / Math.PI)}° do olhar de quem chega): quem olha a sala em volta vê o nicho fechado, as duas placas e o dado de pedra.`);
}

// ══ O CUSTO DE QUEM NÃO PENSA ══
console.log('\nO custo (o caminho de quem não pensa)');
const segIgn = 1.2 + 0.3 + SALA.tempo.corda + SALA.tempo.queda; // mirar e arremessar, a cena do dado (0,3 s depois da 1ª), a corda, a queda
const seg = 3 * segIgn + 1.5 + SALA.tempo.leitura + SALA.tempo.pesa + 2 * SALA.tempo.conta + 2.4 + 2.5; // + o dado, a leitura, o ferrolho e a balança, a conta, o erro, o escuro (a 1ª vez de cada braseiro, a cena do dado dura 1,5 s)
const mostra = (t) => (pesa(t.m, t.lado) !== 'no meio' ? `pende: ${pesa(t.m, t.lado)}` : `no meio; acendem ${BOATOS.filter((c) => holds(c, t.m)).map(txt).join(', ') || 'nenhum boato'}`);
console.log('  (antes da L2) o erro mostrava, para os seis que ficam no meio:');
soBal.filter((t) => !ehSol(t)).forEach((t) => console.log(`    ${show(t)} → ${mostra(t)}`));
// a ordem de quem testa sem ler: UM, DOIS, TRÊS à esquerda, cada um com o QUATRO e depois com o CINCO
const ordem = [...soBal].sort((a, b) => {
  const k = (t) => [0, 1, 2].findIndex((i) => lit(t.m, i)) * 2 + (lit(t.m, BR.findIndex((x) => x.nome === 'n5')) ? 1 : 0);
  return k(a) - k(b);
});
const pos1 = ordem.findIndex(ehSol) + 1;
console.log(`  chutar ao acaso: ${TENT.length} combinações, ~${((TENT.length + 1) / 2).toFixed(1)} tentativas de ~${Math.round(seg)} s (~${Math.round((((TENT.length + 1) / 2) * seg) / 60)} min)`);
console.log(`  quem entende a balança e testa os seis que ficam no meio: ${((soBal.length + 1) / 2).toFixed(1)} na média, ${soBal.length} no pior caso (~${Math.round((soBal.length * seg) / 60)} min); na ordem de quem testa sem ler (UM, DOIS, TRÊS com o QUATRO, depois com o CINCO), a resposta é a ${pos1}ª`);
console.log(`  quem lê as frases e ignora a balança: ${semBal.length} conjuntos × o lado do dado (${semBal.length * 2} tentativas); com a L2 o erro não mostra o lado: chutar entre eles`);
console.log('  quem lê tudo: 1 (a balança dá o GRANDE e a esquerda; o par do UM cai pela lei; o TRÊS e o CINCO fecham)');
console.log(fail ? '\nFALHOU' : '\nOK: A Balança Acesa tem uma resposta só; o Fogo escolhe o que cai, o Peso fecha a conta, nenhuma frase sobra, o E e o UM não deixam brecha e tudo cabe na sala.');
process.exit(fail ? 1 : 0);
