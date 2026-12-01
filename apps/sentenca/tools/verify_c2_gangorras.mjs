// Verifica «As Gangorras» (capítulo 2, sala 6, nível 5; docs/cap2/puzzles.md, ficha s6, 3ª rodada; DESIGN.md §131; a sala:
// src/scene/rooms/c2gangorras.ts, que guarda a REDE e a geometria num bloco `const REDE = {...}` que este verificador LÊ do arquivo: os dois
// não se separam). Uso: node tools/verify_c2_gangorras.mjs
//
// Fogo + Peso. O chão do Fio de Fogo de novo: nove braseiros em grade (casas 0..8, linha a linha, como os glifos: a linha 0 é a do FUNDO, a da
// porta, onde está o modelo; a coluna 0 é a da esquerda de quem olha para lá), ligados por canaletas de óleo que descem num sentido só (os
// chevrons mostram). CINCO trechos são GANGORRAS: uma calha de pedra num eixo; o óleo corre para a ponta mais BAIXA e o fogo desce com ele.
//   · o dado de Peso (2) numa ponta faz essa ponta descer (o mais pesado desce; no meio, perto do eixo, não vira);
//   · gangorra IGUAL (IGUAL talhado nas bochechas do eixo; nada preso nela): recolhido o dado, ela FICA como está (a lição do Contrapeso);
//   · gangorra que PENDE (uma pedra PEQUENA presa numa ponta): recolhido o dado, ela volta para o lado da pedra (1 contra 0);
//   · o fogo precisa do dado na mão: enquanto ele pesa numa calha, não há Fogo.
//   · cada calha tem UMA carga de óleo: quando um braseiro pega, o fogo desce pelas calhas que, naquela hora, descem DELE e estão assentadas; a
//     poça das calhas que descem PARA ele queima ali mesmo (o fogo não sobe) e a calha fica gasta. Uma calha que acabou de virar só está
//     assentada depois de o óleo escorrer até a ponta nova (`vira` + `oleo`).
// A porta: «ACENDER UM» (uma ignição; o soquete conta) e o glifo FAZER grande sobre o arco, com a CÓPIA (a casa lisa) ao lado: a Casa lê pontos
// (braseiros acesos) e linhas (canaletas e calhas por onde o fogo correu) quando o fogo para.
//
// A 3ª RODADA (o que a ficha da 2ª não aguentava no espaço, e o que mudou):
//  · a rede da ficha CRUZAVA: a canaleta fixa 1→3 passava por baixo do eixo da gangorra 0–4 (as duas diagonais do mesmo quadrado) e a 5→1 pelo
//    eixo da 2–4. Uma calha que vira não pode ter uma canaleta passando embaixo do eixo. FAZER usa três diagonais (0–4, 2–4, 4–8): as outras
//    diagonais desses quadrados ficam proibidas, e as canaletas fixas são refeitas nas bordas (3→0, 6→3, 6→7, 7→4, 1→0).
//  · a ficha tinha uma isca (a 1–2, que fica como está). Esta rodada põe a terceira camada que o nível 5 pede: uma calha que SAI de um ponto do
//    glifo e tem de ser virada para ENTRAR nele (a 5–8, que começa vazando do 8 para o 5). A regra a entender é uma só: as calhas do desenho
//    descem a partir da ignição; as que encostam no desenho por fora têm de descer PARA ele. «Virar tudo» vaza pela 1–2; «virar só as do
//    desenho» vaza pela 5–8; «fogo no centro» não alcança o 8.
//  · o tempo: o motor é o de verdade (o Fio corria em 0,6 s; aqui 0,8 s por calha, o relógio parado durante a cena do dado queimando). O verificador
//    prova que segurar a que pende DEPOIS de acender (o truque da s16) não chega a tempo aqui: a calha virada leva `vira` + `oleo` para assentar.
import { readFileSync, readdirSync } from 'node:fs';

const SRC = readFileSync(new URL('../src/scene/rooms/c2gangorras.ts', import.meta.url), 'utf8');
// o motor: scene.ts e os módulos dele em engine/ (DESIGN.md §145–146; a física e o posicionar do dado moram em engine/die.ts). Nos módulos, o
// estado do createScene chega pelo contexto (`cx.animT`...): tira-se o `cx.` para ler o texto como era no scene.ts
const SCENE = [
  readFileSync(new URL('../src/scene/scene.ts', import.meta.url), 'utf8'),
  ...readdirSync(new URL('../src/scene/engine/', import.meta.url)).filter((f) => f.endsWith('.ts')).sort().map((f) => readFileSync(new URL(`../src/scene/engine/${f}`, import.meta.url), 'utf8')),
].join('\n').replace(/\bcx\./g, '');
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const W = Object.fromEntries((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => [w.id, w]));

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);

// ── a rede e a geometria, lidas da sala ──
const mm = SRC.match(/const REDE = (\{[\s\S]*?\});\s*\/\/ fim da REDE/);
if (!mm) {
  console.log('✗ não achei o bloco `const REDE = {...}; // fim da REDE` em c2gangorras.ts');
  console.log('\nFALHOU');
  process.exit(1);
}
const REDE = JSON.parse(mm[1]);
const { fixas: FIXAS, gang: GANG } = REDE;
// ── o motor, lido de scene.ts e engine/ ──
const num = (re, nome) => {
  const x = SCENE.match(re);
  if (!x) {
    console.log(`✗ não achei ${nome} no motor (scene.ts e engine/)`);
    fail = true;
    return NaN;
  }
  return +x[1];
};
const PLACE_ANIM = num(/dieState === 'placing' && !altar\) \{\s*animT \+= dt \/ ([\d.]+)/, 'a animação do posicionar');
const REST_T = num(/if \(restTimer > ([\d.]+)\) \{\s*dieState = 'rest'/, 'o tempo de repouso do dado');
const PLACE_RANGE = num(/const PLACE_RANGE = ([\d.]+)/, 'PLACE_RANGE');
const R = num(/const R = ([\d.]+);\s*let dieRoll/, 'o raio do dado');
const EYE = num(/const EYE = ([\d.]+)/, 'a altura do olho');
const pausaNaCena = /grid\.update\(holdFire \? 0 : dt/.test(SRC) && /if \(holdFire && d\.state === 'hand'\) holdFire = false/.test(SRC) && /holdFire = true;\s*grid\.ignite\(/.test(SRC);

const ln = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
const g = W[REDE.alvo].g;
const alvoDe = (gg) => ({ p: [...new Set([...(gg.p || []), ...gg.l.flat()])].sort((a, b) => a - b).join(), l: gg.l.map(([a, b]) => ln(a, b)).sort().join() });
const ALVO = alvoDe(g);
const PEND = GANG.findIndex((s) => s.t === 'PENDE');
const IGUAIS = GANG.map((s, i) => i).filter((i) => GANG[i].t === 'IGUAL');
const outra = (s, x) => (s.e[0] === x ? s.e[1] : s.e[0]);

// a rede dirigida: `baixa[k]` = a ponta baixa da gangorra k (o óleo e o fogo descem PARA ela)
const rede = (baixa) => [...FIXAS, ...GANG.map((s, k) => [outra(s, baixa[k]), baixa[k]])];
// o fogo sem pressa (nada vira depois de acender): o que acende e o que queima a partir das ignições `ss`
const queima = (E, ss) => {
  const lit = new Set(ss);
  const usadas = new Set();
  for (let ch = true; ch; ) {
    ch = false;
    for (const [a, b] of E) if (lit.has(a) && !usadas.has(ln(a, b))) (usadas.add(ln(a, b)), lit.add(b), (ch = true));
  }
  return { p: [...lit].sort((a, b) => a - b).join(), l: [...usadas].sort().join() };
};
// o MOTOR de verdade, quadro a quadro (a `FireGrid` de firegrid.ts com o `onLit` da sala): as corridas na ordem em que entraram, as canaletas
// fixas primeiro e as calhas depois (a ordem de `edges` na sala); quando uma casa pega, as calhas encostadas nela que não levam o fogo dali
// (descem PARA ela) se gastam na hora, mesmo que a outra ponta pegue depois. `queima` acima é a conta sem ordem; as duas têm de dar o mesmo.
const motor = (baixa, ss, dt = 1 / 60) => {
  const E = [...FIXAS.map(([a, b]) => ({ a, b, g: -1 })), ...GANG.map((s, k) => ({ a: outra(s, baixa[k]), b: baixa[k], g: k }))];
  const lit = Array(9).fill(false);
  const t = Array(9).fill(Infinity);
  let now = 0;
  const burnt = new Set();
  const cut = new Set();
  let runs = [];
  const busy = (e) => burnt.has(ln(e.a, e.b)) || cut.has(ln(e.a, e.b)) || runs.some((r) => r.e === e);
  const ignite = (i) => {
    if (lit[i]) return;
    lit[i] = true;
    t[i] = now;
    for (const e of E) if (e.g >= 0 && (e.a === i || e.b === i) && !busy(e) && e.a !== i) cut.add(ln(e.a, e.b)); // (onLit)
    for (const e of E) if (e.a === i && !busy(e)) runs.push({ e, u: 0 });
  };
  ss.forEach(ignite);
  for (let n = 0; runs.length && n < 100000; n++) {
    now += dt;
    for (const r of [...runs]) {
      r.u += dt / REDE.corre;
      if (r.u >= 1) {
        runs.splice(runs.indexOf(r), 1);
        burnt.add(ln(r.e.a, r.e.b));
        ignite(r.e.b);
      }
    }
  }
  return { p: lit.map((v, i) => (v ? i : -1)).filter((i) => i >= 0).join(), l: [...burnt].sort().join(), t };
};
const escreveCom = (alvo) => (baixa, ss) => {
  const r = motor(baixa, ss);
  return r.p === alvo.p && r.l === alvo.l;
};
const escreve = escreveCom(ALVO);
const inicio = GANG.map((s) => s.baixa);
const fmt = (baixa, s) => `fogo em ${[].concat(s).join(' e ')}; ${GANG.map((x, k) => `${outra(x, baixa[k])}→${baixa[k]}${x.t === 'PENDE' ? '(pende)' : ''}`).join(', ')}`;
// as configurações que o jogador consegue montar antes de acender: as IGUAL em qualquer sentido; a que PENDE no da pedra (o dado está na mão)
const configs = [];
for (let m = 0; m < 1 << IGUAIS.length; m++) {
  const b = [...inicio];
  IGUAIS.forEach((k, j) => {
    if ((m >> j) & 1) b[k] = outra(GANG[k], inicio[k]);
  });
  configs.push(b);
}

console.log('── a rede e a regra ──');
{
  // a conta sem ordem (`queima`) e o motor quadro a quadro dão o mesmo em TODA montagem (até a que pende virada) e toda ignição, uma ou duas
  const dif = [];
  let n = 0;
  for (let m = 0; m < 1 << GANG.length; m++) {
    const b = GANG.map((s, k) => ((m >> k) & 1 ? outra(s, inicio[k]) : inicio[k]));
    for (let a = 0; a < 9; a++)
      for (let c = a; c < 9; c++) {
        const ss = a === c ? [a] : [a, c];
        const q = queima(rede(b), ss);
        const r = motor(b, ss);
        n++;
        if (q.p !== r.p || q.l !== r.l) dif.push(`${fmt(b, ss)}: conta ${q.p} / ${q.l}, motor ${r.p} / ${r.l}`);
      }
  }
  note(`(a conta sem ordem erra em ${dif.length} de ${n} casos, todos de uma calha cuja ponta baixa pega antes da alta: a poça queima ali e o fogo não sobe; daqui em diante tudo é contado pelo motor quadro a quadro)`);
  check(dif.every((d) => /conta .* \/ .*, motor .* \/ /.test(d)) && dif.length > 0, 'a ordem importa (e o verificador a conta): uma calha cuja ponta baixa pega primeiro se gasta');
}
check(GANG[PEND]?.t === 'PENDE' && GANG.filter((s) => s.t === 'PENDE').length === 1, `uma gangorra só PENDE (${GANG[PEND].e.join('–')}, a pedra na ponta do ${GANG[PEND].baixa}); ${IGUAIS.length} IGUAL`);
const sol = [];
for (const b of configs) for (let s = 0; s < 9; s++) if (escreve(b, [s])) sol.push({ b, s });
check(sol.length === 1, `uma resposta só entre ${configs.length * 9} combinações (${configs.length} montagens × 9 ignições): ${sol.map((x) => fmt(x.b, x.s)).join(' | ')}`);
const S = sol[0];
check(S && S.s === 8, 'o fogo vai no canto da FRENTE à DIREITA (8), não no centro');
const viradas = S ? IGUAIS.filter((k) => S.b[k] !== inicio[k]).map((k) => GANG[k].e.join('–')) : [];
const ficam = S ? IGUAIS.filter((k) => S.b[k] === inicio[k]).map((k) => GANG[k].e.join('–')) : [];
check(viradas.join() === '0–4,2–4,5–8' && ficam.join() === '1–2', `viram-se ${viradas.join(', ')} (as duas do desenho para fora do centro; a 5–8 para entrar no 8); a ${ficam.join()} fica (isca)`);
check(![...Array(9).keys()].some((s) => escreve(inicio, [s])), 'como a sala começa, nenhuma ignição escreve FAZER (é preciso virar)');

console.log('── as armadilhas ──');
// o hábito do Fio: fogo no centro, em qualquer montagem possível
check(!configs.some((b) => escreve(b, [4])), '«fogo no centro» (a lição do Fio) não escreve FAZER em nenhuma montagem possível');
const centroComPende = [];
for (let m = 0; m < 1 << GANG.length; m++) {
  const b = GANG.map((s, k) => ((m >> k) & 1 ? outra(s, inicio[k]) : inicio[k]));
  if (escreve(b, [4])) centroComPende.push(b);
}
check(centroComPende.length > 0 && centroComPende.every((b) => b[PEND] !== inicio[PEND]), `...ela só escreveria com a que PENDE virada para o 8 (${centroComPende.map((b) => fmt(b, 4)).join(' | ')}): o dado teria de estar nela e na mão ao mesmo tempo`);
// virar todas as IGUAL
const tudo = GANG.map((s, k) => (s.t === 'IGUAL' ? outra(s, inicio[k]) : inicio[k]));
check(![...Array(9).keys()].some((s) => escreve(tudo, [s])), '«virar todas as gangorras» não escreve FAZER com nenhuma ignição (o 2 vaza pela 1–2 para o 1)');
// virar só as do desenho (as que ligam dois pontos do glifo)
const pts = new Set(ALVO.p.split(',').map(Number));
const doDesenho = GANG.map((s, k) => (s.t === 'IGUAL' && pts.has(s.e[0]) && pts.has(s.e[1]) ? outra(s, inicio[k]) : inicio[k]));
check(![...Array(9).keys()].some((s) => escreve(doDesenho, [s])), '«virar só as do desenho» (0–4 e 2–4) não escreve FAZER: o 8 vaza pela 5–8 para o 5');
// o glifo lido ao contrário (espelho e de ponta-cabeça)
const espelho = (i) => Math.floor(i / 3) * 3 + (2 - (i % 3));
const cabeca = (i) => (2 - Math.floor(i / 3)) * 3 + (i % 3);
for (const [nome, f] of [['espelhado', espelho], ['de ponta-cabeça', cabeca]]) {
  const alvo = alvoDe({ p: g.p.map(f), l: g.l.map(([a, b]) => [f(a), f(b)]) });
  const esc = escreveCom(alvo);
  check(!configs.some((b) => [...Array(9).keys()].some((s) => esc(b, [s]))), `FAZER lido ${nome} não tem resposta (a sala não tem as calhas dele)`);
}

console.log('── cada pista é necessária ──');
// sem a pedra (a que pende viraria IGUAL): o centro também escreveria
{
  const cfg2 = [];
  for (let m = 0; m < 1 << GANG.length; m++) cfg2.push(GANG.map((s, k) => ((m >> k) & 1 ? outra(s, inicio[k]) : inicio[k])));
  const n2 = cfg2.reduce((a, b) => a + [...Array(9).keys()].filter((s) => escreve(b, [s])).length, 0);
  check(n2 > 1, `sem a pedra presa (a que pende como IGUAL) haveria ${n2} respostas: a pedra é a pista que tira o fogo do centro`);
}
// «ACENDER UM»: com duas ignições haveria outras respostas
{
  let n2 = 0;
  for (const b of configs) for (let a = 0; a < 9; a++) for (let c = a + 1; c < 9; c++) if (escreve(b, [a, c])) n2++;
  check(n2 > 0, `«ACENDER UM» é necessário: com duas ignições haveria mais ${n2} respostas (fogo no centro e no 8, por exemplo)`);
}
// o modelo inteiro: sem as linhas (só os pontos), outras respostas
{
  const soPontos = (baixa, s) => motor(baixa, s).p === ALVO.p;
  let n2 = 0;
  for (const b of configs) for (let s = 0; s < 9; s++) if (soPontos(b, [s])) n2++;
  note(`(só pelos pontos, sem as linhas, ${n2} resposta(s): aqui as linhas não tiram nem põem resposta, mas a Casa as lê, como no Fio)`);
}

console.log('── o espaço (3ª rodada) ──');
// nada se cruza: segmentos entre centros de casas que se cortam fora das pontas
const P = REDE.passo;
const pos = (i) => [((i % 3) - 1) * P, REDE.zc + (Math.floor(i / 3) - 1) * P];
const segs = [...FIXAS.map(([a, b]) => ({ a, b, nome: `canaleta ${a}→${b}` })), ...GANG.map((s) => ({ a: s.e[0], b: s.e[1], nome: `gangorra ${s.e.join('–')}` }))];
const cruza = (s, t) => {
  if (new Set([s.a, s.b, t.a, t.b]).size < 4) return false;
  const [p1, p2, p3, p4] = [pos(s.a), pos(s.b), pos(t.a), pos(t.b)];
  const d = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return d(p1, p2, p3) * d(p1, p2, p4) < 0 && d(p3, p4, p1) * d(p3, p4, p2) < 0;
};
const cruzes = [];
for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) if (cruza(segs[i], segs[j])) cruzes.push(`${segs[i].nome} × ${segs[j].nome}`);
check(cruzes.length === 0, `nenhuma canaleta passa por baixo de um eixo (nada se cruza)${cruzes.length ? ': ' + cruzes.join('; ') : ''}`);
check(segs.every((s) => { const [ra, ca] = [Math.floor(s.a / 3), s.a % 3]; const [rb, cb] = [Math.floor(s.b / 3), s.b % 3]; return Math.max(Math.abs(ra - rb), Math.abs(ca - cb)) === 1; }), 'toda ligação é entre vizinhas (de lado ou na diagonal)');
// a FICHA da 2ª rodada cruzava (a prova de que ela não cabia)
{
  const velha = [[3, 0], [5, 1], [7, 4], [1, 3], [7, 3], [1, 2], [0, 4], [2, 4], [4, 8]].map(([a, b]) => ({ a, b }));
  let n = 0;
  for (let i = 0; i < velha.length; i++) for (let j = i + 1; j < velha.length; j++) if (cruza(velha[i], velha[j])) n++;
  check(n === 2, `(a rede da 2ª rodada tinha ${n} cruzamentos: 1→3 sob o eixo da 0–4, 5→1 sob o da 2–4)`);
}
// as calhas: comprimento, folga dos braseiros, a ponta onde o dado vira
const C = REDE.calha;
const calhas = GANG.map((s) => {
  const [a, b] = [pos(s.e[0]), pos(s.e[1])];
  const D = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { s, a, b, D, L: D - 2 * C.folga };
});
check(calhas.every((c) => c.L / 2 - C.morto >= 2 * R - 0.05), `em toda calha cabe o dado (${(2 * R).toFixed(2)} m) entre o eixo (zona morta ${C.morto} m) e a ponta: a mais curta tem ${Math.min(...calhas.map((c) => c.L)).toFixed(2)} m`);
check(C.folga - 0.3 >= 0.25, `as pontas ficam a ${(C.folga - 0.3).toFixed(2)} m do fuste do braseiro (raio 0,3 m)`);
const ang = (c) => (Math.asin(C.ponta / (c.L / 2)) * 180) / Math.PI;
check(calhas.every((c) => ang(c) < 11.4), `a calha inclina no máximo ${Math.max(...calhas.map(ang)).toFixed(1)}° (abaixo dos 11,5° que o motor ainda trata como chão: o dado não quica nela)`);
{
  // o dado PARA em cima? O motor dá o dado por parado abaixo de 0,45 m/s no chão; numa rampa ele chega a g·senθ/atrito. O de Peso (g 30, atrito 7)
  // passa disso nas calhas curtas: escorregaria até o eixo. A sala o segura (`clampDie`: a pedra áspera da calha para o dado devagar, < GRIP)
  const ph = SCENE.match(/2: \{ speed: [\d.]+, up: [\d.]+, g: ([\d.]+), e: [\d.]+, fr: ([\d.]+) \}/);
  const vRest = num(/if \(ground && dieV\.length\(\) < ([\d.]+)\) restTimer/, 'o limiar de repouso');
  const [g2, fr2] = ph ? [+ph[1], +ph[2]] : [NaN, NaN];
  const vMax = Math.max(...calhas.map((c) => (g2 * Math.sin((ang(c) * Math.PI) / 180)) / fr2));
  const grip = /const GRIP = ([\d.]+)/.exec(SRC);
  const segura = grip && /clampDie\(p, vel, e, R\) \{[\s\S]{0,600}gg\.top\(p\.x, p\.z\)[\s\S]{0,200}< GRIP\) \{\s*vel\.x = 0;\s*vel\.z = 0;/.test(SRC);
  note(`o dado de Peso numa calha, sem nada que o segure, chega a ${vMax.toFixed(2)} m/s (o motor o dá por parado abaixo de ${vRest} m/s): ${vMax < vRest ? 'pararia sozinho' : 'escorregaria até o eixo'}`);
  check(vMax < vRest * 0.8 || (segura && +grip[1] > vRest), `o dado posto numa calha fica onde foi posto${segura ? ` (a calha o segura abaixo de ${grip[1]} m/s)` : ''}`);
}
note(`inclinação: ${calhas.map((c) => `${c.s.e.join('–')} ${ang(c).toFixed(1)}° (ponta ±${C.ponta} m em ${c.L.toFixed(2)} m)`).join(', ')}`);
// alcance: de algum lugar livre do chão (ou do mirante), o olho alcança cada ponta de cada calha (a meio caminho entre o eixo e a ponta, em
// cima da calha) a menos de PLACE_RANGE, com a linha livre dos braseiros
const BR = 0.3; // o fuste e a cesta do braseiro
const obst = [];
for (let i = 0; i < 9; i++) obst.push({ x: pos(i)[0], z: pos(i)[1], r: 0.5 + 0.3 });
const livre = (x, z) => {
  const { RX, Z0, Z1 } = REDE.sala;
  if (Math.abs(x) > RX - 0.3 || z < Z0 + 0.3 || z > Z1 - 0.3) return false;
  if (obst.some((o) => Math.abs(x - o.x) < 0.8 && Math.abs(z - o.z) < 0.8)) return false;
  for (const c of calhas) {
    const u = [(c.b[0] - c.a[0]) / c.D, (c.b[1] - c.a[1]) / c.D];
    const m = [(c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2];
    const s = (x - m[0]) * u[0] + (z - m[1]) * u[1];
    const t = -(x - m[0]) * u[1] + (z - m[1]) * u[0];
    if (Math.abs(s) < c.L / 2 + 0.3 && Math.abs(t) < C.largura / 2 + 0.3) return false;
  }
  const M = REDE.mirante;
  if (Math.abs(x) < M.x + M.lado && z > M.z0 - 0.3 && z < M.z1 + M.escada) return false; // (o mirante e as escadas: fora da conta do chão)
  return true;
};
const vistaLivre = (o, p) => {
  // o raio do olho até o ponto não passa por dentro de um braseiro (cilindro de 0,3 m até 1,1 m)
  for (let i = 0; i < 9; i++) {
    const [bx, bz] = pos(i);
    for (let k = 1; k < 30; k++) {
      const t = k / 30;
      const x = o[0] + (p[0] - o[0]) * t;
      const y = o[1] + (p[1] - o[1]) * t;
      const z = o[2] + (p[2] - o[2]) * t;
      if (y < 1.15 && Math.hypot(x - bx, z - bz) < BR) return false;
    }
  }
  return true;
};
let alcanceOk = true;
const piores = [];
for (const c of calhas) {
  for (const sgn of [-1, 1]) {
    const u = [(c.b[0] - c.a[0]) / c.D, (c.b[1] - c.a[1]) / c.D];
    const m = [(c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2];
    const sAlvo = sgn * (C.morto + (c.L / 2 - C.morto) / 2);
    const alvo = [m[0] + u[0] * sAlvo, C.eixo + 0.08 + C.ponta, m[1] + u[1] * sAlvo];
    let best = Infinity;
    for (let x = -REDE.sala.RX; x <= REDE.sala.RX; x += 0.2)
      for (let z = REDE.sala.Z0; z <= REDE.sala.Z1; z += 0.2) {
        if (!livre(x, z)) continue;
        const o = [x, EYE, z];
        const d = Math.hypot(alvo[0] - x, alvo[1] - EYE, alvo[2] - z);
        if (d < best && d <= PLACE_RANGE && vistaLivre(o, alvo)) best = d;
      }
    const ponta = sgn < 0 ? c.s.e[0] : c.s.e[1];
    piores.push(`${c.s.e.join('–')} (ponta do ${ponta}) ${best.toFixed(2)} m`);
    if (!(best <= PLACE_RANGE - 0.4)) alcanceOk = false;
  }
}
check(alcanceOk, `as duas pontas de cada calha se alcançam do chão livre, com folga de 0,4 m no posicionar (${PLACE_RANGE} m)`);
note(`a mira mais perto de cada ponta: ${piores.join(', ')}`);
// a leitura: do mirante, o modelo e a cópia por cima das chamas; as calhas vistas de cima
{
  const M = REDE.mirante;
  const olho = [0, M.y + EYE, M.z0 + 0.4];
  const chama = 1.95; // o alto da chama do braseiro aceso
  let folga = Infinity;
  for (const alvo of [REDE.parede.modelo, REDE.parede.copia]) {
    const p = [alvo[0], alvo[1] - alvo[2] / 2, REDE.sala.Z0];
    for (let i = 0; i < 9; i++) {
      const [bx, bz] = pos(i);
      const t = (bz - olho[2]) / (p[2] - olho[2]);
      if (t <= 0 || t >= 1) continue;
      const x = olho[0] + (p[0] - olho[0]) * t;
      if (Math.abs(x - bx) > 0.6) continue;
      folga = Math.min(folga, olho[1] + (p[1] - olho[1]) * t - chama);
    }
  }
  check(folga > 0.3, `do mirante, o pé do modelo e da cópia passa ${folga.toFixed(2)} m acima das chamas acesas`);
  const dep = calhas.map((c) => {
    const m = [(c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2];
    return (Math.atan2(olho[1] - C.eixo, Math.hypot(m[0] - olho[0], m[1] - olho[2])) * 180) / Math.PI;
  });
  check(Math.min(...dep) >= 14, `do mirante (olho a ${olho[1].toFixed(1)} m), a calha mais longe é vista ${Math.min(...dep).toFixed(0)}° para baixo (do chão da entrada seria uns 9°)`);
  check(REDE.parede.modelo[1] + REDE.parede.modelo[2] / 2 < REDE.sala.TETO - 0.15 && REDE.parede.modelo[1] - REDE.parede.modelo[2] / 2 > 2.75, 'FAZER fica sobre o arco (acima de 2,65 m) e abaixo do teto');
}

console.log('── o tempo: segurar a que pende DEPOIS de acender não chega a tempo ──');
// o mais rápido que o dado volta a pesar numa calha depois que o fogo começa a correr: a cena do dado queimando devolve o dado à mão e só
// então o relógio do fogo anda (a sala para o fogo enquanto o motor está ocupado); trocar de face é uma tecla; arremessar a 1 m leva ~0,1 s de
// voo; o dado só pesa em repouso (REST_T); posicionar leva PLACE_ANIM. Depois a calha vira (`vira`) e o óleo escorre (`oleo`).
const T_PESA = Math.min(PLACE_ANIM, 0.1) + REST_T;
const T_LATE = T_PESA + REDE.vira + REDE.oleo;
check(pausaNaCena, 'o fogo da sala não corre durante a cena do dado queimando (o relógio começa com o dado já na mão)');
note(`o dado pesa no mínimo ${T_PESA.toFixed(2)} s depois do fogo começar; a calha virada assenta ${T_LATE.toFixed(2)} s depois; o fogo corre uma calha em ${REDE.corre} s`);
// a simulação com tempo: as calhas cujas duas pontas ainda estão apagadas em T_LATE podem ter sido viradas para qualquer lado (até a que pende,
// segura): isso é MAIS do que o jogador consegue (um dado só), e mesmo assim nenhuma resposta nova aparece
const tempos = (baixa, s) => motor(baixa, [s]).t; // (quando cada casa acende, sem nada virar depois: o motor, com as poças que queimam)
const extra = [];
for (const b of configs)
  for (let s = 0; s < 9; s++) {
    const t = tempos(b, s);
    const livres = GANG.map((x, k) => k).filter((k) => t[GANG[k].e[0]] > T_LATE && t[GANG[k].e[1]] > T_LATE);
    for (let m = 0; m < 1 << livres.length; m++) {
      const bb = [...b];
      livres.forEach((k, j) => {
        if ((m >> j) & 1) bb[k] = outra(GANG[k], bb[k]);
      });
      if (escreve(bb, [s]) && !(s === S.s && bb.join() === S.b.join())) extra.push(fmt(bb, s));
    }
  }
check(extra.length === 0, `com as viradas a tempo (até as impossíveis), nenhuma resposta nova${extra.length ? ': ' + extra.join(' | ') : ''}`);
{
  // a folga: a tentação mais curta (fogo numa ponta do desenho, 0 ou 2, e a que pende segurada antes de o fogo chegar ao centro)
  const folga = T_LATE - REDE.corre;
  check(folga > 0.5, `a tentação de segurar a que pende depois de acender no 0 ou no 2 perde por ${folga.toFixed(2)} s: o centro acende em ${REDE.corre} s e a calha só assenta em ${T_LATE.toFixed(2)} s`);
}

console.log('── testar à força ──');
// o tempo de uma tentativa: virar k calhas (andar até a ponta, posicionar, ver virar, recolher: ~5 s cada), acender (~2 s), o fogo correr, a
// Casa esperar 2 s parado, o erro aparecer 3 s e o escuro 2,5 s (no escuro a Casa repõe as calhas: cada tentativa vira tudo de novo)
const T_VIRA = 5;
const tTent = (b, s) => {
  const k = IGUAIS.filter((i) => b[i] !== inicio[i]).length;
  const t = tempos(b, s);
  const fim = Math.max(...t.filter((v) => v < Infinity));
  return k * T_VIRA + 2 + fim + 2 + 3 + 2.5;
};
const todas = configs.flatMap((b) => [...Array(9).keys()].map((s) => ({ b, s })));
const media = todas.reduce((a, x) => a + tTent(x.b, x.s), 0) / todas.length;
const nAcaso = (todas.length + 1) / 2;
note(`ao acaso (sem repetir): ${nAcaso.toFixed(1)} tentativas de ~${media.toFixed(0)} s em média ≈ ${((nAcaso * media) / 60).toFixed(0)} min`);
// só acender, sem virar nada
check(![...Array(9).keys()].some((s) => escreve(inicio, [s])), 'quem só acende (sem virar) testa os 9 braseiros e não sai: a sala pede o Peso');
// só as ignições nos pontos do glifo, todas as montagens, em ordem de menos viradas
{
  const ord = configs.map((b) => ({ b, k: IGUAIS.filter((i) => b[i] !== inicio[i]).length })).sort((x, y) => x.k - y.k);
  let n = 0;
  let tt = 0;
  let achou = false;
  for (const { b } of ord) {
    for (const s of [4, 0, 2, 8]) {
      n++;
      tt += tTent(b, s);
      if (escreve(b, [s])) {
        achou = true;
        break;
      }
    }
    if (achou) break;
  }
  note(`quem testa só os pontos do glifo (centro primeiro), montagem por montagem, das que viram menos às que viram mais: ${n} tentativas, ~${(tt / 60).toFixed(0)} min`);
}
// quem entendeu a que pende (fogo no 8) e testa as montagens
{
  const n = configs.length;
  const t8 = configs.reduce((a, b) => a + tTent(b, 8), 0) / n;
  note(`quem entendeu a que pende (o fogo tem de ser no 8) e testa as ${n} montagens: ${((n + 1) / 2).toFixed(1)} na média, ~${(((n + 1) / 2) * t8 / 60).toFixed(1)} min`);
}
// quem entendeu também as linhas do desenho (0–4 e 2–4 para fora) e não as calhas de fora
{
  const rest = configs.filter((b) => b[0] === S.b[0] && b[1] === S.b[1]);
  note(`quem virou as duas do desenho e acende no 8, mas não olhou as calhas de fora: ${rest.length} montagens (${((rest.length + 1) / 2).toFixed(1)} na média); o erro mostra o vazamento correndo para o 1 ou para o 5`);
}
note('quem lê tudo: 1 (três viradas e um fogo, ~30 s)');
// o que cada erro mostra
{
  const r = motor(doDesenho, [8]);
  note(`o erro mais provável («só as do desenho», fogo no 8) acende ${r.p} e queima ${r.l}: o 5 e a calha 5–8 a mais, à vista no chão e na cópia`);
  const rc = motor(S.b, [4]);
  note(`«fogo no centro» com as três viradas certas acende ${rc.p} e queima ${rc.l}: falta o rabo (4–8), e a poça da que pende queima no centro`);
}

console.log(fail ? '\nFALHOU' : '\nOK: As Gangorras têm uma resposta só, o centro e o «virar tudo» não fecham, e segurar depois de acender não chega a tempo.');
process.exit(fail ? 1 : 0);
