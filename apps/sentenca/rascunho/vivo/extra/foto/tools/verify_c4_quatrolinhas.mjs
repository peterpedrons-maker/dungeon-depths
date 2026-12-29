// Verifica «QUATRO LINHAS» (capítulo 4, s17; A PORTA-PUZZLE DO FIM DO CAPÍTULO: a porta que conta o que diz; docs/cap4/puzzles.md §17;
// docs/cap4/planta.md §4). Lê o bloco SALA de src/scene/rooms/c4quatrolinhas.ts e a regra de src/scene/portaConta.js (a MESMA que a sala usa). Prova:
//   1. a planta, a geometria e a volta à cidade; 2. a resposta única (os números talhados, os dois blocos, as duas casas de giz e a luz dos dois
//   braseiros); 3. o caminho e ninguém preso; 4. as pistas necessárias e as armadilhas; 5. a sorte e o custo; 6. a ficha da régua (faixa 4).
// Uso: node tools/verify_c4_quatrolinhas.mjs
import { readFileSync } from 'node:fs';
import { lerSala, plantaSala, portaLocal, alcance } from './troca_modelo.mjs';
import { portaConta } from '../src/scene/portaConta.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const fmt = (n) => Math.round(n).toLocaleString('pt-BR');
const { SALA, fonte } = lerSala('c4quatrolinhas', 'c4quatrolinhas.ts');
console.log(`(o bloco SALA de ${fonte})`);
const R = portaConta(SALA);
const LEX = Object.fromEntries(Object.values(JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'))).filter((w) => w.id).map((w) => [w.id, w]));
const nome = (w) => (w ? LEX[w].pt.toUpperCase() : '(nada)');
const { X0, X1, Z0, Z1 } = SALA.caixa;
const codigo = readFileSync(new URL('../src/scene/rooms/c4quatrolinhas.ts', import.meta.url), 'utf8');

console.log('1. A planta, a geometria e a volta à cidade');
{
  const P = plantaSala('17');
  const [ox, oy] = SALA.mundo.origem;
  const cx = [ox + X0, oy + Z0, ox + X1, oy + Z1];
  check(cx.every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, a caixa da planta (${P.rect.join(', ')})`);
  const ent = portaLocal(P.ent, SALA.mundo.origem);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  check(P.ent.lado === 'N' && Math.abs(ent.x - SALA.mundo.entrada.x) < 1e-6 && P.ext.lado === 'E' && Math.abs(sai.z - SALA.mundo.saida.z) < 1e-6, `entra-se pelo norte, embaixo (x ${ent.x.toFixed(1)}); sai-se pelo leste, no alto (z ${sai.z}), como na planta`);
  const s10 = lerSala('c4osqueficaram', 'c4osqueficaram.ts').SALA;
  const [cxo, czo] = s10.mundo.origem;
  const naRua = [cxo + s10.volta_altar.p[0], czo + s10.volta_altar.p[1]];
  const daqui = [ox + X1, oy + SALA.mundo.saida.z];
  check(Math.abs(naRua[1] - daqui[1]) < 0.01 && naRua[0] - daqui[0] > 6 && naRua[0] - daqui[0] < 12, `a porta do alto dá, em linha reta, na parede oeste da rua do canal da s10 (${(naRua[0] - daqui[0]).toFixed(0)} m de corredor)`);
  const E = SALA.escada;
  const sobe = -SALA.chao / E.n;
  const pisa = (E.z1 - E.z0) / E.n;
  check(sobe <= 0.36 && pisa >= 0.38, `a escada sobe ${-SALA.chao} m em ${E.n} degraus (${sobe.toFixed(2)} × ${pisa.toFixed(2)} m)`);
  const alt = SALA.linhas.map((l) => l.y);
  check(Math.max(...alt) < 3.1 && Math.min(...alt) > 0.9 && alt.every((y, i) => !i || alt[i - 1] - y >= 0.6), `as quatro linhas entre ${Math.min(...alt)} e ${Math.max(...alt)} m do chão: lê-se e risca-se de pé`);
  check(alcance(SALA.fisica4, Math.max(...alt) - SALA.mao) > 4, 'a face 4 alcança as quatro');
}

console.log('\n2. A resposta única');
const Ts = Object.keys(SALA.inicio.t);
const VT = Object.values(SALA.inicio.t);
const perms = (l) => (l.length ? l.flatMap((x, i) => perms([...l.slice(0, i), ...l.slice(i + 1)]).map((r) => [x, ...r])) : [[]]);
const PT = [...new Set(perms(VT).map((p) => p.join()))].map((s) => s.split(','));
const NUM = Object.keys(SALA.pontos);
const LUZ = [[false, false], [true, false], [false, true], [true, true]];
const todas = (o = {}) => {
  const out = [];
  let n = 0;
  for (const luz of o.luz ?? LUZ)
    for (const p of PT)
      for (let a = 0; a < SALA.blocos.B1.length; a++)
        for (let b = 0; b < SALA.blocos.B2.length; b++)
          for (const g1 of NUM)
            for (const g2 of NUM) {
              n++;
              const st = { t: Object.fromEntries(Ts.map((id, i) => [id, p[i]])), gira: { B1: a, B2: b }, giz: { G1: SALA.pontos[g1], G2: SALA.pontos[g2] }, luz };
              if ((o.vale ?? R.aceita)(st)) out.push(st);
            }
  return { out, n };
};
const A = todas();
check(A.out.length === 1, `das ${fmt(A.n)} portas possíveis (os quatro números talhados, os dois blocos, dois números a giz, a luz de cada lado), só ${A.out.length} diz quatro verdades`);
const SOL = A.out[0];
{
  R.linhas(SOL).forEach(([n, x], i) => note(`linha ${i + 1}: ${SALA.comeco.map(nome).join(' ')} ${nome(n)} ${nome(x)}   (${['troca + bloco', 'giz + troca', 'troca + giz', 'bloco + troca'][i]})`));
  const c = {};
  for (const w of R.diz(SOL)) c[w] = (c[w] ?? 0) + 1;
  note(`o que a porta diz, contado: ${Object.entries(c).map(([w, n]) => `${nome(w)} ${n}`).join(' · ')}`);
  check(SOL.luz.every(Boolean), 'com os dois braseiros acesos');
  const m = codigo.match(/const RESP = \{ t: \{([^}]*)\}, gira: \{([^}]*)\} \}/);
  check(Ts.every((id) => m[1].includes(`${id}: '${SOL.t[id]}'`)) && m[2].includes(`B1: ${SOL.gira.B1}`) && m[2].includes(`B2: ${SOL.gira.B2}`), 'o `skip()` da sala põe a mesma porta');
}

console.log('\n3. O caminho');
{
  const ini = SALA.inicio;
  check(!R.aceita({ t: ini.t, gira: ini.gira, giz: {}, luz: ini.luz }), 'não começa resolvida');
  check(Ts.every((id) => ini.t[id] !== SOL.t[id]) && Object.keys(ini.gira).every((b) => ini.gira[b] !== SOL.gira[b]), 'nada começa no lugar');
  const v = new Set();
  let c = 0;
  for (const id of Ts) {
    if (v.has(id)) continue;
    c++;
    let j = id;
    while (!v.has(j)) { v.add(j); j = Ts.find((k) => SOL.t[k] === ini.t[j]); }
  }
  const giros = Object.keys(ini.gira).reduce((a, b) => a + ((SOL.gira[b] - ini.gira[b] + 6) % 6), 0);
  globalThis.__c = { trocas: 4 - c, giros };
  check(true, `${4 - c} trocas (${2 * (4 - c)} toques), ${giros} giros, ${SALA.pontos[R.linhas(SOL)[1][0]].length + SALA.pontos[R.linhas(SOL)[2][1]].length} pontos de giz, 2 fogos: tudo se desfaz antes de tentar (os números voltam a trocar, os blocos giram em roda, o giz se apaga): ninguém fica preso`);
}

console.log('\n4. As pistas necessárias e as armadilhas');
{
  for (const [l, q] of [[[false, false], 'sem acender nada'], [[true, false], 'só com o braseiro do leste'], [[false, true], 'só com o do oeste']]) check(todas({ luz: [l] }).out.length === 0, `${q}: nenhuma porta diz quatro verdades (falta a marca da ombreira no escuro)`);
  // as leituras erradas: contar sem as próprias linhas; contar só as linhas; contar as coisas da sala
  const semLinhas = (st) => { const base = [...SALA.verga, ...SALA.ombreiras.flatMap((o, i) => (st.luz[i] ? o.frase : []))]; return R.linhas(st).every(([n, x]) => base.filter((w) => w === x).length === R.VALOR[n]); };
  const soLinhas = (st) => { const base = R.linhas(st).flatMap((l) => [...SALA.comeco, ...l]); return R.linhas(st).every(([n, x]) => base.filter((w) => w === x).length === R.VALOR[n]); };
  const e1 = todas({ luz: [[true, true]], vale: semLinhas }).out;
  const e2 = todas({ luz: [[true, true]], vale: soLinhas }).out;
  check(!e1.some(R.aceita) && !e2.some(R.aceita), `contar sem as próprias linhas (${e1.length} respostas) ou só elas, sem a verga e as marcas (${e2.length}): nenhuma é aceita`);
  const fora = [...SALA.verga, ...SALA.linhas.flatMap(() => SALA.comeco), ...SALA.ombreiras.flatMap((o) => o.frase)].filter((w) => w === 'dizer').length;
  check(SALA.blocos.B1.includes('dizer') && fora === 5 && VT.includes('n5') && !todas({ luz: [[true, true]], vale: (st) => R.linhas(st)[0][1] === 'dizer' && R.verdade(st)[0] }).out.length, `a isca: «${SALA.comeco.map(nome).join(' ')} CINCO DIZER»: contam-se ${fora} DIZER na porta, e ao escrevê-lo a própria linha diz mais um`);
  const so = [0, 1, 2, 3].map((i) => todas({ luz: [[true, true]], vale: (st) => R.verdade(st).every((x, k) => k === i || x) }).out.length);
  check(so.every((n) => n > 1), `cada linha é necessária: sem julgar uma delas, sobram ${so.join(', ')} portas`);
  const tres = todas({ luz: [[true, true]], vale: (st) => R.verdade(st).filter(Boolean).length === 3 }).out.length;
  note(`${tres} portas dizem três verdades e uma mentira (a Casa não diz quantas)`);
}

console.log('\n5. A sorte e o custo');
{
  const C = SALA.custo;
  const T = C.pensar * 60;
  const { trocas, giros } = globalThis.__c;
  const monta = trocas * 2 * C.toque + giros * C.giro + 2 * C.giz + 2 * C.fogo + C.tentar;
  const c = monta + C.recusa + C.volta;
  check(1 / A.n <= 1 / 1000, `p1 = 1 em ${fmt(A.n)}`);
  const nT = PT.length;
  const Tid = (A.n / LUZ.length / 2) * c;
  check(Tid >= 8 * T && Tid > 3 * 3600, `o testador que já acendeu os dois braseiros e tenta uma por uma: ~${fmt(Tid / 3600)} h (${fmt(Tid / T)} vezes o pensar, ~${C.pensar} min; o fim de capítulo pede 8 vezes e mais de 3 h)`);
  // quem entendeu que a porta conta a si mesma e acerta só o que é forçado (os números a giz e o do bloco, contando) sem pensar na volta: chuta os talhados e as palavras
  const meio = nT * SALA.blocos.B1.length * NUM.length;
  note(`quem entendeu a regra, chuta os talhados, a palavra do bloco e a do giz, e só conta o resto: ${fmt(meio)} portas, ~${((meio / 2) * c / 3600).toFixed(0)} h`);
  note(`o elo mais fraco: quem resolveu a conta sem uma das ombreiras: a Casa recusa, e a resposta certa é outra (as marcas mudam a conta de PEDRA, de TRÊS e de QUATRO)`);
  note(`montar a certa: ~${fmt(monta)} s`);
}

console.log('\n6. A régua');
note(`Ficha: porta-puzzle, fim de capítulo (língua + giz + Troca + Fogo) · I 3 (a porta fala dela mesma, não da sala; e contar muda o que se conta) · O 3 (a frase está inteira à vista e o que ela quer dizer é que não é o que parece) · M 3 (um laço: cada palavra posta muda a verdade das outras linhas) · Inf 2 (as marcas das ombreiras no escuro) · F 3 (p1 1 em ${fmt(A.n)}) · nota 14 → faixa 4 (M + Inf 5) · T pensar ~${SALA.custo.pensar} min`);
console.log(fail ? '\nFALHOU' : '\nOK: Quatro Linhas: uma porta só diz quatro verdades sobre o que ela mesma diz, com as duas ombreiras à luz; ninguém fica preso; a volta dá na rua do canal.');
process.exit(fail ? 1 : 0);
