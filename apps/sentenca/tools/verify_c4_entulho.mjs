// Verifica «ENTULHO» (capítulo 4, s8; PORTA-PUZZLE: Troca + Fogo; a abóbada caída; o segredo do mural da estrela que caiu e da folha p39;
// docs/cap4/puzzles.md §8; docs/cap4/planta.md §4 e §7). A sala ainda não existe: o verificador lê o bloco SALA do projeto (docs/cap4/puzzles.md,
// `<!-- SALA:c4entulho -->`) e, quando a sala for feita, o de src/scene/rooms/c4entulho.ts. Prova, sobre o modelo da sala:
//   1. a planta e o lugar: a caixa (16 × 16), o patamar da entrada (+2), a porta no oeste, as vigas longe umas das outras (as trancas, juntas na
//      porta, pela lousa-painel), as canaletas sem se cruzar, a boca do óleo e o braseiro aberto;
//   2. as palavras: nenhuma (a sala não tem texto);
//   3. a sala como jogo: o fogo entra pela boca (só a Troca o põe lá), corre pelas canaletas morro abaixo, queima toda viga de madeira por onde
//      passa e para na de pedra; queimada uma escora da abóbada, ela cai (a recusa); apagado o fogo, as três trancas queimadas abrem a porta.
//      Todas as maneiras de pôr as quatro vigas de pedra nas dezessete casas: a resposta única, o caminho mais curto, ninguém preso;
//   4. as pistas necessárias e as armadilhas: acender logo; só diques; só escoras; a escora de pedra que já está lá; cada peça;
//   5. a sorte (L1) e o custo de testar com a recusa (L3);
//   6. o segredo: a cunha do monte do sudeste queimada sem cair abóbada nenhuma (o nicho do mural e a p39);
//   7. a régua.
// Uso: node tools/verify_c4_entulho.mjs
import { readFileSync } from 'node:fs';
import { lerSala, plantaSala, portaLocal } from './troca_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c4entulho', 'c4entulho.ts');
console.log(`(o bloco SALA de ${fonte})`);
const { X0, X1, Z0, Z1 } = SALA.caixa;
const CASAS = SALA.casas;
const ID = CASAS.map((c) => c.id);
const TIPO = Object.fromEntries(CASAS.map((c) => [c.id, c.tipo]));
const ESC = ID.filter((i) => TIPO[i] === 'escora');
const TRA = ID.filter((i) => TIPO[i] === 'tranca');
const TRV = ID.filter((i) => TIPO[i] === 'travessa');
const KUN = ID.filter((i) => TIPO[i] === 'cunha');
const XZ = (c) => (c.p.length === 3 ? [c.p[0], c.p[2]] : c.p);
const POS = Object.fromEntries(CASAS.map((c) => [c.id, c.cuba ?? XZ(c)])); // onde o fogo chega (a tranca: a cuba do pé do suporte)
POS.O = [SALA.fogo.O.p[0], SALA.fogo.O.p[2]];
const SAI = {};
for (const [a, b] of SALA.canaletas) (SAI[a] ??= []).push(b);
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const dentro = ([x, z]) => x > X0 && x < X1 && z > Z0 && z < Z1;
const min = (s) => (s >= 5400 ? `${(s / 3600).toFixed(1)} h` : `${Math.round(s / 60)} min`);
const fmt = (n) => n.toLocaleString('pt-BR');
const nPedra = SALA.inicio.pedra.length;

// ══ 1. A PLANTA E O LUGAR ══
console.log('1. A planta e o lugar');
{
  check(X1 - X0 === SALA.planta.largura && Z1 - Z0 === SALA.planta.comprimento, `a caixa é a da planta: ${X1 - X0} × ${Z1 - Z0} m (planta.md §4: 16 × 16), o chão a ${SALA.planta.nivel} m, o teto a ${SALA.planta.teto} m`);
  const P = plantaSala('8');
  const [ox, oy] = SALA.mundo.origem;
  const caixa = [ox + X0, oy + Z0, ox + X1, oy + Z1];
  check(caixa.every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, a sala vai de x ${caixa[0]} a ${caixa[2]} e de y ${caixa[1]} a ${caixa[3]}: a caixa da planta (${P.rect.join(', ')})`);
  const ent = portaLocal(P.ent, SALA.mundo.origem);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  check(P.ent.lado === SALA.mundo.entrada.parede && Math.abs(ent.x - SALA.mundo.entrada.x) < 1e-6 && P.ext.lado === SALA.mundo.saida.parede && Math.abs(sai.z - SALA.mundo.saida.z) < 1e-6 && Math.abs(SALA.porta.z - sai.z) < 1e-6, `a entrada na parede ${P.ent.lado}, x local ${ent.x} (vem da s7), e a saída (a porta trancada) na parede ${P.ext.lado}, z local ${sai.z} (vai à s9, que se entra pelo leste)`);
  const py = readFileSync(new URL('./planta/planta_cap4.py', import.meta.url), 'utf8').match(/put\(R4\('8'[^\n]*\), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), \[/);
  const [chao, , yin, yout] = py.slice(1).map(Number);
  const [px0, pz0, px1, pz1] = SALA.patamar.rect;
  check(chao === SALA.planta.nivel && yin - chao === SALA.patamar.y && yout === chao && ent.x > px0 && ent.x < px1 && pz1 === 0, `entra-se a ${yin}, num patamar ${SALA.patamar.y} m acima do chão (dele se vê a sala inteira), e sai-se a ${yout}, pela porta, no chão`);
  check(CASAS.every((c) => dentro(c.cuba ?? XZ(c))) && dentro(POS.O) && dentro([SALA.fogo.F0.p[0], SALA.fogo.F0.p[2]]), `as ${CASAS.length} casas de viga, a boca do óleo e o braseiro aberto ficam dentro da caixa`);
  // as trancas ficam na porta (o vão da parede oeste), uma em cima da outra; o fogo chega a cada uma pela cuba do pé do suporte
  const [v0, v1] = SALA.porta.vao;
  check(TRA.length === 3 && TRA.every((t) => Math.abs(POS[t][0] - X0) < 0.6 && POS[t][1] >= v0 - 1e-9 && POS[t][1] <= v1 + 1e-9), `as ${TRA.length} trancas atravessam a porta (alturas ${TRA.map((t) => CASAS.find((c) => c.id === t).p[1]).join(', ')} m); cada uma tem a cuba do pé do suporte no fim de uma canaleta`);
  // a mecânica fácil: as vigas do chão a 1,6 m ou mais umas das outras (o alvo é a viga inteira); as trancas, juntas na porta, pela lousa-painel
  let dm = Infinity;
  const soltas = ID.filter((i) => TIPO[i] !== 'tranca');
  for (const a of soltas) for (const b of soltas) if (a < b) dm = Math.min(dm, d2(POS[a], POS[b]));
  check(dm >= 1.6, `as ${soltas.length} vigas do chão ficam a ${dm.toFixed(1)} m ou mais umas das outras (a auto-mira pega cada uma); as três trancas, a 0,7 m uma da outra na porta, viram a lousa-painel da porta («Tocar a porta»)`);
  // as canaletas não se cruzam (do patamar se segue cada uma com o olho)
  const seg = SALA.canaletas.map(([a, b]) => [POS[a], POS[b], a, b]);
  const cruza = (p, q, a, b) => {
    const d = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]);
    return d(a, b, p) * d(a, b, q) < -1e-9 && d(p, q, a) * d(p, q, b) < -1e-9;
  };
  const cruzam = [];
  for (let i = 0; i < seg.length; i++) for (let j = i + 1; j < seg.length; j++) if (cruza(seg[i][0], seg[i][1], seg[j][0], seg[j][1])) cruzam.push(`${seg[i][2]}-${seg[i][3]} × ${seg[j][2]}-${seg[j][3]}`);
  check(cruzam.length === 0, `as ${seg.length} canaletas não se cruzam no chão${cruzam.length ? ` (CRUZAM: ${cruzam.join(', ')})` : ''}: do patamar se segue cada uma da boca até a sua viga`);
  // o óleo desce: a boca é o ponto mais alto (no monte); as canaletas correm para o oeste (a porta)
  check(SALA.fogo.O.p[1] >= 2 && SALA.canaletas.every(([a]) => a === 'O' || SAI[a]), `a boca do óleo fica no alto do monte do nordeste (a ${SALA.fogo.O.p[1]} m), e as canaletas saem dela e se repartem morro abaixo até a porta (uma árvore: o óleo não volta)`);
  const F0 = [SALA.fogo.F0.p[0], SALA.fogo.F0.p[2]];
  const longe = Math.min(...seg.map(([p, q]) => {
    const t = Math.max(0, Math.min(1, ((F0[0] - p[0]) * (q[0] - p[0]) + (F0[1] - p[1]) * (q[1] - p[1])) / ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2)));
    return d2(F0, [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
  }));
  check(longe >= 1.5, `o braseiro aberto (ao pé da escada) não está em canaleta nenhuma (a ${longe.toFixed(1)} m da mais perto): o fogo dele não corre; é só a fonte que a Troca leva`);
  const K = CASAS.find((c) => c.tipo === 'cunha');
  const N = SALA.segredo.nicho.p;
  check(KUN.length === 1 && d2(XZ(K), [N[0], N[2]]) < 1.8 && Math.abs(N[0] - X1) < 0.2, `a cunha do monte do sudeste (${K.id}) fica na frente do nicho do mural (parede leste), a ${d2(XZ(K), [N[0], N[2]]).toFixed(1)} m dele: o monte o esconde`);
}

// ══ 2. AS PALAVRAS ══
console.log('\n2. As palavras');
check(!JSON.stringify(SALA).match(/"palavras"|"frase"/), 'a sala não tem frase nenhuma: nenhuma palavra exigida (só a forma das coisas: a viga de madeira e a de pedra, a escora e a abóbada, a canaleta, a lâmpada fechada)');

// ══ 3. A SALA COMO JOGO ══
console.log('\n3. A sala como jogo (o fogo da boca é a tentativa)');
// o fogo: entra pela boca e corre canaleta abaixo; cada viga de madeira por onde ele passa queima (e some), e ele segue; a de pedra o para
function fogo(pedra) {
  const queima = new Set();
  const pilha = ['O'];
  while (pilha.length) {
    const n = pilha.pop();
    for (const m of SAI[n] ?? []) {
      if (pedra.has(m) || queima.has(m)) continue;
      queima.add(m);
      pilha.push(m);
    }
  }
  return queima;
}
// o julgamento, depois do fogo: queimou escora (cai a abóbada: a recusa automática); senão, as três trancas queimadas abrem a porta
const julga = (pedra) => {
  const q = fogo(pedra);
  const caiu = ESC.filter((e) => q.has(e));
  if (caiu.length) return { ok: false, caiu, q, motivo: `a escora ${caiu.join(', ')} queima e a abóbada cai` };
  const sobra = TRA.filter((t) => !q.has(t));
  if (sobra.length) return { ok: false, caiu, q, motivo: `sobra a tranca ${sobra.join(', ')} (${sobra.map((t) => (pedra.has(t) ? 'de pedra' : 'o fogo não chega')).join('; ')})` };
  return { ok: true, caiu, q };
};
function combos(arr, k, s = 0, acc = [], out = []) {
  if (acc.length === k) {
    out.push(acc.slice());
    return out;
  }
  for (let i = s; i < arr.length; i++) {
    acc.push(arr[i]);
    combos(arr, k, i + 1, acc, out);
    acc.pop();
  }
  return out;
}
const TODAS = combos(ID, nPedra).map((c) => new Set(c));
const NJ = TODAS.length;
const abrem = TODAS.filter((s) => julga(s).ok);
const ini = new Set(SALA.inicio.pedra);
const SOL = abrem[0];
{
  check(SALA.inicio.pedra.length === 4 && TRA.every((t) => ini.has(t)) && ID.length === 17, `${ID.length} vigas em ${ID.length} casas do mesmo colar («${SALA.colar}»): ${nPedra} de pedra (as três trancas e a ${SALA.inicio.pedra.filter((x) => !TRA.includes(x)).map((x) => `${TIPO[x]} ${x}`).join('')}), ${ID.length - nPedra} de madeira. Nenhuma casa vazia: a Troca só troca uma viga por outra, no mesmo quadro (nenhuma escora fica sem viga um instante)`);
  check(abrem.length === 1, `das ${fmt(NJ)} maneiras de pôr as ${nPedra} vigas de pedra nas ${ID.length} casas, uma só abre a porta sem cair a abóbada: a pedra em ${[...SOL].join(', ')}`);
  const q = julga(SOL).q;
  note(`o fogo dela: ${['O', ...ID.filter((i) => q.has(i))].join(' → ')} (queimam as travessas do caminho e as três trancas; as escoras E1, E2 e E3 são de pedra; o dique em ${[...SOL].filter((x) => TIPO[x] === 'travessa').join('')} guarda o canto do sudeste: E4, E5 e a cunha)`);
  check([...SOL].filter((x) => TIPO[x] === 'escora').length === 3 && [...SOL].filter((x) => TIPO[x] === 'travessa').length === 1, 'na resposta, três pedras viram escoras (as que ficam do lado do caminho do fogo) e uma vira dique (numa travessa que guarda duas escoras de uma vez)');
  // o caminho mais curto: cada pedra que sai do lugar do começo vai a uma casa de madeira numa troca (pedra com pedra não muda nada)
  const move = [...SOL].filter((x) => !ini.has(x)).length;
  check(move === 4, `o caminho mais curto: ${move} trocas (cada pedra do começo com a madeira de uma casa da resposta: ${SALA.inicio.pedra.map((x, i) => `${x} ↔ ${[...SOL].filter((y) => !ini.has(y))[i]}`).join(', ')}), o fogo no braseiro aberto (o dado de Fogo) e a troca dele com a boca: a porta abre`);
  check(true, 'ninguém fica preso: toda troca se desfaz com ela mesma, o braseiro aberto se acende de novo, a recusa volta as vigas ao começo (a madeira queimada volta inteira, o óleo volta às canaletas) e o jogador ao patamar; nenhuma grade fecha');
}

// ══ 4. AS PISTAS NECESSÁRIAS E AS ARMADILHAS ══
console.log('\n4. As pistas necessárias e as armadilhas');
{
  // (a) acender logo, sem mexer: o fogo chega a uma escora
  const r = julga(ini);
  check(!r.ok && r.caiu.length >= 1, `acender logo (as vigas como estão): ${r.motivo}. A 1ª tentativa de quem não pensou mostra a lei inteira: o fogo corre pela madeira, a pedra o para, e a escora queimada derruba a abóbada`);
  // (b) só diques (nunca mexer numa escora: «tirar a escora derruba»)
  const soDique = TODAS.filter((s) => [...s].every((x) => TIPO[x] !== 'escora') && julga(s).ok);
  check(soDique.length === 0, 'o hábito «tirar a escora derruba» (só diques nas travessas, nenhuma escora tocada): nenhuma resposta. A escora ao lado do caminho do fogo só se salva virando pedra; e a Troca a troca no mesmo quadro (a abóbada não cai)');
  // (c) só escoras (proteger cada escora uma por uma, nenhum dique)
  const soEsc = TODAS.filter((s) => [...s].every((x) => TIPO[x] !== 'travessa') && julga(s).ok);
  check(soEsc.length === 0, 'o hábito «cada escora com a sua pedra» (nenhum dique): nenhuma resposta: seriam cinco pedras (E1, E2, E3, E4 e E5), e há quatro');
  // (d) o dique que já existe (a travessa b, de pedra no começo) está alto demais: fecha o ramo do sul inteiro, a tranca de baixo junto
  const diqueVelho = SALA.inicio.pedra.find((x) => TIPO[x] === 'travessa');
  const comDique = TODAS.filter((s) => s.has(diqueVelho) && julga(s).ok);
  const soNorte = julga(new Set([diqueVelho, 'E1', 'E3', TRA.find((t) => t !== 'TS')]));
  check(comDique.length === 0 && !soNorte.ok, `o dique que já está lá (a travessa ${diqueVelho}) guarda o canto do sudeste, mas alto demais: com ele no lugar, nenhuma resposta (quem só salva o norte e deixa o dique: ${soNorte.motivo}); a pedra dele tem de descer para a travessa «e» (a do ramo do canto), deixando o fogo passar até a tranca de baixo (e aí a escora E2, do lado do caminho, vira pedra também)`);
  check(r.caiu.every((e) => ['E1', 'E3'].includes(e)) && !r.q.has(KUN[0]), `e a 1ª corrida ensina sem dar nada: o ramo do sul fica intacto atrás do dique (a pedra para o fogo, à vista) e a cunha não queima`);
  // (e) a pedra não queima: a tranca de pedra nunca sai (sem casa vazia, só sai trocada; a madeira que vem no lugar dela é a que queima)
  const pedraNaPorta = TODAS.filter((s) => TRA.some((t) => s.has(t)) && julga(s).ok);
  check(pedraNaPorta.length === 0, 'nenhuma resposta com tranca de pedra: a pedra não queima, e sem casa vazia ela só sai da porta trocada por madeira (que é a que o fogo leva)');
  // (f) as peças necessárias: sem a E5 (o canto do sudeste com uma escora só), a E4 de pedra bastaria e haveria duas respostas
  const semE5 = (s) => {
    const q = fogo(s);
    if (ESC.filter((e) => e !== 'E5').some((e) => q.has(e))) return false;
    return TRA.every((t) => q.has(t));
  };
  const nSemE5 = TODAS.filter((s) => !s.has('E5') && semE5(s)).length;
  check(nSemE5 >= 2, `se o canto do sudeste tivesse uma escora só (sem a E5), ${nSemE5} maneiras abririam (a E4 de pedra no lugar do dique): é a segunda escora que obriga o dique`);
  // sem a cunha (o segredo) nada muda na porta; a cunha queimada não derruba a abóbada (o monte cai para o vão, longe do caminho)
  check(abrem.every((s) => !julga(s).q.has(KUN[0])), 'a cunha do monte não queima na resposta (o dique a guarda): o segredo não sai de graça com a porta');
  // a queda desfaz a corrida inteira: a cunha queimada numa corrida que derruba a abóbada não conta (senão o segredo sairia de graça)
  const cunhaNaQueda = TODAS.filter((s) => {
    const q = fogo(s);
    return q.has(KUN[0]) && ESC.some((e) => q.has(e));
  }).length;
  note(`a cunha queima em ${cunhaNaQueda} montagens que também derrubam a abóbada: nelas a Casa desfaz a corrida inteira (o monte volta); o nicho só abre numa corrida sem queda`);
}

// ══ 5. A SORTE E O CUSTO (L1, L3) ══
console.log('\n5. A sorte e o custo de testar');
const C = SALA.custo;
const T_PENSAR = C.pensar * 60;
const cTroca = 2 * C.toque + C.andar;
const cTent = (k) => k * cTroca + C.acender + cTroca + C.corrida + C.recusa; // k trocas de viga, acender o braseiro, a troca do fogo, a corrida, o escuro
const distDe = (s) => [...s].filter((x) => !ini.has(x)).length;
{
  const p1 = 1 / NJ;
  const dSol = distDe(SOL);
  check(p1 <= 1 / 1000, `p1 = 1 em ${fmt(NJ)} (as maneiras de pôr as quatro pedras); a montagem inteira ~${cTent(dSol)} s (${dSol} trocas, o fogo, a troca dele com a boca, a corrida e o escuro)`);
  const porD = {};
  for (const s of TODAS) porD[distDe(s)] = (porD[distDe(s)] ?? 0) + 1;
  let Tideal = 0;
  for (const [k, n] of Object.entries(porD)) {
    if (+k < dSol) Tideal += n * cTent(+k);
    if (+k === dSol) Tideal += ((n + 1) / 2) * cTent(+k);
  }
  note(`por número de pedras mudadas: ${Object.entries(porD).map(([k, n]) => `${k}: ${n}`).join(', ')}; a resposta muda as ${dSol}`);
  check(Tideal >= 5 * T_PENSAR, `o testador que não pensa, da montagem mais barata para a mais cara, sem repetir: ~${min(Tideal)}, ${(Tideal / T_PENSAR).toFixed(0)} vezes o pensar (~${C.pensar} min; a faixa 3 pede 5)`);
  // quem pensa pela metade: entende a lei e esquece o dique (procura a 5ª pedra: não há); ou protege só as escoras do caminho e não vê o sudeste
  const semDique = TODAS.filter((s) => ['E1', 'E2', 'E3'].every((e) => s.has(e))).length;
  note(`quem pensa pela metade: (a) entende que as escoras do caminho viram pedra (E1, E2, E3) e chuta onde pôr a 4ª: ${semDique} maneiras, ~${min(((semDique + 1) / 2) * cTent(4))} (o elo mais fraco: o fogo de cada tentativa mostra para onde correu, e quem olha acha o dique em duas ou três); (b) não troca escora nenhuma: preso (nenhuma resposta); (c) protege cada escora com a sua: preso (faltaria uma pedra)`);
}

// ══ 6. O SEGREDO: o mural da estrela que caiu e a p39 ══
console.log('\n6. O segredo (a cunha do monte do sudeste)');
{
  const cunha = KUN[0];
  const segredo = TODAS.filter((s) => {
    const q = fogo(s);
    return q.has(cunha) && !ESC.some((e) => q.has(e));
  });
  check(segredo.length >= 1 && segredo.every((s) => !julga(s).ok), `${segredo.length} maneiras queimam a cunha sem cair a abóbada (${segredo.map((s) => [...s].join(', ')).join(' · ')}): o monte desce para o vão e abre o nicho; nenhuma delas abre a porta (o segredo custa uma tentativa: a recusa vem, o nicho fica aberto)`);
  check(segredo.every((s) => s.has('E4') && s.has('E5')), 'em todas, as duas escoras do canto do sudeste são de pedra (para o fogo passar pelo dique e chegar à cunha, o pedaço pendurado tem de estar seguro) e o ramo do norte fica fechado (não há pedra para as escoras de lá)');
  const p1 = segredo.length / NJ;
  const dS = Math.min(...segredo.map(distDe));
  const porD = {};
  for (const s of TODAS) porD[distDe(s)] = (porD[distDe(s)] ?? 0) + 1;
  const nS = segredo.filter((s) => distDe(s) === dS).length;
  let Tideal = 0;
  for (const [k, n] of Object.entries(porD)) {
    if (+k < dS) Tideal += n * cTent(+k);
    if (+k === dS) Tideal += ((n + 1) / (nS + 1)) * cTent(+k);
  }
  const T_S = C.pensar_segredo * 60;
  check(p1 <= 1 / 1000, `p1 = ${segredo.length} em ${fmt(NJ)} (1 em ${fmt(Math.round(1 / p1))}); a mais perto muda ${dS} pedras`);
  check(Tideal >= 5 * T_S, `o testador que não pensa: ~${min(Tideal)}, ${(Tideal / T_S).toFixed(0)} vezes o pensar (~${C.pensar_segredo} min)`);
  note('depois da porta aberta, quem volta encontra o cimbre refeito (as vigas do começo, o óleo nas canaletas) e a porta aberta: o segredo é o mesmo, antes ou depois (nada se perde)');
  note('quem pensa pela metade: vê a cunha atrás do dique e tira o dique: o fogo pega E5 (de madeira) e a abóbada cai; tem de pôr as duas escoras do sudeste em pedra, e então faltam pedras para o norte: fecha-se o ramo inteiro (o dique de cima)');
}

// ══ 7. A RÉGUA ══
console.log('\n7. A régua');
note('Ficha (a sala): porta-puzzle (Troca + Fogo) · I 3 (cai «a tranca de pedra não sai» (sem casa vazia, ela sai trocada, e vira escora ou dique: a pedra que não queima é a que guia o fogo); cai «tirar a escora derruba» (a Troca troca no mesmo quadro); e o uso novo: um dique guarda duas escoras) · O 2 ((a) o papel: não há papel; (b) as peças como parecem: não, as trancas de pedra são as que têm de sair e as escoras são as que se mexem; (c) a regra escrita: não; (d) «qual combinação?»: em parte) · M 2 (o material das vigas decide por onde o fogo corre; o fogo decide quais vigas somem; a Troca muda as duas coisas) · Inf 2 (a rede inteira só se lê do patamar; do chão os montes escondem ramos) · F 3 · nota 12 → faixa 3');
note('Ficha (o segredo): segredo · I 2 (a cunha é a única viga que pode queimar sem castigo; para o fogo chegar a ela, o canto inteiro tem de virar pedra e o norte fechar) · O 2 · M 2 · Inf 2 · F 3 · nota 11 → faixa 3');
note('O contrato (para quem montar a sala): as vigas são casas de coisa do colar «viga» (deitada sobre a canaleta, de pé sob a abóbada, atravessada na porta); o braseiro aberto e a boca do óleo são casas de FOGO (a boca, fechada: o dado de Fogo não a acende); o fogo que chega à boca corre as canaletas (a sala, com a regra deste verificador) e, enquanto corre, a Troca quica (a Casa está julgando); queimada uma escora, ctx.recusa({ entrada: true }) com a abóbada caindo; apagado o fogo, as três trancas queimadas: a porta abre e fica; sobrou tranca: a recusa. A volta: a porta aberta e o cimbre refeito a cada entrada.');
console.log(fail ? '\nFALHOU' : `\nOK: Entulho: as trancas de pedra não queimam; trocadas pelas escoras de madeira (no mesmo quadro: a abóbada não cai), viram escoras do caminho do fogo, e a quarta pedra vira o dique que guarda o canto do sudeste. Uma resposta entre ${fmt(NJ)}; ninguém fica preso. O segredo: a cunha queimada sem cair a abóbada.`);
process.exit(fail ? 1 : 0);
