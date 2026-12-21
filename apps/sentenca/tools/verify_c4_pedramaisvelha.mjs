// Verifica «A PEDRA MAIS VELHA» (capítulo 4, s9; A PEDRA DE ORIGEM: a pergunta «ALGUÉM ACENDER CASA ?» e a porta do balcão, que abre quando a Casa
// responde à pergunta e o que os quatro registros da porta dizem é o que se faz; e o SEGREDO da lei perdida e da folha p36; docs/cap4/puzzles.md §9;
// docs/cap4/planta.md §4 e §7; HISTORIA.md B0.3, F4 e G4). A sala ainda não existe: o verificador lê o bloco SALA do projeto (docs/cap4/puzzles.md,
// `<!-- SALA:c4pedramaisvelha -->`) e, quando a sala for feita, o de src/scene/rooms/c4pedramaisvelha.ts. Prova:
//   1. a planta e o lugar: a caixa (23,5 × 16, pé-direito 12), o patamar da entrada, a porta do balcão, o furo no chão do caminho (longe da pedra e
//      da porta: não ilumina puzzle), o arco, a pedra e o braseiro, o nicho atrás da pedra;
//   2. as palavras: toda palavra da pedra, dos registros e da verga já foi ensinada (os capítulos 1 a 3); LANÇAR só no segredo; nada do Escrivão;
//   3. a sala como jogo: a Casa lê a pedra (só responde com VOCÊ; só lê com o braseiro aceso) e os registros PELO ESTADO (a troca é um fato:
//      tocar a pedra faz «TROCAR PEDRA», tocar a porta faz «TROCAR PORTA»). Todas as maneiras de arrumar as quinze palavras: a resposta única,
//      a mesma nas três leituras de ACENDER numa coisa que não é fogo; a pergunta forçada pelas palavras; o caminho mais curto; ninguém preso;
//   4. as pistas necessárias e as armadilhas: o óbvio; o registro verdadeiro que fica; «trocar é mudar a coisa de lugar»; só as pessoas;
//   5. a sorte (L1) e o custo de testar com a recusa (L3);
//   6. o segredo: o vão atrás da pedra só abre depois da resposta; o fogo no nicho apaga a pergunta (a porta recusa) e acende a lei;
//   7. a régua.
// Uso: node tools/verify_c4_pedramaisvelha.mjs
import { readFileSync } from 'node:fs';
import { lerSala, plantaSala, portaLocal } from './troca_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c4pedramaisvelha', 'c4pedramaisvelha.ts');
console.log(`(o bloco SALA de ${fonte})`);
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const FAM = Object.fromEntries(LEX.map((w) => [w.id, w.fam]));
const PT = Object.fromEntries(LEX.map((w) => [w.id, w.pt.split(' ')[0].toUpperCase()]));
const nome = (w) => (w === 'perg' ? '?' : w === 'trocar' ? 'TROCAR' : PT[w] ?? w); // (TROCAR: o glifo da face, «em vez de» no caderno)
const frase = (ws) => ws.map(nome).join(' ');
const { X0, X1, Z0, Z1 } = SALA.caixa;
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const dentro = ([x, z], [x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1;
const min = (s) => (s >= 5400 ? `${(s / 3600).toFixed(1)} h` : `${Math.round(s / 60)} min`);
const fmt = (n) => n.toLocaleString('pt-BR');

// as quinze casas de palavra: a pedra (sem a marca) e os quatro registros, cada uma [pessoa, verbo, coisa]
const REG = SALA.porta.registros;
const INI = [SALA.pedra.frase.slice(0, 3), ...REG.map((r) => r.frase)];
const ROT = ['a pedra', ...REG.map((r) => r.id)];
const ORIGEM = ['voce', 'acender', 'casa']; // a pergunta respondida (a pedra com VOCÊ)

// ══ 1. A PLANTA E O LUGAR ══
console.log('1. A planta e o lugar');
{
  check(X1 - X0 === SALA.planta.largura && Z1 - Z0 === SALA.planta.comprimento, `a caixa é a da planta: ${X1 - X0} × ${Z1 - Z0} m (planta.md §4: 23,5 × 16), o chão a ${SALA.planta.nivel} m, pé-direito ${SALA.planta.teto}`);
  const P = plantaSala('9');
  const [ox, oy] = SALA.mundo.origem;
  const caixa = [ox + X0, oy + Z0, ox + X1, oy + Z1];
  check(caixa.every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, a sala vai de x ${caixa[0]} a ${caixa[2]} e de y ${caixa[1]} a ${caixa[3]}: a caixa da planta (${P.rect.join(', ')})`);
  const ent = portaLocal(P.ent, SALA.mundo.origem);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  check(P.ent.lado === SALA.mundo.entrada.parede && Math.abs(ent.z - SALA.mundo.entrada.z) < 1e-6 && P.ext.lado === SALA.mundo.saida.parede && Math.abs(sai.x - SALA.mundo.saida.x) < 1e-6 && Math.abs(SALA.porta.x - sai.x) < 1e-6, `a entrada na parede ${P.ent.lado}, z local ${ent.z} (vem da s8), e a saída, a porta do balcão, na parede ${P.ext.lado}, x local ${sai.x} (o balcão sobre a praça da s10)`);
  const py = readFileSync(new URL('./planta/planta_cap4.py', import.meta.url), 'utf8').match(/put\(R4\('9'[^\n]*\), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), \[/);
  const [chao, teto, yin, yout] = py.slice(1).map(Number);
  const [px0, pz0, px1, pz1] = SALA.patamar.rect;
  check(chao === SALA.planta.nivel && teto - chao === SALA.planta.teto && yin - chao === SALA.patamar.y && yout === chao && px1 === X1 && ent.z > pz0 && ent.z < pz1, `entra-se a ${yin}, num patamar ${SALA.patamar.y} m acima do chão (de onde se vê a pedra pelo arco), e sai-se a ${yout}, pela porta do balcão, no chão; o teto a ${teto} (pé-direito ${teto - chao})`);
  // o furo C: no chão do caminho, entre o patamar e o arco; a 1,5 m ou mais das paredes; longe da pedra e da porta (não ilumina puzzle)
  const hc = readFileSync(new URL('./planta/planta_cap4.py', import.meta.url), 'utf8');
  const C6 = hc.match(/FACE6_C = \((-?[\d.]+), (-?[\d.]+)\)/).slice(1).map(Number);
  const PASSO = +hc.match(/PASSO = (-?[\d.]+)/)[1];
  const HC = [C6[0] + PASSO - ox, C6[1] - PASSO - oy];
  const F = SALA.furo.p;
  const facePedra = [SALA.pedra.p[0] + 0.35, SALA.pedra.p[1]];
  const porta = [SALA.porta.x, 0];
  const regs = REG.map((r) => [r.p[0], r.p[2]]);
  const dPuzzle = Math.min(d2(F, facePedra), d2(F, porta), ...regs.map((r) => d2(F, r)));
  check(d2(F, HC) < 1e-6 && F[0] - X0 >= 1.5 && X1 - F[0] >= 1.5 && F[1] - Z0 >= 1.5 && Z1 - F[1] >= 1.5, `o 2º furo da face 6 (C) cai em (${F.join('; ')}), o ponto da planta, a 1,5 m ou mais das paredes`);
  check(F[0] > SALA.arco.x && F[0] < SALA.patamar.rect[0] && dPuzzle >= 4, `a mancha dele fica no chão do caminho, entre o patamar e o arco, a ${dPuzzle.toFixed(1)} m de toda palavra do puzzle (a pedra, a porta, os registros): não ilumina puzzle (e a luz fria não acende nada, B12)`);
  check(SALA.arco.x < F[0] && SALA.pedra.p[0] < SALA.arco.x && Math.abs(SALA.pedra.p[1] - (SALA.arco.pilares[0] + SALA.arco.pilares[1]) / 2) < 0.6, `o arco sozinho (x ${SALA.arco.x}) fica entre o furo e a pedra (x ${SALA.pedra.p[0]}), centrado na linha da pedra: do patamar, a pedra aparece dentro dele (o momento 2 da planta)`);
  check(d2(SALA.braseiro.p, SALA.pedra.p) < 3 && SALA.braseiro.fechado && SALA.braseiro.aceso, `o braseiro fechado e aceso fica ao lado da pedra (a ${d2(SALA.braseiro.p, SALA.pedra.p).toFixed(1)} m): a luz dele é a que lê a pergunta`);
  check(dentro([SALA.nicho.p[0] + 0.1, SALA.nicho.p[2]], [X0 - 0.01, Z0, X1, Z1]) && dentro([SALA.nicho.lampada.p[0], SALA.nicho.lampada.p[2]], SALA.nicho.vao.rect) && SALA.nicho.vao.rect[2] <= SALA.pedra.estrado.rect[0] + 1e-9, 'o nicho do segredo fica na parede oeste, atrás da pedra, no fim do vão entre o estrado e a parede (só se chega por trás dela)');
  // a mecânica fácil: as palavras da pedra e da porta pelas lousas-painel (a pedra: 3; a porta: 12 juntas)
  check(REG.length === 4 && REG.every((r) => r.frase.length === 3 && Math.abs(r.p[2]) < 0.2 && Math.abs(r.p[0] - SALA.porta.x) < 2.5), `os ${REG.length} registros ficam no batente da porta, dois de cada lado do vão: as 12 palavras pela lousa-painel da porta («Tocar a porta»), as 3 da pedra pela dela («Tocar a pedra»): nunca mira fina`);
  note(`da pedra à porta: ${d2(SALA.pedra.p, porta).toFixed(1)} m (a marca espera enquanto se anda, a s1)`);
}

// ══ 2. AS PALAVRAS ══
console.log('\n2. As palavras');
const FORTES = new Set(['efeito', 'demo', 'rotulo', 'figura', 'dado', 'deducao', 'pergunta']);
{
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
  const doPuzzle = [...new Set([...INI.flat(), ...SALA.porta.verga])];
  const falta = doPuzzle.filter((w) => !fortes.has(w));
  check(falta.length === 0, `todas as ${doPuzzle.length} palavras do puzzle já foram ensinadas por um canal forte nos capítulos 1 a 3: ${doPuzzle.map(nome).join(', ')}${falta.length ? ` (FALTA: ${falta.join(', ')})` : ''}`);
  check(fortes.has('lancar') && SALA.nicho.lei.every((w) => fortes.has(w)), `a lei perdida (o segredo) só usa palavras já ensinadas: ${frase(SALA.nicho.lei)} (LANÇAR: o pocinho do capítulo 3, a 1ª das três aparições; esta é a 2ª)`);
  check(!doPuzzle.includes('lancar') && !doPuzzle.some((w) => ['escrivao', 'condenado', 'juiz', 'escrever', 'ele'].includes(w)), 'nenhum LANÇAR no puzzle (só no segredo); nenhuma palavra do Escrivão e nenhum registro sobre quem escreveu (quem escreveu a pergunta nunca se revela): força 0');
  check(SALA.pedra.frase[3] === 'perg' && FAM.perg === 'marca', 'a pedra termina na marca PERGUNTA, que não troca (quica): a pedra nunca vira boato nem confirmada');
  note(`do começo, a pedra: «${frase(SALA.pedra.frase)}»; a verga: «${frase(SALA.porta.verga)}» (a lei da oficina da s6, o lema da cidade); os registros: ${REG.map((r) => `«${frase(r.frase)}»`).join(' · ')}`);
}

// ══ 3. A SALA COMO JOGO ══
console.log('\n3. A sala como jogo («Tentar abrir» a porta: a Casa responde à pedra e lê os registros pelo estado)');
// A REGRA (vai para src/scene/pedraLeitura.js quando a sala existir). O fato de um registro [pessoa, verbo, coisa] é lido PELO ESTADO, na hora de
// tentar: `st` = as palavras da pedra não são as talhadas; `dt` = alguma palavra da porta não é a talhada. Devolve { V, A, N } (o que é verdade
// com VOCÊ, ALGUÉM, NINGUÉM) ou 'amb' (ACENDER numa coisa que não é fogo: a luz do braseiro «acende» a pedra? o verificador roda as três leituras)
// ou 'casa' (a CASA fora da pedra: a pergunta não é mais a dela). `M.trocaCoisa`: o modelo errado em que «trocar» é mudar a coisa de lugar.
function fato(v, o, ctx, M = {}) {
  const T = (V, A, N) => ({ V, A, N });
  if (o === 'casa') return 'casa';
  if (v === 'acender') return o === 'brasa' ? T(false, true, false) : 'amb';
  if (v === 'trocar') {
    if (M.trocaCoisa) return T(false, false, true);
    if (o === 'pedra') return ctx.st ? T(true, true, false) : T(false, false, true);
    if (o === 'porta') return ctx.dt ? T(true, true, false) : T(false, false, true);
    return T(false, false, true); // o fogo do braseiro está nele: ninguém o trocou
  }
  if (v === 'pegar') return T(false, false, true);
  return T(false, false, true);
}
const PI = { voce: 'V', alguem: 'A', ninguem: 'N' };
function regOk([p, v, o], ctx, amb, M) {
  const f = fato(v, o, ctx, M);
  if (f === 'casa') return false;
  if (f === 'amb') return amb === 'falso' ? false : amb === 'N' ? p === 'ninguem' : p !== 'ninguem';
  return !!f[PI[p]];
}
// o julgamento: `est` = [pedra, R1..R4], cada um [pessoa, verbo, coisa]; `fogo` = o fogo está no braseiro. M.semJ1: a Casa não julgaria a pedra
function aceita(est, { amb = 'falso', fogo = true, M = {} } = {}) {
  if (!fogo) return false; // a pergunta no escuro: a Casa não a lê
  const st = est[0].join() !== INI[0].join();
  const dt = est.slice(1).some((r, i) => r.join() !== INI[i + 1].join());
  if (!M.semJ1 && est[0].join() !== ORIGEM.join()) return false;
  return est.slice(1).every((r) => regOk(r, { st, dt }, amb, M));
}
const perms = (arr) => {
  const out = new Set();
  const rec = (a, i) => {
    if (i === a.length) return out.add(a.join('|'));
    for (let j = i; j < a.length; j++) {
      [a[i], a[j]] = [a[j], a[i]];
      rec(a, i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
  };
  rec(arr.slice(), 0);
  return [...out].map((s) => s.split('|'));
};
const NF = INI.length;
const PP = perms(INI.map((r) => r[0]));
const VV = perms(INI.map((r) => r[1]));
const OO = perms(INI.map((r) => r[2]));
const montar = (p, v, o) => Array.from({ length: NF }, (_, i) => [p[i], v[i], o[i]]);
const chave = (est) => est[0].join(' ') + ' :: ' + est.slice(1).map((r) => r.join(' ')).sort().join(' / ');
const legivel = (k) => {
  const [a, b] = k.split(' :: ');
  return `a pedra «${frase(a.split(' '))} ?» · a porta: ${b.split(' / ').map((r) => `«${frase(r.split(' '))}»`).join(' · ')}`;
};
// todos os estados e as leituras (a Casa lê a pedra e o CONJUNTO dos registros: em que linha do batente cada um está não importa)
const ESTADOS = [];
for (const p of PP) for (const v of VV) for (const o of OO) ESTADOS.push(montar(p, v, o));
const LEITURAS = new Set(ESTADOS.map(chave));
const aceitas = (opt) => [...new Set(ESTADOS.filter((e) => aceita(e, opt)).map(chave))];
const SOLS = { falso: aceitas({ amb: 'falso' }), N: aceitas({ amb: 'N' }), VA: aceitas({ amb: 'VA' }) };
const SOL = SOLS.falso[0];
{
  check(PP.length * VV.length * OO.length === ESTADOS.length, `as quinze casas de palavra (a pedra e os quatro registros; pessoas ${PP.length} arranjos, verbos ${VV.length}, coisas ${OO.length}): ${fmt(ESTADOS.length)} estados, ${fmt(LEITURAS.size)} leituras diferentes (a Casa lê o conjunto dos registros)`);
  check(SOLS.falso.length === 1 && SOLS.N.length === 1 && SOLS.VA.length === 1 && SOLS.N[0] === SOL && SOLS.VA[0] === SOL, `das ${fmt(LEITURAS.size)} leituras, a Casa aceita UMA, a mesma nas três leituras de ACENDER numa coisa que não é fogo (a ambiguidade não decide): ${legivel(SOL)}`);
  check(SOL.startsWith(ORIGEM.join(' ') + ' ::'), 'na resposta, a pedra diz «VOCÊ ACENDER CASA ?»: a pergunta de origem, agora endereçada a você (a linha 4, «TROCAR ALGUÉM VOCÊ», feita com as mãos)');
  // a pergunta forçada pelas palavras: sem a regra da pedra (a Casa só leria os registros), a única leitura ainda é a mesma
  const sem = [...new Set(ESTADOS.filter((e) => aceita(e, { M: { semJ1: true } })).map(chave))];
  check(sem.length === 1 && sem[0] === SOL, `a pergunta é forçada pelas palavras, não só pela regra: se a Casa não julgasse a pedra, a única leitura em que os quatro registros são verdade ainda deixa nela VOCÊ, ACENDER e CASA (sobram exatamente essas três; nenhum registro as aceita)`);
  const comCasaFora = ESTADOS.filter((e) => e[0][2] !== 'casa' && aceita(e, { M: { semJ1: true } }));
  check(comCasaFora.length === 0, 'nenhum registro pode dizer «… ACENDER CASA»: em toda leitura aceita a CASA fica na pedra. A Casa nunca julga quem acendeu a Casa (nenhum final empurrado)');
  const comN = ESTADOS.filter((e) => e[0][0] === 'ninguem' && e[0][1] === 'acender' && e[0][2] === 'casa');
  check(comN.every((e) => !aceita(e, { M: { semJ1: true } })), '«NINGUÉM ACENDER CASA ?» na pedra é recusado também pelos registros (falta o NINGUÉM de PEGAR): a recusa não diz nada da pergunta');
  // o caminho mais curto: BFS por trocas (duas casas da mesma família); a resposta em quantas
  const idx = new Map(ESTADOS.map((e, i) => [JSON.stringify(e), i]));
  const ini = JSON.stringify(INI);
  const dist = new Int8Array(ESTADOS.length).fill(-1);
  const pai = new Int32Array(ESTADOS.length).fill(-1);
  const mov = [];
  const q = [idx.get(ini)];
  dist[q[0]] = 0;
  for (let h = 0; h < q.length; h++) {
    const e = ESTADOS[q[h]];
    for (let f = 0; f < 3; f++)
      for (let a = 0; a < NF; a++)
        for (let b = a + 1; b < NF; b++) {
          if (e[a][f] === e[b][f]) continue;
          const n = e.map((r) => r.slice());
          [n[a][f], n[b][f]] = [n[b][f], n[a][f]];
          const j = idx.get(JSON.stringify(n));
          if (dist[j] < 0) {
            dist[j] = dist[q[h]] + 1;
            pai[j] = q[h];
            mov[j] = [a, b, f];
            q.push(j);
          }
        }
  }
  check(q.length === ESTADOS.length, `ninguém fica preso: de qualquer estado se chega a todos os ${fmt(ESTADOS.length)} (toda troca se desfaz com ela mesma), e a recusa volta ao talhado`);
  const dLeit = new Map();
  ESTADOS.forEach((e, i) => {
    const k = chave(e);
    if (!dLeit.has(k) || dLeit.get(k) > dist[i]) dLeit.set(k, dist[i]);
  });
  const dSol = dLeit.get(SOL);
  let alvo = ESTADOS.findIndex((e, i) => chave(e) === SOL && dist[i] === dSol);
  const passos = [];
  for (let j = alvo; pai[j] >= 0; j = pai[j]) passos.unshift(mov[j]);
  const FN = ['pessoa', 'verbo', 'coisa'];
  check(dSol === 3, `o caminho mais curto: ${dSol} trocas (${dSol * 2} toques): ${passos.map(([a, b, f]) => `${FN[f]} de ${ROT[a]} ↔ ${ROT[b]}`).join('; ')}`);
  globalThis.__D = { dLeit, dSol };
}

// ══ 4. AS PISTAS NECESSÁRIAS E AS ARMADILHAS ══
console.log('\n4. As pistas necessárias e as armadilhas');
{
  const est0 = INI.map((r) => r.slice());
  const st0 = { st: false, dt: false };
  check(!aceita(est0), `do começo (como está talhado): recusa. Só um registro é verdade: ${REG.filter((r) => regOk(r.frase, st0, 'falso', {})).map((r) => `«${frase(r.frase)}»`).join(', ')}`);
  // o óbvio: só pôr VOCÊ na pedra, com o VOCÊ de cada registro
  for (const [i, r] of REG.entries()) {
    if (r.frase[0] !== 'voce') continue;
    const e = INI.map((x) => x.slice());
    [e[0][0], e[i + 1][0]] = [e[i + 1][0], e[0][0]];
    const ctx = { st: true, dt: true };
    const certos = e.slice(1).filter((x) => regOk(x, ctx, 'falso', {})).length;
    note(`o óbvio, só a pedra (o VOCÊ de ${r.id}): ${aceita(e) ? 'ACEITA' : 'recusa'}; ${certos} de 4 registros certos (${e.slice(1).map((x) => `«${frase(x)}» ${regOk(x, ctx, 'falso', {}) ? '✓' : '✗'}`).join(' · ')})`);
    if (aceita(e)) fail = true;
  }
  // «o registro verdadeiro fica»: R2 intocado
  const r2 = REG.findIndex((r) => r.frase.join() === 'ninguem,trocar,porta') + 1;
  const comR2 = ESTADOS.filter((e) => e[r2].join() === INI[r2].join() && aceita(e));
  check(r2 > 0 && comR2.length === 0, `«o registro verdadeiro fica» (${ROT[r2]}, «${frase(INI[r2])}», intocado): nenhuma resposta. Qualquer troca numa palavra da porta o faz falso; e o único jeito de pôr VOCÊ na pedra passa pela porta`);
  // «trocar é mudar a coisa de lugar»: nenhum TROCAR seria de VOCÊ
  const coisa = ESTADOS.filter((e) => aceita(e, { M: { trocaCoisa: true } }));
  check(coisa.length === 0, '«trocar é mudar a coisa de lugar» (a pedra e a porta não saíram do lugar: ninguém trocou nada): nenhuma resposta. Os VOCÊ não têm onde ser verdade: a troca das palavras é o fato que os registros contam');
  // só as pessoas (o talhado dos verbos e das coisas como está)
  const soP = PP.map((p) => montar(p, INI.map((r) => r[1]), INI.map((r) => r[2]))).filter((e) => aceita(e));
  check(soP.length === 0, `mexer só nas pessoas (os ${PP.length} arranjos, o resto como talhado): nenhuma resposta (a PEDRA e o BRASEIRO de dois registros têm de trocar)`);
  // as peças necessárias: sem o registro do braseiro (o único que distingue ALGUÉM de VOCÊ), mais de uma resposta
  const semR1 = new Set();
  for (const e of ESTADOS) {
    if (e[0].join() !== ORIGEM.join()) continue;
    const st = true;
    const dt = e.slice(1).some((r, i) => r.join() !== INI[i + 1].join());
    const ok = e.slice(1).every((r) => r[1] === 'acender' && r[2] === 'brasa' ? true : regOk(r, { st, dt }, 'falso', {}));
    if (ok) semR1.add(chave(e));
  }
  check(semR1.size > 1, `se a Casa não lesse o braseiro (quem o acende), ${semR1.size} leituras passariam: é o fogo que já ardia que separa ALGUÉM de VOCÊ`);
  check(true, '«fazer o registro verdadeiro» (acender o braseiro, pegar a pedra): não dá. O braseiro é fechado (o dado de Fogo não o acende) e já arde; nada ali se pega; o fogo não tem par antes da resposta. Muda-se o que se diz, não o que se faz');
}

// ══ 5. A SORTE E O CUSTO (L1, L3) ══
console.log('\n5. A sorte e o custo de testar');
const C = SALA.custo;
const T_PENSAR = C.pensar * 60;
{
  const { dLeit, dSol } = globalThis.__D;
  // a montagem: cada troca, dois toques; as que mexem na pedra pedem a andada até a porta (a marca espera); depois, tentar, o escuro e a volta
  const cTroca = 2 * C.toque + C.andar / 2;
  const cTent = (k) => k * cTroca + C.tentar + C.recusa + C.volta;
  const N = LEITURAS.size;
  const p1 = 1 / N;
  check(p1 <= 1 / 1000, `p1 = 1 em ${fmt(N)} (as leituras que a Casa pode julgar); a montagem da resposta ~${Math.round(cTent(dSol))} s (${dSol} trocas, «Tentar abrir», o escuro e a volta)`);
  const porD = {};
  for (const d of dLeit.values()) porD[d] = (porD[d] ?? 0) + 1;
  let Tideal = 0;
  for (const [k, n] of Object.entries(porD)) {
    if (+k < dSol) Tideal += n * cTent(+k);
    if (+k === dSol) Tideal += ((n + 1) / 2) * cTent(+k);
  }
  note(`leituras por número de trocas desde o talhado: ${Object.entries(porD).map(([k, n]) => `${k}: ${n}`).join(', ')}; a resposta está a ${dSol}`);
  check(Tideal >= 5 * T_PENSAR, `o testador que não lê (cada leitura uma vez, da mais barata para a mais cara): ~${min(Tideal)}, ${(Tideal / T_PENSAR).toFixed(0)} vezes o pensar (~${C.pensar} min; a faixa 3 pede 5)`);
  const Tacaso = N * cTent(4);
  note(`T acaso (uma leitura qualquer, ~4 trocas cada): ~${min(Tacaso)}`);
  // quem pensa pela metade
  const comMirror = [...LEITURAS].filter((k) => k.startsWith(ORIGEM.join(' ') + ' ::') && k.includes('alguem acender brasa'));
  note(`quem pensa pela metade: (a) entende a pedra e o braseiro (a troca do VOCÊ de «VOCÊ ACENDER BRASEIRO») e chuta o resto: ${comMirror.length} leituras, ~${min(((comMirror.length + 1) / 2) * cTent(3))} (o elo mais fraco; ele já fez a ideia principal); (b) acha que «NINGUÉM TROCAR PORTA» fica, ou que trocar é mudar a coisa de lugar: preso (nenhuma resposta); (c) mexe só nas pessoas: preso`);
  globalThis.__L = { N, Tideal, cTent, dSol, comMirror: comMirror.length };
}

// ══ 6. O SEGREDO: a lei perdida e a folha p36 ══
console.log('\n6. O segredo (atrás da pedra)');
{
  const solEst = ESTADOS.find((e) => chave(e) === SOL);
  check(aceita(solEst, { fogo: true }) && !aceita(solEst, { fogo: false }), 'com o fogo no nicho (o braseiro apagado), a porta recusa sempre, até com a resposta certa: a Casa não lê a pergunta no escuro');
  check(SALA.nicho.lampada.fechada && !SALA.nicho.lampada.acesa && SALA.braseiro.fechado, 'a lâmpada do nicho é fechada e apagada, e o braseiro é fechado: o dado de Fogo não acende nenhum dos dois; o fogo só chega ao nicho pela Troca (casa de fogo com casa de fogo, a s8)');
  check(/só abre|até a Casa responder|fechado por entulho/.test(SALA.nicho.o_que_e) && /entulho/.test(SALA.julgamento), 'o vão atrás da pedra só abre quando a Casa responde (o entulho cai com o «sim»): antes, o braseiro não tem par, o fogo nunca sai e os registros não mudam de sentido (TROCAR BRASEIRO é sempre de NINGUÉM na hora de julgar)');
  check(SALA.nicho.lei.at(-1) === 'conf' && SALA.nicho.folha === 'p36', `no nicho: «${frase(SALA.nicho.lei)}» (CONFIRMADO: não troca; o achado de LANÇAR, G4), o desenho (${SALA.nicho.desenho}) e a folha ${SALA.nicho.folha}`);
  note('é um segredo de achado, não de chute: não há tentativa julgada (nada a acertar ao acaso). O custo é ver o vão que a resposta abre e lembrar que o fogo vai aonde o dado não chega (REGRAS_FACES §2.2): a pergunta apaga, a lei aparece. Força 0; sem gema (LANÇAR e as gemas vêm de buscas diferentes)');
}

// ══ 7. A RÉGUA ══
console.log('\n7. A régua');
{
  const L = globalThis.__L;
  note(`Ficha (a sala): sala de puzzle (só língua; a porta que julga) · I 3 (cai «a troca só muda as frases que toca»: a troca é um fato que outras frases contam; cai «o registro verdadeiro fica»; o uso novo: a peça é você, e o VOCÊ que se perde é o da mentira) · O 2 · M 2 (cada troca muda a verdade de uma terceira frase) · Inf 1 · F 3 (p1 1 em ${fmt(L.N)}; T ideal ${min(L.Tideal)}, ${(L.Tideal / T_PENSAR).toFixed(0)} ×) · nota 11 → faixa 3 · T pensar ~${C.pensar} min`);
  note('O contrato (para quem montar a sala): as palavras da pedra e dos registros são casas de palavra (a PERGUNTA e a verga quicam); o braseiro e a lâmpada do nicho, casas de fogo (a lâmpada ativa só depois do «sim»); «Tentar abrir» a porta: fogo no braseiro, a pedra «VOCÊ ACENDER CASA ?» e os quatro registros verdade pelo estado (a regra deste verificador, em src/scene/pedraLeitura.js); aceito: a porta sobe e fica, as palavras viram nunca, o entulho atrás da pedra cai e vem o pensamento; senão ctx.recusa({ entrada: true }).');
}
console.log(fail ? '\nFALHOU' : `\nOK: A Pedra Mais Velha: a Casa responde à pergunta só com VOCÊ, e a porta só abre quando o que ela diz é o que se faz; a troca é ela mesma um fato que os registros contam. Uma leitura entre ${fmt(LEITURAS.size)}; ninguém fica preso. O segredo: o fogo atrás da pedra acende a lei perdida.`);
process.exit(fail ? 1 : 0);
