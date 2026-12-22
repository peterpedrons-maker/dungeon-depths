// Verifica «O Fio Pesado» (capítulo 2, sala 16, nível 9; docs/cap2/puzzles.md, ficha s16, 2ª rodada; DESIGN.md §143; a sala:
// src/scene/rooms/c2fiopesado.ts, que guarda a rede e a geometria num bloco `const SALA = {...}; // fim da SALA` que este verificador LÊ do
// arquivo: os dois não se separam). Uso: node tools/verify_c2_fio_pesado.mjs
//
// Fogo + Peso + giz. O chão do Fio de Fogo e das Gangorras (s6) de novo: nove braseiros em grade (casas 0..8, linha a linha; a linha 0 é a do
// FUNDO, a da porta; a coluna 0 é a da esquerda de quem olha para lá), canaletas de óleo que descem num sentido só e GANGORRAS (pesoGangorra.ts:
// o óleo e o fogo descem para a ponta baixa; a IGUAL fica como o dado a deixou; a que PENDE, com uma pedra presa numa ponta, volta quando o dado
// sai; o fogo que chega a uma calha que desce PARA ele, ou que está virando, queima a poça ali e não sobe). Mais dois braseiros de PAREDE, fora
// da grade, em prateleiras de pedra: F (à esquerda) e G (à direita), cada um com duas canaletas LONGAS que descem a parede em zigue-zague e
// atravessam o chão até uma casa (F: o 3 e o 6; G: o 2 e o 5). O fogo leva `t` (6,5 s; 4 s na F→6) para descer cada uma; nas da grade, `corre` (0,8 s).
// A porta: «ACENDER DOIS» (duas ignições; os soquetes contam) e o glifo ESCREVER grande sobre o arco (os pontos 2, 3 e 6 e uma linha só, 2-6,
// que passa por cima do braseiro do meio sem tocá-lo), com a CÓPIA ao lado. A Casa lê 2 s depois de o fogo parar, com as duas ignições feitas:
// pontos = braseiros acesos DA GRADE; linhas = canaletas e calhas da grade por onde o fogo correu + riscos de giz no chão entre dois braseiros (a
// regra da Lousa de Giz, s13). O que fica fora da grade (F, G e as canaletas de parede) não é lido.
//
// O que se deduz: (1) a linha de ESCREVER passa pelo 4, que fica apagado: fogo nenhum a risca (o fogo que corre acende a ponta), é do giz; então
// o fogo não pode correr em NENHUMA canaleta da grade; (2) três pontos com duas ignições e sem linha entre eles: um braseiro de parede acende dois
// de uma vez, por fora; F dá o 3 e o 6; G daria o 2 e o 5 (o 5 sobra): o 2 é aceso direto; (3) toda saída de óleo dos três pontos tem de descer
// PARA eles: virar a 2-1 e a 6-7; a 2-5 já está (virá-la é a isca do «virar tudo»); (4) a 3-4 PENDE para o 4 (a pedra presa): no sentido dela o
// 3 vaza, e virada ela não fica. É a lição da s6 virada do avesso: lá, segurar a que pende depois de acender não dava tempo (e a resposta usava o
// sentido dela); aqui o fogo de F leva 6,5 s descendo a parede, à vista, e o MESMO dado que acendeu chega a pesar na ponta do 3 antes do fogo.
import { readFileSync, readdirSync } from 'node:fs';

const SRC = readFileSync(new URL('../src/scene/rooms/c2fiopesado.ts', import.meta.url), 'utf8');
// o motor: scene.ts e os módulos dele em engine/ (DESIGN.md §145–146; a física e o posicionar do dado moram em engine/die.ts). Nos módulos, o
// estado do createScene chega pelo contexto (`cx.animT`...): tira-se o `cx.` para ler o texto como era no scene.ts (o molde do verify_c2_gangorras)
const SCENE = [
  readFileSync(new URL('../src/scene/scene.ts', import.meta.url), 'utf8'),
  ...readdirSync(new URL('../src/scene/engine/', import.meta.url)).filter((f) => f.endsWith('.ts')).sort().map((f) => readFileSync(new URL(`../src/scene/engine/${f}`, import.meta.url), 'utf8')),
].join('\n').replace(/\bcx\./g, '');
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const WORDS = Object.fromEntries((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => [w.id, w]));

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);

// ── a sala (o bloco SALA) e o motor (scene.ts e engine/) ──
const mm = SRC.match(/const SALA = (\{[\s\S]*?\});\s*\/\/ fim da SALA/);
if (!mm) {
  console.log('✗ não achei o bloco `const SALA = {...}; // fim da SALA` em c2fiopesado.ts\n\nFALHOU');
  process.exit(1);
}
const SALA = JSON.parse(mm[1]);
const num = (re, nome) => {
  const x = SCENE.match(re);
  if (!x) {
    console.log(`✗ não achei ${nome} no motor (scene.ts e engine/)`);
    fail = true;
    return NaN;
  }
  return +x[1];
};
const PLACE_ANIM = num(/dieState === 'placing' && !altar[^)]*\) \{\s*animT \+= dt \/ ([\d.]+)/, 'a animação do posicionar');
const REST_T = num(/if \(restTimer > ([\d.]+)\) \{/, 'o tempo de repouso do dado');
const PLACE_RANGE = num(/const PLACE_RANGE = ([\d.]+)/, 'PLACE_RANGE');
const R = num(/const R = ([\d.]+);\s*let dieRoll/, 'o raio do dado');
const EYE = num(/const EYE = ([\d.]+)/, 'a altura do olho');
const BURN_AGAIN = num(/const BURN_AGAIN = ([\d.]+)/, 'a cena curta do dado queimando');
const FOGO = (() => {
  const x = SCENE.match(/3: \{ speed: ([\d.]+), up: ([\d.]+), g: ([\d.]+)/);
  return x ? { speed: +x[1], up: +x[2], g: +x[3] } : (fail = true, { speed: NaN, up: NaN, g: NaN });
})();

const { X, Z0, Z1, TETO } = SALA.sala;
const P = SALA.passo;
const F = SALA.parede.find((w) => w.id === 'F');
const G = SALA.parede.find((w) => w.id === 'G');
const NF = F.n;
const NG = G.n;
const NOME = (i) => (i === NF ? 'F' : i === NG ? 'G' : String(i));
const cell = (i) => [((i % 3) - 1) * P, SALA.zc + (Math.floor(i / 3) - 1) * P];
const ln = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
const GANG = SALA.gang;
const PEND = GANG.findIndex((s) => s.t === 'PENDE');
const IGUAIS = GANG.map((_, k) => k).filter((k) => GANG[k].t === 'IGUAL');
const outra = (s, x) => (s.e[0] === x ? s.e[1] : s.e[0]);
const PN = outra(GANG[PEND], GANG[PEND].baixa); // (a ponta da que pende que tem de ficar acesa: a sem a pedra)
const PS = GANG[PEND].baixa; // (a da pedra)
const LONGAS = SALA.parede.flatMap((w) => w.canais.map((c) => ({ de: w.n, para: c.para, t: c.t, pts: c.pts, w })));

// ── o alvo: ESCREVER, lido do léxico ──
const gl = WORDS[SALA.alvo]?.g;
const ALVO_P = [...new Set([...(gl?.p ?? []), ...(gl?.l ?? []).flat()])].sort((a, b) => a - b);
const RC = (i) => [i % 3, Math.floor(i / 3)];
const unitGaps = (a, b) => {
  const [ca, ra] = RC(a);
  const [cb, rb] = RC(b);
  const n = Math.max(Math.abs(cb - ca), Math.abs(rb - ra));
  const out = [];
  for (let s = 0; s < n; s++) {
    const p = ca + ((cb - ca) / n) * s + 3 * (ra + ((rb - ra) / n) * s);
    const q = ca + ((cb - ca) / n) * (s + 1) + 3 * (ra + ((rb - ra) / n) * (s + 1));
    out.push(ln(p, q));
  }
  return out;
};
const ALVO_GAPS = (gl?.l ?? []).flatMap(([a, b]) => unitGaps(a, b)).sort();
console.log('── o alvo ──');
check(ALVO_P.join() === '2,3,6' && ALVO_GAPS.join() === '2-4,4-6', `ESCREVER no léxico: os pontos ${ALVO_P.join(', ')} e a linha ${(gl?.l ?? []).map(([a, b]) => `${a}-${b}`).join()} (os vãos ${ALVO_GAPS.join(' e ')}, por cima do 4, que não é ponto)`);

// ══ O MOTOR DO FOGO (a FireGrid de firegrid.ts, com o tempo de cada canaleta, e o `onLit` das gangorras), por eventos ══
// `st[k]` = o estado da gangorra k quando o fogo chega a ela: a casa da ponta BAIXA (assentada), ou 'x' (virando: o dado acabou de pousar nela;
// a calha não leva fogo de nenhum lado). `igns` = [[casa, hora], ...] (a hora no relógio do fogo, que para durante a cena do dado queimando).
// Devolve a hora em que cada casa pegou, as canaletas que queimaram e as calhas gastas; null se a ignição pediu um braseiro já aceso.
const motor = (st, igns) => {
  const E = [];
  SALA.fixas.forEach(([a, b]) => E.push({ id: ln(a, b), a, b, T: SALA.corre, g: -1 }));
  LONGAS.forEach((c) => E.push({ id: `${NOME(c.de)}>${c.para}`, a: c.de, b: c.para, T: c.t, g: -1 }));
  GANG.forEach((s, k) => {
    const low = st[k];
    if (low === 'x') E.push({ id: ln(...s.e), a: s.e[0], b: s.e[1], T: SALA.corre, g: k, x: true });
    else E.push({ id: ln(...s.e), a: outra(s, low), b: low, T: SALA.corre, g: k });
  });
  const lit = new Map();
  const burnt = new Set();
  const cut = new Set();
  const running = new Set();
  const q = []; // corridas: { t, e }
  const ignite = (i, t) => {
    if (lit.has(i)) return;
    lit.set(i, t);
    for (const e of E) {
      if (e.g < 0 || (e.a !== i && e.b !== i) || burnt.has(e.id) || cut.has(e.id) || running.has(e.id)) continue;
      if (!e.x && e.a === i) continue; // (esta leva o fogo dali)
      cut.add(e.id); // (desce PARA ele, ou está virando: a poça queima ali e a calha se gasta)
    }
    for (const e of E) {
      if (e.a !== i || burnt.has(e.id) || cut.has(e.id) || running.has(e.id)) continue;
      running.add(e.id);
      q.push({ t: t + e.T, e });
    }
  };
  const pend = [...igns].sort((a, b) => a[1] - b[1]);
  for (let guard = 0; guard < 1000; guard++) {
    q.sort((a, b) => a.t - b.t);
    const nextRun = q[0]?.t ?? Infinity;
    const nextIgn = pend[0]?.[1] ?? Infinity;
    if (nextRun === Infinity && nextIgn === Infinity) break;
    if (nextIgn <= nextRun) {
      const [i, t] = pend.shift();
      if (lit.has(i)) return null; // (o braseiro já pegou: não há o que acender)
      ignite(i, t);
    } else {
      const { t, e } = q.shift();
      running.delete(e.id);
      burnt.add(e.id);
      ignite(e.b, t);
    }
  }
  const grade = [...lit.keys()].filter((i) => i < 9).sort((a, b) => a - b);
  const linhas = [...burnt].filter((id) => /^\d-\d$/.test(id)).sort();
  return { lit, grade, linhas, cut };
};
const ESCREVE = (r) => r && r.grade.join() === ALVO_P.join() && r.linhas.length === 0;

// ── os tempos de quem joga ──
// T_FAST: o mais depressa que o dado volta a pesar numa calha depois de chegar à mão (uma tecla para a face; arremessado de perto, ~0,1 s de voo;
// o dado só pesa em repouso). É MUITO menos do que alguém consegue: serve para a prova de unicidade ser folgada.
// T_HUMANO: quem já está no lugar, com a mira na calha: reagir, trocar de face (tecla 2 ou o GIRAR), mirar, posicionar e o dado assentar; e
// T_LENTO, a mesma coisa sem pressa (celular, primeira vez). A janela tem de caber o lento com folga.
const T_FAST = Math.min(PLACE_ANIM, 0.1) + REST_T;
const T_HUMANO = 0.5 + 0.4 + 0.8 + PLACE_ANIM + REST_T;
const T_LENTO = T_HUMANO * 1.6;

// ══ A PROVA: todas as montagens, ignições e horas ══
// Cada gangorra pode estar, quando o fogo chega a ela: com a ponta baixa de um lado ou do outro, ou VIRANDO ('x'). O que se monta ANTES de
// acender: as IGUAL para qualquer lado; a que PENDE só no sentido da pedra. Tudo mais (a que pende segura, uma calha virando) só depois de uma
// ignição: o dado tem de estar na mão para acender. A prova PERMITE ao jogador mudar, depois da 1ª ignição, QUALQUER calha cujo fogo chegue
// pelo menos T_FAST depois dela, e todas ao mesmo tempo: é mais do que um dado só faz. Mesmo assim, uma resposta só.
const ESTADOS = (k) => [GANG[k].e[0], GANG[k].e[1], 'x'];
const preOk = (k, v) => (GANG[k].t === 'IGUAL' ? v !== 'x' : v === GANG[k].baixa);
const todosEstados = (() => {
  const out = [];
  const rec = (k, acc) => {
    if (k === GANG.length) return out.push(acc);
    for (const v of ESTADOS(k)) rec(k + 1, [...acc, v]);
  };
  rec(0, []);
  return out;
})();
const NODES = [...Array(9).keys(), NF, NG];
const PARES = NODES.flatMap((a, i) => NODES.slice(i + 1).map((b) => [a, b]));
const HORAS = [0.05, ...Array.from({ length: 70 }, (_, i) => 0.2 * (i + 1))]; // a 2ª ignição: logo depois da 1ª, ou até 14 s depois
const chegada = (r, k) => Math.min(r.lit.get(GANG[k].e[0]) ?? Infinity, r.lit.get(GANG[k].e[1]) ?? Infinity);
// as soluções sob um modelo de tempo: `tarde(k, v)` diz se o estado v da calha k exige o dado DEPOIS de acender; `janela` = quanto depois da 1ª
// ignição o dado já pode estar pesando
// `modo`: 'primeira' conta a janela da 1ª ignição (mais folgado do que o jogo: a prova de unicidade usa este); 'ultima', da última ignição antes
// de o fogo chegar à calha (o dado só volta à mão depois de cada ignição: é o jogo)
const resolver = ({ estados = todosEstados, janela = T_FAST, gang = GANG, modo = 'primeira' } = {}) => {
  const sols = [];
  for (const [a, b] of PARES)
    for (const [p, s] of [[a, b], [b, a]])
      for (const t2 of HORAS)
        for (const st of estados) {
          const r = motor(st, [[p, 0], [s, t2]]);
          if (!ESCREVE(r)) continue;
          // o que foi mudado depois de acender tem de ter recebido o fogo pelo menos `janela` depois da 1ª ignição
          const desde = (t) => (modo === 'primeira' ? 0 : t >= t2 ? t2 : 0);
          const ok = st.every((v, k) => (gang[k].t === 'IGUAL' ? v !== 'x' : v === gang[k].baixa) || chegada(r, k) >= desde(chegada(r, k)) + janela);
          if (ok) sols.push({ par: [p, s], t2, st, r });
        }
  return sols;
};
const fmtSt = (st) => GANG.map((s, k) => `${s.e.join('–')}${st[k] === 'x' ? ' virando' : ` baixa no ${st[k]}`}`).join(', ');
// o efeito de cada calha numa resposta: leva o fogo (de onde para onde), gasta (a poça queimou) ou nem foi tocada
const efeito = (sol) => GANG.map((s, k) => (sol.r.cut.has(ln(...s.e)) ? 'fecha' : sol.r.lit.has(s.e[0]) || sol.r.lit.has(s.e[1]) ? 'leva' : '-')).join(',');

console.log('── a rede ──');
check(PEND >= 0 && GANG.filter((s) => s.t === 'PENDE').length === 1, `uma gangorra só PENDE (${GANG[PEND].e.join('–')}, a pedra na ponta do ${GANG[PEND].baixa}); ${IGUAIS.length} IGUAL (${IGUAIS.map((k) => GANG[k].e.join('–')).join(', ')})`);
check(LONGAS.length === 4 && LONGAS.every((c) => c.t >= 4 * SALA.corre), `quatro canaletas de parede, longas (F→${F.canais.map((c) => c.para).join(', F→')}; G→${G.canais.map((c) => c.para).join(', G→')}), de ${Math.min(...LONGAS.map((c) => c.t))} a ${Math.max(...LONGAS.map((c) => c.t))} s contra ${SALA.corre} s nas da grade`);

const SOL = resolver();
const pares = [...new Set(SOL.map((s) => s.par.map(NOME).sort().join(' e ')))];
const efeitos = [...new Set(SOL.map(efeito))];
console.log('── uma resposta só ──');
note(`(${PARES.length} pares de braseiros × 2 ordens × ${HORAS.length} horas da 2ª ignição × ${todosEstados.length} estados das calhas = ${PARES.length * 2 * HORAS.length * todosEstados.length} casos)`);
check(pares.length === 1 && pares[0] === '2 e F', `um par de ignições só escreve ESCREVER: ${pares.join(' | ') || 'nenhum'}`);
check(efeitos.length === 1, `e um jeito só de as calhas se comportarem: ${efeitos.map((e) => GANG.map((s, k) => `${s.e.join('–')} ${e.split(',')[k]}`).join(', ')).join(' | ')}`);
{
  // o que muda entre as variantes que sobram é só QUANDO (a ordem das ignições, a hora da 2ª) e se a calha que fecha está assentada ou virando
  const fechamPorBaixa = SOL.every((s) => s.st[0] !== 1 && s.st[1] !== 5 && s.st[2] !== 7 && s.st[PEND] !== PS);
  check(fechamPorBaixa, `em todas: a 2-1 com a ponta baixa no 2, a 2-5 no 2 (como começa), a 6-7 no 6 e a ${GANG[PEND].e.join('-')} SEGURA na ponta do ${PN} (ou virando quando o fogo chega)`);
  const pre = SOL.filter((s) => s.st.every((v, k) => preOk(k, v)));
  check(pre.length === 0, `nenhuma delas se monta inteira antes de acender: a ${GANG[PEND].e.join('-')} tem de ser segura DEPOIS (o dado é preciso na mão para o fogo)`);
  const ordens = [...new Set(SOL.map((s) => NOME(s.par[0])))].sort();
  note(`as duas ordens servem (primeiro ${ordens.join(' ou ')}): o que importa é o dado estar na ponta do ${PN} quando o fogo de F chegar lá`);
}

console.log('── as armadilhas e o jeito da s6 ──');
{
  // o jeito da s6: montar tudo antes e acender (a que pende no sentido dela)
  const s6 = resolver({ estados: todosEstados.filter((st) => st.every((v, k) => preOk(k, v))) });
  check(s6.length === 0, '«montar antes e acender» (o jeito das Gangorras, s6) não escreve ESCREVER com nenhum par, nenhuma montagem, nenhuma hora');
  // os hábitos
  const inicio = GANG.map((s) => s.baixa);
  const vira = (st, ks) => st.map((v, k) => (ks.includes(k) ? outra(GANG[k], v) : v));
  const tudo = vira(inicio, IGUAIS);
  const certos = SOL[0].st.map((v, k) => (k === PEND ? GANG[PEND].baixa : v));
  const nenhumPar = (st) => !PARES.some(([a, b]) => HORAS.slice(0, 20).some((t2) => ESCREVE(motor(st, [[a, 0], [b, t2]])) || ESCREVE(motor(st, [[b, 0], [a, t2]]))));
  check(nenhumPar(tudo) && nenhumPar(vira(tudo, [PEND])), `«virar tudo» (a 2-5 também) não fecha: o 2 vaza pela 2-5 para o 5 (com ou sem a ${GANG[PEND].e.join('-')} segura)`);
  {
    const r = motor(vira(certos, []), [[2, 0], [NF, 0.5]]);
    check(r.grade.includes(PS) && r.linhas.includes(ln(PN, PS)), `tudo certo menos segurar a ${GANG[PEND].e.join('-')}: o fogo de F chega ao ${PN} e escorre pela calha até o ${PS} e adiante (acende ${r.grade.join(', ')}; queima ${r.linhas.join(', ')}), à vista no chão e na cópia`);
  }
  {
    const r = motor(vira(certos, []).map((v, k) => (k === PEND ? PN : v)), [[2, 0], [NF, 0.5]]);
    check(ESCREVE(r), `...e com o dado na ponta do ${PN} antes de o fogo chegar, escreve`);
  }
  {
    const comFG = SOL.length === 0 ? false : todosEstados.some((st) => HORAS.some((t2) => ESCREVE(motor(st, [[NF, 0], [NG, t2]]))));
    const r = motor(vira(certos, []).map((v, k) => (k === PEND ? PN : v)), [[NF, 0], [NG, 0.5]]);
    check(!comFG && r.grade.includes(5), `«os dois braseiros de parede» (F e G, a simetria): o G também acende o 5 (acende ${r.grade.join(', ')}); nenhuma montagem escreve`);
  }
  check(!todosEstados.some((st) => HORAS.slice(0, 20).some((t2) => NODES.some((b) => b !== 4 && (ESCREVE(motor(st, [[4, 0], [b, t2]])) || ESCREVE(motor(st, [[b, 0], [4, t2]])))))), '«fogo no centro» (a lição do Fio) nunca escreve: o 4 aceso é um ponto a mais');
  const doisDosTres = [[2, 3], [2, 6], [3, 6]].filter(([a, b]) => todosEstados.some((st) => HORAS.slice(0, 20).some((t2) => ESCREVE(motor(st, [[a, 0], [b, t2]])) || ESCREVE(motor(st, [[b, 0], [a, t2]])))));
  check(doisDosTres.length === 0, `acender dois dos três pontos direto não basta (o terceiro fica apagado; e o ${PN} aceso direto vaza na hora pela ${GANG[PEND].e.join('-')})`);
  // a linha pelo fogo: a ESCREVER pelo desenho seria «fogo no 2 descendo até o 6»; não há canaleta nos vãos 2-4 e 4-6 (ali é o chão do giz)
  const naLinha = [...SALA.fixas, ...GANG.map((s) => s.e)].filter(([a, b]) => ALVO_GAPS.includes(ln(a, b)));
  check(naLinha.length === 0, 'nenhuma canaleta nem calha nos vãos 2-4 e 4-6: a linha de ESCREVER só se faz com o giz');
}

console.log('── cada pista é necessária ──');
{
  // sem a pedra (a 6-7 como IGUAL): a resposta se montaria antes, sem tempo nenhum
  const g2 = GANG.map((s, k) => (k === PEND ? { ...s, t: 'IGUAL' } : s));
  const sem = [];
  for (const st of todosEstados.filter((st) => st.every((v, k) => v !== 'x')))
    for (const t2 of [0.05, 1, 3]) if (ESCREVE(motor(st, [[2, 0], [NF, t2]]))) sem.push(st);
  check(sem.length > 0, `sem a pedra presa (a ${GANG[PEND].e.join('-')} como IGUAL), viraria-se a ${GANG[PEND].e.join('-')} antes, como as outras: a pedra é o que pede o tempo`);
  void g2;
  // sem a canaleta longa (F→6 com o tempo das da grade): quem joga não chega a tempo
  const curta = LONGAS.map((c) => c.t);
  LONGAS.forEach((c) => (c.t = SALA.corre));
  const semTempo = resolver({ janela: T_HUMANO, modo: 'ultima' });
  LONGAS.forEach((c, i) => (c.t = curta[i]));
  check(semTempo.length === 0, `com as canaletas de parede curtas (${SALA.corre} s), ninguém chega a segurar a ${GANG[PEND].e.join('-')} a tempo (a mão leva ~${T_HUMANO.toFixed(1)} s): a canaleta longa É a janela`);
  const comTempo = resolver({ janela: T_HUMANO, modo: 'ultima' });
  check(comTempo.length > 0, `e com elas longas, quem joga chega (${comTempo.length} variantes de hora e ordem)`);
  // o giz: sem a linha, os mesmos três pontos não são ESCREVER (pontos 2, 3, 6 sem linha não é palavra nenhuma do léxico)
  const soPontos = Object.values(WORDS).filter((w) => w.g && [...new Set([...(w.g.p ?? []), ...(w.g.l ?? []).flat()])].sort((a, b) => a - b).join() === '2,3,6' && !(w.g.l ?? []).length);
  check(soPontos.length === 0, 'sem o risco de giz, os pontos 2, 3 e 6 sozinhos não escrevem palavra nenhuma (a Casa pede a linha)');
}

console.log('── o tempo: a janela tem um relógio que se vê ──');
{
  const c6 = LONGAS.find((c) => c.de === NF && c.para === PN);
  const L = (c) => c.pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - c.pts[i][0], p[1] - c.pts[i][1], p[2] - c.pts[i][2]), 0);
  note(`a canaleta F→${PN} tem ${L(c6).toFixed(1)} m (a chama anda ${(L(c6) / c6.t).toFixed(2)} m/s, contra ${(P / SALA.corre).toFixed(1)} m/s nas da grade): o fogo desce a parede devagar, aceso o tempo todo`);
  check(L(c6) / c6.t < 0.5 * (P / SALA.corre), 'a chama da parede anda a menos da metade da velocidade da grade (lê-se como o relógio, não como mais uma canaleta)');
  note(`o dado na mão: o relógio do fogo para durante a cena do dado queimando (${BURN_AGAIN} s; 1,5 s na 1ª vez) e só anda com o dado de volta`);
  check(/if \(holdFire && d\.state === 'hand'\) \{?\s*holdFire = false/.test(SRC) && /grid\.update\(holdFire( \|\| ctx\.paused\(\))? \? 0 : dt/.test(SRC), 'a sala para o fogo enquanto o dado não voltou à mão (o relógio começa com ele na mão)');
  check(c6.t - T_LENTO >= 1.5, `a janela (${c6.t} s) cabe quem está no lugar (~${T_HUMANO.toFixed(1)} s: reagir, trocar de face, mirar, posicionar, ${PLACE_ANIM} + ${REST_T} s do dado) e o lento (~${T_LENTO.toFixed(1)} s) com ${(c6.t - T_LENTO).toFixed(1)} s de folga`);
  check(c6.t <= 8, `e não é larga demais (${c6.t} s): é uma janela, não uma espera`);
  // e chegar tarde se vê como tarde: a 6-7 já levou o fogo ao 7 (a mesma imagem de não segurar)
  const certos = SOL[0].st.map((v, k) => (k === PEND ? GANG[PEND].baixa : v));
  const r = motor(certos, [[2, 0], [NF, 0.5]]);
  check(r.grade.includes(PS), `chegar tarde mostra o mesmo que não segurar: o fogo escorre do ${PN} para o ${PS} pela calha (um erro de mão que se vê como de mão)`);
}

// ══ O ESPAÇO ══
console.log('── o espaço ──');
const C = SALA.calha;
const calhas = GANG.map((s) => {
  const [a, b] = [cell(s.e[0]), cell(s.e[1])];
  const D = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { s, a, b, D, L: D - 2 * C.folga, u: [(b[0] - a[0]) / D, (b[1] - a[1]) / D], m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
});
// nada se cruza (as canaletas da grade, as calhas e os trechos de chão das canaletas de parede)
{
  const segs = [...SALA.fixas.map(([a, b]) => ({ p: cell(a), q: cell(b), nome: `canaleta ${a}→${b}` })), ...GANG.map((s) => ({ p: cell(s.e[0]), q: cell(s.e[1]), nome: `gangorra ${s.e.join('–')}` }))];
  LONGAS.forEach((c) => {
    const n = c.pts.length;
    segs.push({ p: [c.pts[n - 2][0], c.pts[n - 2][2]], q: [c.pts[n - 1][0], c.pts[n - 1][2]], nome: `${NOME(c.de)}→${c.para} (chão)` });
  });
  const d = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const same = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.01;
  const cruzes = [];
  for (let i = 0; i < segs.length; i++)
    for (let j = i + 1; j < segs.length; j++) {
      const [s, t] = [segs[i], segs[j]];
      if (same(s.p, t.p) || same(s.p, t.q) || same(s.q, t.p) || same(s.q, t.q)) continue;
      if (d(s.p, s.q, t.p) * d(s.p, s.q, t.q) < 0 && d(t.p, t.q, s.p) * d(t.p, t.q, s.q) < 0) cruzes.push(`${s.nome} × ${t.nome}`);
    }
  check(cruzes.length === 0, `nada se cruza no chão${cruzes.length ? ': ' + cruzes.join('; ') : ''}`);
}
// as canaletas de parede: na parede, descendo sempre, sem se cruzar, e chegando ao braseiro certo
{
  let ok = true;
  const msgs = [];
  for (const c of LONGAS) {
    const pts = c.pts;
    const wallX = c.w.lado * (X - 0.08);
    const naParede = pts.slice(0, -1).every((p) => Math.abs(p[0] - wallX) < 0.01);
    const desce = pts.every((p, i) => i === 0 || p[1] <= pts[i - 1][1] + 1e-6);
    const [cx, cz] = cell(c.para);
    const fim = pts[pts.length - 1];
    const chega = Math.abs(Math.hypot(fim[0] - cx, fim[2] - cz) - 0.57) < 0.06 && Math.abs(fim[2] - cz) < 0.2;
    const sai = pts[0][1] <= c.w.y && Math.abs(Math.abs(pts[0][2] - c.w.z) - c.w.prat.w / 2) < 0.06;
    if (!(naParede && desce && chega && sai)) {
      ok = false;
      msgs.push(`${NOME(c.de)}→${c.para}: ${[naParede ? '' : 'fora da parede', desce ? '' : 'sobe', chega ? '' : 'não chega ao braseiro', sai ? '' : 'não sai da prateleira'].filter(Boolean).join(', ')}`);
    }
  }
  check(ok, `as canaletas de parede saem da prateleira, descem a parede em zigue-zague e atravessam o chão até a borda do braseiro${msgs.length ? ': ' + msgs.join('; ') : ''}`);
  // as duas de um mesmo braseiro não se cruzam na parede (no plano z, y)
  const cruzaZY = (a, b) => {
    for (let i = 0; i + 1 < a.length; i++)
      for (let j = 0; j + 1 < b.length; j++) {
        const [p, q, r, s] = [a[i], a[i + 1], b[j], b[j + 1]].map((v) => [v[2], v[1]]);
        const d = (u, v, w) => (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0]);
        if (d(p, q, r) * d(p, q, s) < 0 && d(r, s, p) * d(r, s, q) < 0) return true;
      }
    return false;
  };
  check(SALA.parede.every((w) => !cruzaZY(w.canais[0].pts.slice(0, -1), w.canais[1].pts.slice(0, -1))), 'as duas canaletas de cada braseiro de parede não se cruzam na parede');
}
// o chão do giz: os pontos onde a Casa olha nos vãos 2-4 e 4-6 ficam longe das canaletas, das calhas e dos braseiros
const GZ = SALA.giz;
const hu = GZ.meia / P;
const amostras = (a, b) => {
  const [ca, ra] = RC(a);
  const [cb, rb] = RC(b);
  const diag = ca !== cb && ra !== rb;
  return (diag ? GZ.diag : GZ.orto).map((s) => {
    const f = hu + (1 - 2 * hu) * s;
    return [((ca + (cb - ca) * f) - 1) * P, SALA.zc + ((ra + (rb - ra) * f) - 1) * P];
  });
};
const distSeg = (p, a, b) => {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const L2 = dx * dx + dz * dz;
  const t = L2 < 1e-9 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L2));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dz);
};
{
  let pior = Infinity;
  const obstaculos = [];
  SALA.fixas.forEach(([a, b]) => obstaculos.push({ a: cell(a), b: cell(b), r: 0.15 }));
  calhas.forEach((c) => obstaculos.push({ a: [c.m[0] - (c.u[0] * c.L) / 2, c.m[1] - (c.u[1] * c.L) / 2], b: [c.m[0] + (c.u[0] * c.L) / 2, c.m[1] + (c.u[1] * c.L) / 2], r: C.largura / 2 + 0.24 }));
  for (let i = 0; i < 9; i++) obstaculos.push({ a: cell(i), b: cell(i), r: 0.35 });
  for (const gap of ALVO_GAPS) for (const p of amostras(...gap.split('-').map(Number))) for (const o of obstaculos) pior = Math.min(pior, distSeg(p, o.a, o.b) - o.r);
  check(pior >= GZ.lat, `onde a Casa lê o giz nos vãos 2-4 e 4-6 (os pontos da regra da s13), o chão está livre: o risco passa a ${pior.toFixed(2)} m de qualquer canaleta, calha ou braseiro (a folga do risco é ${GZ.lat} m)`);
}
// as calhas: o dado cabe, inclinação, e a ponta se alcança do chão livre (como na s6)
check(calhas.every((c) => c.L / 2 - C.morto >= 2 * R - 0.05), `em toda calha cabe o dado entre o eixo e a ponta (a mais curta tem ${Math.min(...calhas.map((c) => c.L)).toFixed(2)} m)`);
const ang = (c) => (Math.asin(C.ponta / (c.L / 2)) * 180) / Math.PI;
check(calhas.every((c) => ang(c) < 11.4), `a calha inclina no máximo ${Math.max(...calhas.map(ang)).toFixed(1)}° (o dado não quica nela)`);
const M = SALA.mirante;
const prat = (w) => ({ x0: w.lado < 0 ? -X : X - w.prat.d, x1: w.lado < 0 ? -X + w.prat.d : X, z0: w.z - w.prat.w / 2, z1: w.z + w.prat.w / 2 });
const livre = (x, z) => {
  if (Math.abs(x) > X - 0.3 || z < Z0 + 0.3 || z > Z1 - 0.3) return false;
  for (let i = 0; i < 9; i++) if (Math.abs(x - cell(i)[0]) < 0.8 && Math.abs(z - cell(i)[1]) < 0.8) return false;
  for (const c of calhas) {
    const s = (x - c.m[0]) * c.u[0] + (z - c.m[1]) * c.u[1];
    const t = -(x - c.m[0]) * c.u[1] + (z - c.m[1]) * c.u[0];
    if (Math.abs(s) < c.L / 2 + 0.3 && Math.abs(t) < C.largura / 2 + 0.3) return false;
  }
  for (const w of SALA.parede) {
    const b = prat(w);
    if (x > b.x0 - 0.3 && x < b.x1 + 0.3 && z > b.z0 - 0.3 && z < b.z1 + 0.3) return false;
  }
  if (Math.abs(x) < M.x + M.lado && z > M.z0 - 0.3 && z < M.z1 + M.escada) return false;
  return true;
};
const vistaLivre = (o, p) => {
  for (let i = 0; i < 9; i++) {
    const [bx, bz] = cell(i);
    for (let k = 1; k < 30; k++) {
      const t = k / 30;
      const y = o[1] + (p[1] - o[1]) * t;
      if (y < 1.15 && Math.hypot(o[0] + (p[0] - o[0]) * t - bx, o[2] + (p[2] - o[2]) * t - bz) < 0.3) return false;
    }
  }
  return true;
};
const pontaDe = (c, node) => {
  const sgn = node === c.s.e[0] ? -1 : 1;
  const s = sgn * (C.morto + (c.L / 2 - C.morto) / 2);
  return [c.m[0] + c.u[0] * s, C.eixo + 0.16 + C.ponta, c.m[1] + c.u[1] * s];
};
const GRID_PASSO = 0.1;
const pontos = [];
for (let x = -X; x <= X + 1e-9; x += GRID_PASSO) for (let z = Z0; z <= Z1 + 1e-9; z += GRID_PASSO) if (livre(x, z)) pontos.push([x, z]);
{
  let ok = true;
  const piores = [];
  for (const c of calhas)
    for (const node of c.s.e) {
      const alvo = pontaDe(c, node);
      let best = Infinity;
      for (const [x, z] of pontos) {
        const d = Math.hypot(alvo[0] - x, alvo[1] - EYE, alvo[2] - z);
        if (d < best && vistaLivre([x, EYE, z], alvo)) best = d;
      }
      piores.push(`${c.s.e.join('–')} (ponta do ${node}) ${best.toFixed(2)} m`);
      if (!(best <= PLACE_RANGE - 0.4)) ok = false;
    }
  check(ok, `as duas pontas de cada calha se alcançam do chão livre, com folga de 0,4 m no posicionar (${PLACE_RANGE} m)`);
  note(`a mira mais perto de cada ponta: ${piores.join(', ')}`);
}
// o arremesso de Fogo de verdade (o do motor: da mão, 0,6 m à frente do olho, 0,3 à direita e 0,26 abaixo; a velocidade da face; toca o
// braseiro a menos de 0,6 m da cesta), com as caixas dos braseiros da grade e da prateleira no caminho
const cesta = (w) => [w.lado * (X - w.prat.d / 2), w.y + 1.15, w.z];
const bate = (x, y, z) => {
  if (y < R || Math.abs(x) > X - R || z < Z0 + R || z > Z1 - R || y > TETO - R) return true;
  for (let i = 0; i < 9; i++) if (y < 1.2 && Math.hypot(x - cell(i)[0], z - cell(i)[1]) < 0.3 + R * 0.6) return true;
  for (const w of SALA.parede) {
    const b = prat(w);
    if (y < w.y + R && x > b.x0 - R && x < b.x1 + R && z > b.z0 - R && z < b.z1 + R) return true;
  }
  return false;
};
const outras = [...[...Array(9).keys()].map((i) => [cell(i)[0], 1.15, cell(i)[1]]), ...SALA.parede.map((w) => [w.lado * (X - w.prat.d / 2), w.y + 1.15, w.z])];
const arremessa = (ox, oz, alvo) => {
  // procura uma direção (o giro e a inclinação da mira) em que o dado passa a menos de 0,6 m da cesta antes de bater em alguma coisa
  const yaw0 = Math.atan2(alvo[0] - ox, alvo[2] - oz);
  for (let dy = -8; dy <= 8; dy += 2)
    for (let pd = -25; pd <= 70; pd += 1) {
      const yaw = yaw0 + (dy * Math.PI) / 180;
      const pit = (pd * Math.PI) / 180;
      const f = [Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)];
      const rt = [-Math.cos(yaw), 0, Math.sin(yaw)]; // (a direita de quem olha na direção do giro: a mão do motor fica 0,3 m para lá)
      const p = [ox + f[0] * 0.6 + rt[0] * 0.3, EYE - 0.26, oz + f[2] * 0.6 + rt[2] * 0.3];
      const v = [f[0] * FOGO.speed, f[1] * FOGO.speed + FOGO.up * FOGO.speed, f[2] * FOGO.speed];
      for (let k = 0; k < 360; k++) {
        v[1] -= FOGO.g / 120;
        p[0] += v[0] / 120;
        p[1] += v[1] / 120;
        p[2] += v[2] / 120;
        if (Math.hypot(p[0] - alvo[0], p[1] - alvo[1], p[2] - alvo[2]) < 0.6) return true;
        if (bate(...p) || outras.some((c) => c !== alvo && Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) < 0.6)) break; // (passou rente a outra cesta: acenderia aquela)
      }
    }
  return false;
};
{
  // O LUGAR DE SEGURAR: um chão livre de onde o Fogo alcança a cesta de F e o posicionar alcança a ponta da que pende (com folga), e de onde,
  // mirando essa ponta, o fogo descendo a canaleta de F (o relógio) fica na tela: a fração do comprimento dela a menos de 45° do meio da mira
  // (a tela mostra ~47° de cada lado no 16:9; no celular deitado, um pouco mais)
  const cp = calhas[PEND];
  const alvoP = pontaDe(cp, PN);
  const cF = outras[9];
  const relogio = LONGAS.find((c) => c.de === NF && c.para === PN);
  const amostrasRel = [];
  for (let i = 0; i + 1 < relogio.pts.length; i++) {
    const [p, q] = [relogio.pts[i], relogio.pts[i + 1]];
    const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 0.1);
    for (let k = 0; k < n; k++) amostrasRel.push(p.map((v, j) => v + ((q[j] - v) * (k + 0.5)) / n));
  }
  const naTela = (x, z) => {
    const yaw = (p) => Math.atan2(p[0] - x, p[2] - z);
    const y0 = yaw(alvoP);
    const ang = (p) => Math.abs(((((yaw(p) - y0) * 180) / Math.PI + 540) % 360) - 180);
    const fr = amostrasRel.filter((p) => ang(p) <= 45).length / amostrasRel.length;
    // o fim do relógio (o último metro, onde o fogo chega à ponta) tem de estar na tela
    const fim = amostrasRel.slice(-10).every((p) => ang(p) <= 45);
    return { fr, fim };
  };
  const lugares = [];
  for (const [x, z] of pontos) {
    if ((Math.round(x * 10) + Math.round(z * 10)) % 2) continue; // (de 20 em 20 cm na diagonal: basta)
    const dP = Math.hypot(alvoP[0] - x, alvoP[1] - EYE, alvoP[2] - z);
    if (dP > PLACE_RANGE - 0.4 || !vistaLivre([x, EYE, z], alvoP)) continue;
    if (Math.hypot(cF[0] - x, cF[2] - z) > 6) continue;
    if (arremessa(x, z, cF)) lugares.push({ x, z, dP, ...naTela(x, z) });
  }
  check(lugares.length >= 6, `há chão de onde se acende F e, sem andar, se põe o dado na ponta do ${PN} da ${GANG[PEND].e.join('-')} (${lugares.length} lugares de 20 cm)`);
  const bons = lugares.filter((l) => l.fim && l.fr >= 0.5);
  check(bons.length >= 6, `e de ${bons.length} deles, mirando a ponta do ${PN}, o fogo descendo a canaleta F→${PN} fica na tela (metade dela ou mais, e o último metro inteiro): o relógio se vê enquanto se mira`);
  if (bons.length) {
    const l = bons.reduce((p, q) => (q.fr > p.fr ? q : p));
    note(`o melhor: (${l.x.toFixed(1)}, ${l.z.toFixed(1)}), dentro da grade; a ponta do ${PN} a ${l.dP.toFixed(2)} m, a cesta de F a ${Math.hypot(cF[0] - l.x, cF[2] - l.z).toFixed(1)} m, ${Math.round(l.fr * 100)}% do relógio na tela`);
    note(`os bons vão de x ${Math.min(...bons.map((l) => l.x)).toFixed(1)} a ${Math.max(...bons.map((l) => l.x)).toFixed(1)} e z ${Math.min(...bons.map((l) => l.z)).toFixed(1)} a ${Math.max(...bons.map((l) => l.z)).toFixed(1)}`);
  }
  // A MIRA DE FOGO NAS CESTAS DE PAREDE (05/12): a sala só a liga quando o arco do motor (`arcTo`: a velocidade e a gravidade do Fogo, sem o
  // impulso para cima) alcança a cesta saindo da mão (o `fireAim` de c2fiopesado.ts; a mesma conta aqui). As constantes da sala são as do motor
  check(SALA.arco && SALA.arco.v === FOGO.speed && SALA.arco.g === FOGO.g, `a mira das cestas de parede usa a velocidade (${SALA.arco?.v}) e a gravidade (${SALA.arco?.g}) do Fogo no motor (${FOGO.speed}, ${FOGO.g})`);
  const ajuda = (x, z, alvo) => {
    const d = [alvo[0] - x, alvo[1] - EYE, alvo[2] - z];
    const n = Math.hypot(...d);
    const u = d.map((v) => v / n);
    const Xh = 1.05 * Math.hypot(alvo[0] - x - u[0] * 0.6, alvo[2] - z - u[2] * 0.6);
    const dy = alvo[1] + 0.12 - (EYE - 0.26);
    const v2 = SALA.arco.v * SALA.arco.v;
    return v2 * v2 - SALA.arco.g * (SALA.arco.g * Xh * Xh + 2 * dy * v2) >= 0;
  };
  {
    const bowlF = [F.lado * (X - F.prat.d / 2), F.y + 1.15, F.z];
    const comAjuda = lugares.filter((l) => ajuda(l.x, l.z, bowlF));
    const bonsAjuda = comAjuda.filter((l) => l.fim && l.fr >= 0.5);
    check(bonsAjuda.length >= 6, `com a mira (o arco do motor alcança a cesta de F): ${comAjuda.length} desses lugares; em ${bonsAjuda.length}, mirando a ponta do ${PN}, o relógio fica na tela (de longe, sem mira, lança-se alto, como no capítulo 1)`);
    note(`e em ${comAjuda.filter((l) => l.fim).length} deles o último metro do relógio (onde o fogo chega à ponta do ${PN}) fica na tela mirando a ponta`);
    if (bonsAjuda.length) note(`os bons com mira vão de x ${Math.min(...bonsAjuda.map((l) => l.x)).toFixed(1)} a ${Math.max(...bonsAjuda.map((l) => l.x)).toFixed(1)} e z ${Math.min(...bonsAjuda.map((l) => l.z)).toFixed(1)} a ${Math.max(...bonsAjuda.map((l) => l.z)).toFixed(1)}`);
  }
  // o Fogo alcança F, G e o 2 de algum chão livre
  for (const [nome, alvo] of [['F', outras[9]], ['G', outras[10]], ['o 2', outras[2]]]) {
    const de = pontos.filter(([x, z], i) => i % 3 === 0 && Math.hypot(alvo[0] - x, alvo[2] - z) < 5.5).find(([x, z]) => arremessa(x, z, alvo));
    check(!!de, `o Fogo alcança ${nome} do chão livre${de ? ` (de ${de[0].toFixed(1)}, ${de[1].toFixed(1)})` : ''}`);
  }
}
// a leitura: do mirante, as calhas vistas de cima; o modelo sobre o arco
{
  const olho = [0, M.y + EYE, M.z0 + 0.4];
  const dep = calhas.map((c) => (Math.atan2(olho[1] - C.eixo, Math.hypot(c.m[0] - olho[0], c.m[1] - olho[2])) * 180) / Math.PI);
  check(Math.min(...dep) >= 12, `do mirante (olho a ${olho[1].toFixed(1)} m), a calha mais longe é vista ${Math.min(...dep).toFixed(0)}° para baixo`);
  const md = SALA.porta.modelo;
  check(md[1] - md[2] / 2 > 2.75 && md[1] + md[2] / 2 < TETO - 0.15, 'ESCREVER fica sobre o arco (acima de 2,65 m) e abaixo do teto');
  // F e G se veem do mirante (as duas prateleiras e as quatro canaletas: a rede inteira de um lugar só)
  const vis = [cesta(F), cesta(G)].map((p) => Math.abs((Math.atan2(p[0] - olho[0], -(p[2] - olho[2])) * 180) / Math.PI));
  check(Math.max(...vis) <= 60, `do mirante, F e G ficam a ${vis.map((v) => v.toFixed(0) + '°').join(' e ')} do meio (a rede inteira de um lugar só, virando a cabeça pouco)`);
}

// ══ TESTAR À FORÇA ══
console.log('── testar à força ──');
{
  // uma tentativa: virar k calhas (andar, posicionar, ver virar, recolher: ~5 s cada), duas ignições (~3 s cada, com a cena), o fogo correr, a
  // Casa esperar 2 s parado, o erro piscar 2,6 s e o escuro 2,5 s; no escuro tudo volta (as calhas também: cada tentativa vira tudo de novo)
  const inicio = GANG.map((s) => s.baixa);
  const T_VIRA = 5;
  const tTent = (st, par) => {
    const k = IGUAIS.filter((i) => st[i] !== inicio[i]).length;
    const r = motor(st, [[par[0], 0], [par[1], 0.5]]);
    if (!r) return 30;
    const fim = Math.max(0, ...[...r.lit.values()].filter((v) => v < Infinity));
    return k * T_VIRA + 6 + fim + SALA.tempo.leitura + SALA.tempo.erro + SALA.tempo.escuro;
  };
  const montaveis = todosEstados.filter((st) => st.every((v, k) => preOk(k, v)));
  // ao acaso: uma montagem, um par e segurar ou não a que pende (quando há tempo)
  const casos = [];
  for (const st of montaveis)
    for (const par of PARES) {
      casos.push({ st, par });
      casos.push({ st: st.map((v, k) => (k === PEND ? outra(GANG[PEND], v) : v)), par });
    }
  const media = casos.reduce((a, c) => a + tTent(c.st, c.par), 0) / casos.length;
  note(`ao acaso: ${casos.length} combinações (${montaveis.length} montagens × ${PARES.length} pares × segurar ou não); ~${((casos.length + 1) / 2).toFixed(0)} tentativas de ~${media.toFixed(0)} s ≈ ${(((casos.length + 1) / 2) * media / 3600).toFixed(1)} h`);
  // quem entendeu os pontos (F e o 2) e testa as calhas: as 8 montagens das IGUAL, segurando ou não a que pende
  const so = montaveis.length * 2;
  const t2 = tTent(SOL[0].st, [2, NF]);
  note(`quem entendeu F e o 2 e testa as calhas (${montaveis.length} montagens × segurar ou não): ${((so + 1) / 2).toFixed(1)} tentativas na média, ~${((((so + 1) / 2) * t2) / 60).toFixed(0)} min; cada erro mostra o vazamento correndo no chão e na cópia`);
  note(`quem traz o jeito da s6 (monta tudo antes e acende): nenhuma das ${montaveis.length * PARES.length} combinações serve; fica preso até entender que o fogo da parede dá tempo`);
  note(`quem lê tudo: 1 (duas viradas, o giz, duas ignições e o dado na ponta do ${PN} da ${GANG[PEND].e.join('-')}; ~${(tTent(SOL[0].st, [2, NF]) - SALA.tempo.erro - SALA.tempo.escuro).toFixed(0)} s)`);
  // testar uma calha por vez não responde sozinho
  const umaPorVez = IGUAIS.every((k) => !PARES.some((par) => ESCREVE(motor(inicio.map((v, j) => (j === k ? outra(GANG[k], v) : v)), [[par[0], 0], [par[1], 0.5]]))));
  check(umaPorVez, `virar uma calha por vez não escreve nada sozinho: só a montagem inteira com a ignição certa e o dado na ${GANG[PEND].e.join('-')}`);
}

// ── O SEGREDO DA FOLHA p26 (narrador, 05/12; a ficha 3.5 do enigmista; DESIGN.md §143.8): a laje que parece chão, que a cal contorna no escuro
// de um erro; o dado de Peso nela abre o nicho. Aqui: fica fora do puzzle (longe, a Casa não a lê, o erro não a toca), a cal aparece no escuro
// que a sala dá e dura o bastante para virar e olhar, e só o dado de Peso a afunda ──
console.log('\n── o segredo da p26 (a laje sob a cal) ──');
{
  const P26 = JSON.parse(SRC.match(/const P26 = (\{[^}]*\});/)[1].replace(/(\w+):/g, '"$1":'));
  const { X, Z1 } = SALA.sala;
  const P = SALA.passo;
  const cellXZ = (i) => [((i % 3) - 1) * P, SALA.zc + (Math.floor(i / 3) - 1) * P];
  const dLaje = (x, z) => Math.hypot(Math.max(0, Math.abs(x - P26.x) - P26.half), Math.max(0, Math.abs(z - P26.z) - P26.half));
  const pontosPuzzle = [
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(cellXZ),
    ...SALA.parede.flatMap((w) => w.canais.flatMap((c) => c.pts.map(([x, , z]) => [x, z]))),
    ...SALA.parede.map((w) => [w.lado * X, w.z]),
    [SALA.mirante.x, SALA.mirante.z0], [SALA.mirante.x, SALA.mirante.z1],
  ];
  const perto = Math.min(...pontosPuzzle.map(([x, z]) => dLaje(x, z)));
  check(perto >= 3, `a laje (${(2 * P26.half).toFixed(2)} m, no meio em ${P26.x}; ${P26.z}) fica a ${perto.toFixed(1)} m de qualquer braseiro, canaleta, prateleira ou do mirante: não se pisa nem se mira nela resolvendo`);
  check(Math.abs(P26.x) + P26.half < X && P26.z + P26.half < Z1 && P26.z - P26.half > SALA.sala.Z0, 'a laje fica dentro da sala, no chão, perto da entrada');
  // a Casa não a lê: o que a sala lê (pontos, linhas, o giz, o erro, o escuro) não fala da p26; ela só aparece no update, no chão do dado, no
  // holdsDie, no bonus e no reset da sala
  const usos = [...SRC.matchAll(/\bp26\.(\w+)/g)].map((m) => m[1]);
  check(usos.every((u) => ['update', 'dbg', 'inSlab', 'floor', 'holds', 'open', 'reset'].includes(u)), `a laje não entra na leitura da Casa nem no erro (usos: ${[...new Set(usos)].join(', ')})`);
  const resetAll = SRC.match(/const resetAll = \(\) => \{([\s\S]*?)\n {2}\};/)[1];
  check(!/p26/.test(resetAll), 'o escuro do erro repõe a grade e as calhas, não a laje nem o nicho: aberto, fica aberto; o dado que estava na laje continua lá (o erro não o devolve, e ele não ajuda nem atrapalha)');
  check(/ctx\.die\.face === 2 && p26\.holds\(\)/.test(SRC) && /const heavy = here && ctx\.die\.face === 2/.test(SRC), 'só o dado de PESO a afunda e fica nela (o de Fogo não pesa e volta à mão; gente não afunda placa); sem aviso de «leve demais», que denunciaria a placa');
  check(/holdsDie: \(\) => \(!releaseDie && ctx\.die\.face === 2 && gangs\.some/.test(SRC), 'o dado na laje não conta como dado numa calha (com um dado só, ele na laje é ele fora da 3-4: não ajuda o puzzle)');
  // a cal: a conta da cal escrita (cal.ts) e o escuro que a sala dá
  const CAL = readFileSync(new URL('../src/scene/cal.ts', import.meta.url), 'utf8');
  const limiar = +CAL.match(/light < ([\d.]+) \?/)[1];
  const nosso = +SRC.match(/const v = light < ([\d.]+) \?/)[1];
  const escuroMax = 1 - 0.92 * 1;
  // (frame.ts: o escuro cai em 0,15 s, fica `tempo.escuro`, volta em 0,6 s; a cal aparece com a luz abaixo do limiar)
  const kLim = (1 - limiar) / 0.92;
  const visivel = 0.15 * (1 - kLim) + SALA.tempo.escuro + 0.6 * (1 - kLim);
  check(nosso === limiar && escuroMax < limiar, `a cal da laje usa a conta da cal escrita (luz abaixo de ${limiar}); no escuro do erro a luz cai a ${escuroMax.toFixed(2)}: ela aparece`);
  check(visivel >= 2.5, `a cal fica à vista ~${visivel.toFixed(1)} s por erro (o jogador anda e olha no escuro: dá para virar para a entrada); cada erro dá outra vez`);
  // achar sem pensar: pôr o dado em lugares ao acaso do chão (de 0,7 m em 0,7 m) até cair na laje
  const area = 2 * X * (Z1 - SALA.sala.Z0);
  note(`achar ao acaso, posicionando o dado de Peso pelo chão: ~${Math.round(area / (2 * P26.half) ** 2 / 2)} tentativas; mas o nicho fechado ao lado (a 0,9 m) e a vela dela já dizem «aqui», e o escuro mostra onde`);
}

console.log(fail ? '\nFALHOU' : '\nOK: O Fio Pesado escreve ESCREVER de um jeito só: o fogo põe os pontos, o peso fecha as saídas (e segura a que pende enquanto o fogo desce a parede), o giz risca a linha.');
process.exit(fail ? 1 : 0);
