// Verifica «O Arquivo Alto» (capítulo 2, sala 10; 4ª rodada, «as frases que pesam»: docs/DIFICULDADE.md §17, DESIGN.md §167; no jogo com
// ?cap2=1, src/scene/rooms/c2arquivo.ts). Uso: node tools/verify_c2_arquivo.mjs
// Este verificador LÊ a sala: o bloco JSON entre `const SALA =` e `// fim da SALA` em rooms/c2arquivo.ts (as tábuas, os tamanhos, as frases, a
// lisa, a lei, as medidas). A lógica e a geometria saem da mesma fonte que o jogo usa.
// A sala: a balança da s7 (pratos por cima, travada) sem nada pendurado. Os BOATOS são TÁBUAS DE MADEIRA em pé nas bacias (PEQUENA pesa 1, GRANDE
// 2). O Fogo queima a tábua em que encosta: ela sai do prato E sai da conta da lei. As frases das tábuas falam do próprio fogo («ACENDER DOIS
// GRANDE» = exatamente duas tábuas GRANDES queimadas) ou do peso do CRIME («CRIME IGUAL QUATRO PEQUENO»). O CRIME é uma pedra na bacia da
// esquerda; o peso dele só a lisa diz, e só o giz a lê. A lei: «DOIS BOATO IGUAL VERDADE CONFIRMADO» (das tábuas DE PÉ, exatamente duas dizem a
// verdade); a porta: «IGUAL CONFIRMADO» (a balança no meio). O dado de Peso (2) parado numa bacia pede o julgamento: só sim ou não (L2); não, a
// recusa, e tudo volta (L3).
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/scene/rooms/c2arquivo.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('const SALA = ');
const a1 = src.indexOf('; // fim da SALA', a0);
if (a0 < 0 || a1 < 0) throw new Error('não achei o bloco SALA em rooms/c2arquivo.ts');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, a1));

let fail = false;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) fail = true;
};
const info = (msg) => console.log(`    ${msg}`);

// ══ AS PALAVRAS ══
const WORD = { acender: 'ACENDER', grande: 'GRANDE', pequeno: 'PEQUENO', crime: 'CRIME', igual: 'IGUAL', boato: 'BOATO', conf: 'CONFIRMADO', verdade: 'VERDADE', dado: 'DADO', e: 'E', n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO' };
const txt = (w) => w.map((x) => WORD[x] ?? x).join(' ');
const NUM = { n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 };
const UNID = { grande: 2, pequeno: 1, dado: 2 };
// o peso de uma conta: o número ANTES da coisa é quantidade (LINGUA.md); `nomeComoPeso` = a armadilha «o número é o peso» (QUATRO GRANDE = 4)
const pesoDe = (ws, nomeComoPeso = false) => {
  let s = 0;
  let q = 1;
  for (const w of ws) {
    if (w === 'e') q = 1;
    else if (w in NUM) q = NUM[w];
    else if (w in UNID) {
      s += nomeComoPeso && q !== 1 ? q : q * UNID[w];
      q = 1;
    } else throw new Error(`palavra fora da conta: ${w}`);
  }
  return s;
};
const FR = SALA.frases;
const N = FR.length;
const PESO = FR.map((f) => SALA.tam[f.tam].peso);
const LADO = FR.map((f) => f.lado);
const TAM = FR.map((f) => f.tam);
const DADO = SALA.dado;
const LEI = SALA.lei.k;
// o que cada tábua diz: {q:'G'|'P', k} (ACENDER k GRANDE/PEQUENO) ou {q:'C', ws} (CRIME IGUAL ...)
const DIZ = FR.map((f) => {
  const w = f.w;
  if (w[0] === 'acender' && w.length === 4 && w[1] in NUM && (w[2] === 'grande' || w[2] === 'pequeno') && w[3] === 'boato') return { q: w[2] === 'grande' ? 'G' : 'P', k: NUM[w[1]] };
  if (w[0] === 'crime' && w[1] === 'igual' && w[w.length - 1] === 'boato') return { q: 'C', ws: w.slice(2, -1) };
  throw new Error(`frase que o verificador não lê: ${txt(w)}`);
});
const LISA = SALA.lisa.w;
const CRIME = pesoDe(LISA.slice(2, -1));
const IDX = (i) => `${LADO[i] < 0 ? 'E' : 'D'}${i}`;
const nomeT = (i) => `«${txt(FR[i].w.slice(0, -1))}» (${TAM[i] === 'G' ? 'GRANDE' : 'pequena'}, ${LADO[i] < 0 ? 'esquerda' : 'direita'}, ${FR[i].fila ? 'atrás' : 'na frente'})`;

console.log('A sala (lida de rooms/c2arquivo.ts)');
check(SALA.tam.P.peso === 1 && SALA.tam.G.peso === 2 && DADO === 2, 'as massas: a tábua PEQUENA 1, a GRANDE 2, o dado de Peso 2 (o dado pesa como um GRANDE: s2)');
check(Math.abs((SALA.tam.G.w * SALA.tam.G.h) / (SALA.tam.P.w * SALA.tam.P.h) - 2) < 0.05, `a GRANDE tem o dobro do tamanho da pequena (${SALA.tam.G.w}×${SALA.tam.G.h} m contra ${SALA.tam.P.w}×${SALA.tam.P.h}): o peso se lê no tamanho`);
check(SALA.fiel.join(' ') === 'igual conf', 'a porta é só «IGUAL CONFIRMADO», na cartela: nenhuma conta de quantos');
check(LISA[0] === 'crime' && LISA[1] === 'igual' && LISA[LISA.length - 1] === 'conf', `a lisa «${txt(LISA)}»: o CRIME pesa ${CRIME} (o número antes da coisa é quantidade)`);
check(SALA.lei.w.join(' ') === `n${LEI} boato igual verdade conf`, `a lei «${txt(SALA.lei.w)}»: ${LEI} boatos verdadeiros (entre as tábuas DE PÉ)`);
check(FR.every((f) => f.w[f.w.length - 1] === 'boato'), `as ${N} tábuas são boatos (todas terminam em BOATO); ${FR.filter((f) => f.lado < 0).length} na esquerda, ${FR.filter((f) => f.lado > 0).length} na direita`);
const nG = TAM.filter((t) => t === 'G').length;
const nP = N - nG;
for (let i = 0; i < N; i++) info(`${IDX(i)} ${nomeT(i)}`);

// ══ A LÓGICA ══
// uma tentativa: `m` = as tábuas DE PÉ (bit 1), `d` = o prato do dado (-1 esquerda, 1 direita). N tábuas × 2 pratos
const ALL = (1 << N) - 1;
const pop = (m) => {
  let k = 0;
  for (let x = m; x; x >>= 1) k += x & 1;
  return k;
};
const PRE = [];
for (let m = 0; m <= ALL; m++) {
  let L = 0, R = 0, bG = 0, bP = 0;
  for (let i = 0; i < N; i++) {
    if ((m >> i) & 1) (LADO[i] < 0 ? (L += PESO[i]) : (R += PESO[i]));
    else TAM[i] === 'G' ? bG++ : bP++;
  }
  PRE.push({ L, R, bG, bP, nb: N - pop(m) });
}
// a verdade de uma tábua, com as leituras (as certas e as armadilhas)
const vale = (i, s, c, o) => {
  const D = DIZ[i];
  if (D.q === 'C') return pesoDe(D.ws, o.nomeComoPeso) === c;
  if (o.acender === 'falso') return false;
  if (o.acender === 'verdade') return true;
  const b = D.q === 'G' ? s.bG : s.bP;
  if (o.acender === 'pelomenos') return b >= D.k;
  if (o.acender === 'peso') return 2 * s.bG + s.bP === (D.q === 'G' ? 2 : 1) * D.k; // («DOIS GRANDE» lido como o PESO queimado, 4)
  return b === D.k;
};
// aceita: a balança no meio com o dado e, das tábuas de pé, exatamente LEI verdadeiras
const OPC = { c: CRIME, lei: LEI, balanca: true, contaQueimadas: false, tabuasPesam: true, acender: 'exato', nomeComoPeso: false, peso: PESO };
const aceita = (m, d, opc = {}) => {
  const o = { ...OPC, ...opc };
  const s = PRE[m];
  if (o.balanca) {
    const L = (o.tabuasPesam ? s.L : 0) + (SALA.pedra.lado < 0 ? o.c : 0) + (d < 0 ? DADO : 0);
    const R = (o.tabuasPesam ? s.R : 0) + (SALA.pedra.lado > 0 ? o.c : 0) + (d > 0 ? DADO : 0);
    if (L !== R) return false;
  }
  if (o.lei == null) return true;
  let k = 0;
  for (let i = 0; i < N; i++) if ((o.contaQueimadas || (m >> i) & 1) && vale(i, s, o.c, o)) k++;
  return k === o.lei;
};
const TENT = [];
for (let m = 0; m <= ALL; m++) for (const d of [-1, 1]) TENT.push({ m, d });
const quais = (opc) => TENT.filter((t) => aceita(t.m, t.d, opc));
const showT = (t) => `queimar ${[...Array(N).keys()].filter((i) => !((t.m >> i) & 1)).map(IDX).join(' ') || 'nada'}, o dado na ${t.d < 0 ? 'esquerda' : 'direita'}`;
const SOL = SALA.solucao;
const solM = ALL & ~SOL.queimar.reduce((s, i) => s | (1 << i), 0);
const solD = SOL.lado === 'dir' ? 1 : -1;
const ehSol = (t) => t.m === solM && t.d === solD;

console.log(`\nA resposta (${TENT.length} tentativas: ${1 << N} jeitos de queimar × 2 pratos para o dado)`);
const full = quais();
check(full.length === 1 && ehSol(full[0]), `uma resposta só: ${full.length ? full.map(showT).join(' | ') : 'nenhuma'}`);
{
  const s = PRE[solM];
  const pe = [...Array(N).keys()].filter((i) => (solM >> i) & 1);
  const verd = pe.filter((i) => vale(i, s, CRIME, OPC));
  info(`queimadas: ${s.bG} GRANDES e ${s.bP} pequenas; de pé: ${pe.map(IDX).join(' ')}; as duas verdadeiras de pé: ${verd.map(nomeT).join(' e ')}`);
  info(`a balança: esquerda ${CRIME} (o CRIME) + ${s.L} = ${CRIME + s.L + (solD < 0 ? DADO : 0)}; direita ${s.R}${solD > 0 ? ` + ${DADO} (o dado)` : ''} = ${s.R + (solD > 0 ? DADO : 0)}`);
}

// ══ A IDEIA (o que cai) e as pistas necessárias ══
console.log('\nA ideia: cada hipótese que cai, rodada como estratégia');
const iHonesta = [...Array(N).keys()].filter((i) => DIZ[i].q === 'C' && pesoDe(DIZ[i].ws) === CRIME);
check(iHonesta.length === 1 && SOL.queimar.includes(iHonesta[0]), `a única tábua que concorda com a lisa (${iHonesta.map(nomeT).join(', ')}) tem de QUEIMAR: o boato verdadeiro sai`);
const comHonesta = quais().filter((t) => (t.m >> iHonesta[0]) & 1);
check(comHonesta.length === 0, `quem guarda o boato verdadeiro de pé não acha resposta nenhuma (${comHonesta.length}): a paridade da balança fecha todos os casos (PUZZLES.md)`);
const soMentiras = TENT.filter((t) => [...Array(N).keys()].every((i) => (t.m >> i) & 1 || !vale(i, PRE[ALL], CRIME, OPC)) && aceita(t.m, t.d));
check(soMentiras.length === 0, `o hábito do capítulo 1, «queimar só o que mente agora» (antes de qualquer fogo): nenhuma tentativa assim é aceita (${soMentiras.length})`);
const contaQ = quais({ contaQueimadas: true });
check(contaQ.length === 0, `«a tábua queimada continua contando na lei»: nenhuma resposta (${contaQ.length}): é preciso ver que a frase queimada sai da conta`);
const aFalso = quais({ acender: 'falso' });
const aVerd = quais({ acender: 'verdade' });
check(aFalso.length === 0 && aVerd.length !== 1, `«as frases ACENDER não mudam com o fogo» (sempre mentira: ${aFalso.length}; sempre verdade: ${aVerd.length}, a leitura não decide): é preciso ver que elas falam do próprio fogo`);
const semPeso = quais({ tabuasPesam: false });
check(semPeso.length === 0, `«as tábuas são só frases, não pesam» (só o CRIME e o dado na balança): nenhuma resposta (${semPeso.length})`);
const pelomenos = quais({ acender: 'pelomenos' });
check(pelomenos.length !== 1, `«ACENDER DOIS GRANDE» lido como «pelo menos duas»: ${pelomenos.length} respostas (a leitura não decide; a lei já ensinou que o número é exato)`);
const porPeso = quais({ acender: 'peso' });
check(porPeso.length !== 1, `«ACENDER DOIS GRANDE» lido como o PESO queimado (4, e não duas tábuas): ${porPeso.length} respostas (a leitura não decide)`);
const cNome = pesoDe(LISA.slice(2, -1), true);
const nomePeso = quais({ c: cNome, nomeComoPeso: true });
check(nomePeso.length !== 1, `o número como peso («DOIS GRANDE» = 2, «QUATRO PEQUENO» = 4): o CRIME pesaria ${cNome} e sobram ${nomePeso.length} respostas (a leitura não decide)`);
const G3 = [...Array(N).keys()].filter((i) => DIZ[i].q === 'G' && DIZ[i].k > nG);
check(G3.every((i) => !TENT.some((t) => (t.m >> i) & 1 && vale(i, PRE[t.m], CRIME, OPC))), `${G3.map(nomeT).join(', ')} nunca é verdade: só há ${nG} tábuas GRANDES (quem lê as frases sem olhar as tábuas erra a conta)`);
// as pistas necessárias
const semLisa = [];
for (let c = 1; c <= 16; c++) if (c !== CRIME) for (const t of quais({ c })) semLisa.push({ ...t, c });
const porC = {};
for (const t of semLisa) porC[t.c] = (porC[t.c] || 0) + 1;
check(semLisa.length >= 30, `sem esfregar a lisa (o peso do CRIME de 1 a 16): ${semLisa.length + 1} respostas possíveis (${Object.entries(porC).map(([c, k]) => `CRIME ${c}: ${k}`).join(', ')}, e a certa): o giz é necessário`);
const semLei = quais({ lei: null });
check(semLei.length > 100, `sem a lei (só a balança, com o CRIME lido): ${semLei.length} tentativas assentam`);
const semBal = quais({ balanca: false });
check(semBal.length > 100, `sem a balança (só a lei): ${semBal.length} tentativas (o Peso é parte da dedução)`);
const dEsq = quais().filter((t) => t.d < 0);
info(`o dado na esquerda, com o CRIME: ${dEsq.length} respostas (a direita é a única)`);
// os chutes de padrão: cada classe (lado × tamanho) inteira ou nada
{
  const cls = {};
  for (let i = 0; i < N; i++) (cls[`${LADO[i]}${TAM[i]}`] ??= []).push(i);
  const grupos = Object.values(cls);
  const pads = [];
  for (let k = 0; k < 1 << grupos.length; k++) {
    let m = ALL;
    grupos.forEach((g, j) => {
      if ((k >> j) & 1) for (const i of g) m &= ~(1 << i);
    });
    for (const d of [-1, 1]) pads.push({ m, d });
  }
  check(!pads.some(ehSol), `os ${pads.length} chutes de padrão (cada grupo de tábuas iguais em tamanho e prato, queimado inteiro ou nada) não contêm a resposta; ${pads.filter((t) => aceita(t.m, t.d)).length} deles são aceitos`);
}

// ══ A SORTE E O CUSTO (L1) ══
console.log('\nA sorte (L1) e o custo de quem não pensa');
// o custo de uma tentativa: cada tábua queimada (mirar, arremessar, o dado volta) ~3 s; andar de uma bacia à outra ~4 s; posicionar o dado 1,5 s; a
// leitura da Casa, o ferrolho, o escuro e a mensagem ~5,5 s. A lisa esfregada fica lida (L3): esfregar entra no pensar, não em cada tentativa
const SEG_Q = 3;
const SEG_J = 4 + 1.5 + SALA.tempo.leitura + SALA.tempo.pesa + 2.5 + 1;
const custo = (t) => PRE[t.m].nb * SEG_Q + SEG_J;
const media = TENT.reduce((s, t) => s + custo(t), 0) / TENT.length;
const h = (s) => (s >= 3600 ? `${(s / 3600).toFixed(1)} h` : `${Math.round(s / 60)} min`);
const T_PENSAR = 20 * 60;
const p1 = TENT.length;
check(p1 >= 1000, `p1 = 1 em ${p1} (dez chutes: ${((1 - (1 - 1 / p1) ** 10) * 100).toFixed(2)} %)`);
info(`c (a montagem inteira): ${custo(full[0]).toFixed(0)} s a resposta, ${media.toFixed(0)} s na média; T acaso ~${h(((p1 + 1) / 2) * media)}`);
// o testador ideal que NÃO LÊ: conhece a máquina (os tamanhos, o dado 2, o CRIME com algum peso de 1 a 16) e não lê nenhuma frase nem a lisa. Toda
// tentativa que assenta para algum peso do CRIME é candidata; ele testa primeiro os pesos com menos tentativas (a chance de cada uma é maior)
let ideal = 0;
{
  const porPeso = new Map();
  for (const t of TENT) {
    const s = PRE[t.m];
    const c = s.R + (t.d > 0 ? DADO : 0) - s.L - (t.d < 0 ? DADO : 0);
    if (c >= 1 && c <= 16) porPeso.set(c, (porPeso.get(c) || 0) + 1);
  }
  const nc = porPeso.get(CRIME);
  for (const [, k] of porPeso) if (k < nc) ideal += k;
  ideal += (nc + 1) / 2;
  const tot = [...porPeso.values()].reduce((s, k) => s + k, 0);
  check(ideal * media >= 5 * T_PENSAR, `T ideal: o testador que não lê tem ${tot} candidatas; a certa vem por volta da ${Math.round(ideal)}ª (~${h(ideal * media)}), contra ~${T_PENSAR / 60} min de pensar (${((ideal * media) / T_PENSAR).toFixed(0)} vezes)`);
}
// quem pensa pela metade
{
  const bal = quais({ lei: null });
  const nb0 = PRE[solM].nb;
  const menos = bal.filter((t) => PRE[t.m].nb < nb0);
  const iguais = bal.filter((t) => PRE[t.m].nb === nb0);
  const mais = bal.filter((t) => PRE[t.m].nb > nb0);
  const soma = (ts) => ts.reduce((s, t) => s + custo(t), 0);
  const preg = menos.length + (iguais.length + 1) / 2;
  const gula = mais.length + (iguais.length + 1) / 2;
  const acaso = (bal.length + 1) / 2;
  const pior = Math.min(preg, gula, acaso);
  check(pior >= 100, `quem esfrega a lisa e IGNORA A LEI (só faz assentar): ${bal.length} tentativas assentam; ao acaso ~${acaso.toFixed(0)}, das que queimam menos para mais ~${preg.toFixed(0)} (~${h(soma(menos) + ((iguais.length + 1) / 2) * custo(full[0]))}), das que queimam mais ~${gula.toFixed(0)}`);
  info(`quem faz toda a lógica das frases e NÃO ESFREGA a lisa: ${semLisa.length + 1} respostas espalhadas por ${Object.keys(porC).length + 1} pesos do CRIME (~${((semLisa.length + 2) / 2).toFixed(0)} tentativas, ~${h(((semLisa.length + 2) / 2) * media)}) — o elo mais fraco é ele, e só depois de toda a dedução`);
  info(`quem acha a lei mas IGNORA A BALANÇA: ${semBal.length} tentativas, ~${((semBal.length + 1) / 2).toFixed(0)} (~${h(((semBal.length + 1) / 2) * media)})`);
  info(`quem acha que a queimada conta, ou que ACENDER não muda, ou que as tábuas não pesam: nenhuma resposta (preso até largar a ideia)`);
}
// L3: o estado inicial único
check(PRE[ALL].nb === 0, 'o começo (e o que a recusa repõe): as doze tábuas de pé, a balança travada no meio, o dado na mão; a lisa lida continua lida');

// ══ A GEOMETRIA (o motor de verdade) ══
console.log('\nA geometria (arremesso de Fogo 8,5 m/s, g 16, a mão do motor; posicionar a 3,2 m; giz a 4,5 m; olho a 1,6 m; 200 linhas em 66° no celular)');
const FOGO = { speed: 8.5, g: 16, e: 0.5 };
const R = 0.22;
const EYE = 1.6;
const PLACE_RANGE = 3.2;
const CHALK_RANGE = 4.5;
const PX = (tam, dist) => ((tam / dist) * (180 / Math.PI) * 200) / 66;
const S = SALA.sala;
const RH = S.TETO;
const BA = SALA.balanca;
const MO = SALA.moldura;
const LI = SALA.lisa;
const FI = SALA.filas;
const DG = FI.degrau;
const PDR = SALA.pedra;
const panX = (lado) => BA.x + lado * BA.arm;
const box = (x0, x1, y0, y1, z0, z1) => ({ x0, x1, y0, y1, z0, z1 });
const TB = FR.map((f) => {
  const T = SALA.tam[f.tam];
  const x = panX(f.lado) + FI.x[f.col];
  const z = BA.z + FI.z[f.fila];
  const y0 = BA.panY + (f.fila ? DG.h : 0);
  return { x, z, y0, w: T.w, h: T.h, e: T.e, c: { x, y: y0 + T.h / 2, z } };
});
const tbBox = (t) => box(t.x - t.w / 2, t.x + t.w / 2, t.y0, t.y0 + t.h, t.z - t.e / 2, t.z + t.e / 2);
const pedraBox = (() => {
  const x = panX(PDR.lado) + PDR.x;
  const z = BA.z + PDR.z;
  return box(x - PDR.w / 2, x + PDR.w / 2, BA.panY - 0.02, BA.panY + PDR.h, z - PDR.d / 2, z + PDR.d / 2);
})();
const degraus = [-1, 1].map((sd) => box(panX(sd) - DG.x, panX(sd) + DG.x, BA.panY - 0.02, BA.panY + DG.h, BA.z + DG.z0, BA.z + DG.z1));
// as caixas do dado (as de pesoRoberval.ts e as da sala)
const BOXES = (() => {
  const X = BA.x;
  const Z = BA.z;
  const A = BA.arm;
  const PR = BA.panR;
  const PY = BA.panY;
  const UP = PY - 0.2;
  const LO = UP - 0.3;
  const STOP_H = LO - 0.04 - A * Math.sin(BA.thmax) - 0.004;
  const POST_TOP = BA.cartela - 0.17;
  const out = [
    box(X - 0.56, X + 0.56, 0, 0.06, Z - 0.44, Z + 0.44),
    box(X - 0.4, X + 0.4, 0, 0.14, Z - 0.31, Z + 0.31),
    box(X - 0.11, X + 0.11, 0, POST_TOP, Z - 0.11, Z + 0.11),
    box(X - 0.38, X + 0.38, POST_TOP, BA.cartela + 0.22, Z - 0.05, Z + 0.09),
    box(X - 0.03, X + 0.03, UP - 0.06, UP + 0.06, Z + 0.11, Z + 0.25),
    box(X - 0.115, X + 0.115, BA.cartela - 0.095, BA.cartela + 0.405, Z - 0.25, Z - 0.095),
  ];
  for (const sd of [-1, 1]) {
    out.push(box(X + sd * A - 0.11, X + sd * A + 0.11, 0, STOP_H, Z - 0.15, Z + 0.15));
    out.push(box(X + sd * A - PR, X + sd * A + PR, PY - 0.14, PY, Z - PR, Z + PR));
    out.push(box(X + sd * A - PR, X + sd * A + PR, PY, PY + 0.04, Z + PR - 0.03, Z + PR + 0.05));
  }
  out.push(box(MO.x - MO.w / 2, MO.x + MO.w / 2, 0, MO.h + 0.08, MO.z - MO.d, MO.z));
  const lx1 = Math.min(LI.x + LI.w_ / 2 + 0.12, MO.x - MO.w / 2 - 0.08);
  out.push(box(LI.x - LI.w_ / 2 - 0.12, lx1, 0, 2.18, MO.z - MO.d, MO.z));
  out.push(...degraus, pedraBox);
  return out;
})();
const d2box = (b, x, y, z) => (x - Math.min(b.x1, Math.max(b.x0, x))) ** 2 + (y - Math.min(b.y1, Math.max(b.y0, y))) ** 2 + (z - Math.min(b.z1, Math.max(b.z0, z))) ** 2;
function collide(b, P, V, e) {
  const cx0 = Math.min(b.x1, Math.max(b.x0, P[0])), cy0 = Math.min(b.y1, Math.max(b.y0, P[1])), cz0 = Math.min(b.z1, Math.max(b.z0, P[2]));
  let nx = P[0] - cx0, ny = P[1] - cy0, nz = P[2] - cz0;
  const dd = nx * nx + ny * ny + nz * nz;
  if (dd >= R * R) return;
  let pen;
  if (dd > 1e-10) {
    const d = Math.sqrt(dd);
    nx /= d; ny /= d; nz /= d;
    pen = R - d;
  } else {
    const o = [[P[0] - b.x0, -1, 0, 0], [b.x1 - P[0], 1, 0, 0], [P[1] - b.y0, 0, -1, 0], [b.y1 - P[1], 0, 1, 0], [P[2] - b.z0, 0, 0, -1], [b.z1 - P[2], 0, 0, 1]].sort((u, v) => u[0] - v[0])[0];
    [, nx, ny, nz] = o;
    pen = o[0] + R;
  }
  P[0] += nx * pen; P[1] += ny * pen; P[2] += nz * pen;
  const vn = V[0] * nx + V[1] * ny + V[2] * nz;
  if (vn < 0) { V[0] -= (1 + e) * vn * nx; V[1] -= (1 + e) * vn * ny; V[2] -= (1 + e) * vn * nz; }
}
// a zona do Fogo (a de c2arquivo.ts, `inZone`): a caixa da tábua com folga
const naZona = (t, x, y, z) => {
  const m = SALA.queima.folga + R * 0.5;
  return x > t.x - t.w / 2 - m && x < t.x + t.w / 2 + m && y > t.y0 - m && y < t.y0 + t.h + m && z > t.z - t.e / 2 - m && z < t.z + t.e / 2 + m;
};
// um arremesso de Fogo do olho (ex, ez), com a mira na tábua alvo (fireAim devolve o meio dela; a trava `lock` só deixa ela queimar; as outras
// tábuas de pé são caixas em que o dado bate): a mão do motor, o arco baixo, a ajuda de mira (0,5 m no PC, 0,75 no celular), passos de 1/120 s
function voaFogo(ex, ez, alvo, assist = 0.5) {
  const ey = EYE;
  const c = TB[alvo].c;
  const caixas = [...BOXES, ...TB.filter((_, j) => j !== alvo).map(tbBox)];
  const dx = c.x - ex, dy = c.y - ey, dz = c.z - ez, L = Math.hypot(dx, dy, dz);
  const fx = dx / L, fy = dy / L, fz = dz / L;
  const hl = Math.hypot(fx, fz) || 1;
  const rx = -fz / hl, rz = fx / hl;
  let hx = ex + 0.6 * fx + 0.3 * rx, hy = ey - 0.26, hz = ez + 0.6 * fz + 0.3 * rz;
  {
    let free = 0;
    for (let k = 1; k <= 12; k++) {
      const u = k / 12;
      if (caixas.some((b) => d2box(b, ex + (hx - ex) * u, ey + (hy - ey) * u, ez + (hz - ez) * u) < R * R)) break;
      free = u;
    }
    if (free < 1) { hx = ex + (hx - ex) * free; hy = ey + (hy - ey) * free; hz = ez + (hz - ez) * free; }
  }
  const X = Math.hypot(c.x - hx, c.z - hz);
  if (X < 0.05) return false;
  const v2 = FOGO.speed ** 2, g = FOGO.g;
  const disc = v2 * v2 - g * (g * X * X + 2 * (c.y - hy) * v2);
  if (disc < 0) return false;
  const th = Math.atan((v2 - Math.sqrt(disc)) / (g * X));
  const vh = FOGO.speed * Math.cos(th);
  const P = [hx, hy, hz], V = [((c.x - hx) / X) * vh, FOGO.speed * Math.sin(th), ((c.z - hz) / X) * vh];
  const dt = 1 / 120;
  for (let i = 0; i < 480; i++) {
    if (i % 2 === 0) {
      const nx = c.x - P[0], ny = c.y - P[1], nz = c.z - P[2];
      const nd = Math.hypot(nx, ny, nz);
      if (nd < assist && nd > 0.02 && nx * V[0] + ny * V[1] + nz * V[2] > 0) {
        const sp = Math.max(5, Math.hypot(V[0], V[1], V[2])) / nd, k = 1 - Math.exp(-2 * dt * 14);
        V[0] += (nx * sp - V[0]) * k; V[1] += (ny * sp - V[1]) * k; V[2] += (nz * sp - V[2]) * k;
      }
    }
    V[1] -= g * dt;
    P[0] += V[0] * dt; P[1] += V[1] * dt; P[2] += V[2] * dt;
    if (P[1] < R) { P[1] = R; if (V[1] < 0) V[1] = -V[1] * FOGO.e; V[0] *= 0.98; V[2] *= 0.98; }
    if (P[1] > RH - R) { P[1] = RH - R; if (V[1] > 0) V[1] = -V[1] * FOGO.e; }
    if (P[0] < -S.RX + R) { P[0] = -S.RX + R; V[0] = Math.abs(V[0]) * FOGO.e; } else if (P[0] > S.RX - R) { P[0] = S.RX - R; V[0] = -Math.abs(V[0]) * FOGO.e; }
    if (P[2] < S.Z0 + R) { P[2] = S.Z0 + R; V[2] = Math.abs(V[2]) * FOGO.e; } else if (P[2] > S.Z1 - R) { P[2] = S.Z1 - R; V[2] = -Math.abs(V[2]) * FOGO.e; }
    if (naZona(TB[alvo], P[0], P[1], P[2])) return true;
    for (const b of caixas) collide(b, P, V, FOGO.e);
    if (P[1] <= R + 0.01 && Math.hypot(V[0], V[1], V[2]) < 0.45) return false;
  }
  return false;
}
// (1) as tábuas, a pedra e o lugar do dado cabem nas bacias, sem encostar
{
  const PR = BA.panR - 0.03;
  const dentro = (b, sd) => [[b.x0, b.z0], [b.x0, b.z1], [b.x1, b.z0], [b.x1, b.z1]].every(([x, z]) => Math.hypot(x - panX(sd), z - BA.z) < PR);
  check(TB.every((t, i) => dentro(tbBox(t), LADO[i])) && degraus.every((b, k) => dentro(b, k ? 1 : -1)) && dentro(pedraBox, PDR.lado), `as tábuas, os degraus e o CRIME cabem nas bacias (raio ${BA.panR} m)`);
  const sob = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0 && a.y0 < b.y1 && a.y1 > b.y0;
  const tbs = TB.map(tbBox);
  let livres = true;
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (sob(tbs[i], tbs[j])) livres = false;
  const gapX = Math.min(...TB.flatMap((t, i) => TB.filter((u, j) => j > i && LADO[i] === LADO[j] && FR[i].fila === FR[j].fila).map((u) => Math.abs(t.x - u.x) - (t.w + u.w) / 2)));
  check(livres && gapX >= 0.04, `nenhuma tábua encosta noutra (na mesma fila sobram ${(gapX * 100).toFixed(0)} cm), e as de trás ficam em cima do degrau (${DG.h} m)`);
  const dz = BA.z + SALA.dado_z;
  const dado = (sd) => box(panX(sd) - R, panX(sd) + R, BA.panY, BA.panY + 2 * R, dz - R, dz + R);
  check([-1, 1].every((sd) => !sob(dado(sd), pedraBox) && !degraus.some((b) => sob(dado(sd), b)) && !tbs.some((b) => sob(dado(sd), b))) && [-1, 1].every((sd) => dentro(dado(sd), sd)), `o dado posicionado (o encaixe em z ${SALA.dado_z} do meio da bacia, atrás da estante) não encosta no CRIME, no degrau nem nas tábuas`);
  check(BA.arm - BA.panR >= 0.5, `entre as bacias sobram ${(2 * (BA.arm - BA.panR)).toFixed(2)} m para o poste e a cartela (76 cm)`);
}
// (2) o que se lê de onde: de pé na frente de cada bacia (a frente que o jogador alcança), as duas filas e o rótulo do CRIME
const ZF = BA.z + BA.panR + 0.08 + 0.3;
{
  let pior = Infinity, piorTxt = '';
  let vista = true;
  for (let i = 0; i < N; i++) {
    const t = TB[i];
    const ex = panX(LADO[i]) + FI.x[FR[i].col] * 0.5; // (de pé na frente da bacia, um pouco para o lado da tábua)
    const d = Math.hypot(t.x - ex, t.c.y - EYE, t.z + t.e / 2 - ZF);
    const px = PX(FI.size, d);
    if (px < pior) { pior = px; piorTxt = `${IDX(i)} a ${d.toFixed(2)} m`; }
    // a de trás: a linha do olho até o pé da frase passa por cima da tábua da frente
    if (FR[i].fila === 1) {
      const fr = TB.find((u, j) => LADO[j] === LADO[i] && FR[j].fila === 0 && FR[j].col === FR[i].col);
      const yb = t.c.y - FI.size / 2;
      const zb = t.z + t.e / 2;
      const yAt = EYE + ((yb - EYE) * (ZF - (fr.z + fr.e / 2))) / (ZF - zb);
      if (yAt < fr.y0 + fr.h + 0.01) vista = false;
    }
    const w = FR[i].w.length;
    if (1.29 * FI.size * w + 0.55 * FI.size * (w - 1) > t.w - 0.03) vista = false;
  }
  check(pior >= 8, `as frases das tábuas (${(FI.size * 100).toFixed(0)} cm de símbolo), de pé na frente da bacia: ${pior.toFixed(1)} px no celular na pior (${piorTxt}; o mínimo é 8)`);
  check(vista, 'cada frase cabe na sua tábua, e as de trás se leem inteiras por cima das da frente');
  const pz = BA.z + PDR.z + PDR.d / 2;
  const py = BA.panY + PDR.h - 0.16 - PDR.size / 2;
  const back = TB.filter((_, j) => LADO[j] === PDR.lado && FR[j].fila === 1);
  const topo = Math.max(...back.map((t) => t.y0 + t.h));
  const yAt = EYE + ((py - EYE) * (ZF - back[0].z)) / (ZF - pz);
  check(yAt > topo + 0.02, `o rótulo CRIME, no alto da pedra, se vê por cima das tábuas de trás (a linha passa ${(yAt - topo).toFixed(2)} m acima delas) e se lê a ${PX(PDR.size, Math.hypot(ZF - pz, EYE - py)).toFixed(1)} px`);
  const dM = Math.hypot(MO.z - SALA.leitura[1], MO.lei - EYE);
  check(PX(MO.leiSize, dM) >= 8, `a lei na moldura, do lugar de leitura: ${PX(MO.leiSize, dM).toFixed(1)} px no celular (a ${dM.toFixed(2)} m)`);
}
// (3) o Fogo, com arremessos do motor: de onde se queima cada tábua (uma grade de 25 cm na frente da balança, onde o jogador pode ficar)
const CELLS = [];
for (let x = -S.RX + 0.5; x <= 5.8; x += 0.25) for (let z = ZF; z <= S.Z1 - 0.6; z += 0.25) CELLS.push([+x.toFixed(2), +z.toFixed(2)]);
{
  const t0 = Date.now();
  const porT = TB.map((_, i) => CELLS.filter(([x, z]) => voaFogo(x, z, i)));
  const cel = TB.map((_, i) => CELLS.filter(([x, z]) => voaFogo(x, z, i, 0.75)).length);
  const daFrente = TB.map((_, i) => [-0.6, 0, 0.6].some((ox) => [0, 0.5, 1].some((oz) => voaFogo(panX(LADO[i]) + ox, ZF + oz, i))));
  porT.forEach((cs, i) => check(cs.length >= 40 && daFrente[i], `${IDX(i)} (${TAM[i] === 'G' ? 'GRANDE' : 'pequena'}, ${FR[i].fila ? 'atrás' : 'na frente'}): queima de ${cs.length} de ${CELLS.length} lugares (no celular, com a ajuda de 0,75 m, ${cel[i]}), e de pé na frente da bacia dela`));
  console.log(`    (${CELLS.length * TB.length * 2} arremessos simulados em ${((Date.now() - t0) / 1000).toFixed(1)} s; a trava da mira só deixa queimar a tábua mirada: bater noutra no caminho não a queima)`);
}
// (4) posicionar o dado de Peso em cada bacia, de pé na frente dela (o encaixe leva o dado para trás da estante)
{
  const ds = [-1, 1].map(() => Math.hypot(ZF - (BA.z + SALA.dado_z), EYE - BA.panY));
  check(ds.every((d) => d < PLACE_RANGE), `posicionar na bacia, de pé na frente dela: ${ds.map((d) => d.toFixed(2)).join(' e ')} m até o encaixe (menos de ${PLACE_RANGE})`);
}
// (5) o giz: a lisa se esfrega de onde se lê, por cima da bacia da esquerda; o ensino perto da entrada
console.log('\nO giz que LÊ');
const seg = (a, b, bx) => {
  let t0 = 0, t1 = 1;
  for (const [k, lo, hi] of [[0, bx.x0, bx.x1], [1, bx.y0, bx.y1], [2, bx.z0, bx.z1]]) {
    const d = b[k] - a[k];
    if (Math.abs(d) < 1e-9) { if (a[k] < lo || a[k] > hi) return false; continue; }
    let u0 = (lo - a[k]) / d, u1 = (hi - a[k]) / d;
    if (u0 > u1) [u0, u1] = [u1, u0];
    t0 = Math.max(t0, u0); t1 = Math.min(t1, u1);
    if (t0 > t1) return false;
  }
  return true;
};
{
  const spot = [LI.x + 0.9, ZF + 0.3];
  const dl = Math.hypot(LI.x - spot[0], LI.y - EYE, MO.z - spot[1]);
  const pxl = PX(LI.size, dl);
  check(dl <= CHALK_RANGE - 0.5 && pxl >= 8, `a lisa, de pé na frente da bacia da esquerda (${spot.map((v) => v.toFixed(1)).join(', ')}): ${dl.toFixed(2)} m do olho (o giz risca até ${CHALK_RANGE}), e lida depois a ${pxl.toFixed(1)} px no celular`);
  const occ = [...TB.map(tbBox), pedraBox, ...degraus];
  const cantos = [[LI.x - LI.w_ / 2 + 0.1, LI.y - LI.h_ / 2 + 0.05], [LI.x + LI.w_ / 2 - 0.1, LI.y - LI.h_ / 2 + 0.05], [LI.x, LI.y]];
  const livre = cantos.every(([x, y]) => !occ.some((b) => seg([spot[0], EYE, spot[1]], [x, y, MO.z + 0.03], b)));
  check(livre, 'o giz chega na lisa inteira por cima da bacia (nem o CRIME nem as tábuas ficam na frente)');
  check(LI.w_ >= 1.29 * LI.size * LI.w.length + 0.55 * LI.size * (LI.w.length - 1) + 0.1, `a frase inteira cabe na tábua lisa (${(1.29 * LI.size * LI.w.length + 0.55 * LI.size * (LI.w.length - 1)).toFixed(2)} m numa tábua de ${LI.w_})`);
  const EN = SALA.ensino;
  const ES = SALA.estante;
  const TBS = SALA.tabuas;
  const ty = ES.tabua + TBS.h / 2;
  const ang = (Math.atan2(ES.x, S.Z1 - 0.8 - EN.z) * 180) / Math.PI;
  const dRub = Math.hypot(1.2, ty - EYE);
  const pxE = PX(TBS.size * 1.1, dRub);
  check(ang < 70 && EN.z > TBS.zs[0] && dRub < CHALK_RANGE && pxE >= 8, `a tábua do ensino (meio esfregada por alguém: ${EN.pre} de 4 palavras à mostra) é a 1ª da estante da direita, a ${ang.toFixed(0)}° do olhar de quem entra; de pé a 1,2 m dela o giz a alcança e as palavras se leem a ${pxE.toFixed(1)} px`);
  const longe = Math.min(...[-1, 1].map((sd) => Math.hypot(ES.x - panX(sd), EN.z - BA.z) - BA.panR));
  check(longe > 3, `ela fica a ${longe.toFixed(1)} m da balança: o ensino não é parte do puzzle`);
}
// (6) a história: a tábua mais velha, de frente para quem entra, sem nada na frente; as tábuas da estante longe do puzzle
console.log('\nA história (textos.md §3)');
{
  const CR = SALA.crime;
  const occ = [...BOXES, ...TB.map(tbBox)];
  const olho = [0, EYE, S.Z1 - 0.8];
  const alvos = [[CR.x, CR.y, CR.z + 0.09], [CR.x, CR.ped + CR.h - 0.36, CR.z + 0.09]];
  const livre = alvos.every((t) => !occ.some((b) => seg(olho, t, b)));
  const dCR = Math.hypot(CR.x - olho[0], CR.z - olho[2]);
  check(livre, `da entrada, a tábua mais velha (o achado de CRIME) se vê inteira, sem nada na frente, a ${dCR.toFixed(1)} m`);
  check(PX(CR.size, 2.5) >= 8, `«CRIME IGUAL MENTIR CONFIRMADO» se lê de perto (${PX(CR.size, 2.5).toFixed(1)} px a 2,5 m)`);
  const dPuz = Math.min(...[-1, 1].map((sd) => Math.hypot(CR.x - panX(sd), CR.z - BA.z) - BA.panR), Math.hypot(CR.x - (MO.x + MO.w / 2), CR.z - MO.z));
  check(dPuz > 2.5, `ela fica a ${dPuz.toFixed(1)} m da balança e da moldura (nunca é pista)`);
  const ES = SALA.estante;
  const dT = Math.min(...SALA.tabuas.zs.map((z) => Math.min(...[-1, 1].map((sd) => Math.hypot(ES.x - panX(sd), z - BA.z) - BA.panR))));
  check(dT > 3, `as tábuas legíveis da estante (a linha 1 com CONFIRMADO) ficam a ${dT.toFixed(1)} m da balança`);
}
// (7) o segredo da p23: o soquete frio na ponta da estante da ala escura
console.log('\nO segredo da p23 (opcional; camada 1: notar)');
{
  const P = SALA.p23;
  const dPuz = Math.min(...[-1, 1].map((sd) => Math.hypot(P.x - panX(sd), P.z - BA.z) - BA.panR), Math.hypot(P.x - LI.x, P.z - MO.z));
  check(dPuz > 2.5, `o soquete fica a ${dPuz.toFixed(1)} m das bacias e da lisa: acendê-lo não mexe no puzzle (ele não é tábua: as frases ACENDER contam só tábuas)`);
  const dPos = Math.hypot(0.6, P.y + 0.1 - EYE, 0.6);
  check(dPos < PLACE_RANGE, `de pé ao lado dele, o dado de Fogo se posiciona no soquete (${dPos.toFixed(2)} m de mira)`);
  const [ax0, ax1, az0, az1] = P.ala;
  const dAla = Math.hypot((ax0 + ax1) / 2 - LI.x, (az0 + az1) / 2 - MO.z);
  check(dAla > 3.5, `a lamparina da ala acende a ${dAla.toFixed(1)} m da lisa e da moldura (a luz do segredo não cai no puzzle)`);
  check(Math.abs(az1 - SALA.porta.z) > 2.5, `a ponta da ala fica a ${Math.abs(az1 - SALA.porta.z).toFixed(1)} m da porta, na mesma parede (o caminho até a porta é livre)`);
}

console.log(fail ? '\nFALHOU' : '\nOK: O Arquivo Alto tem uma resposta só entre 8192; a lisa (o giz), a lei, a balança e o fogo que tira a frase da conta são necessários; os hábitos fecham; a sorte é ínfima; tudo se alcança e se lê.');
process.exit(fail ? 1 : 0);
