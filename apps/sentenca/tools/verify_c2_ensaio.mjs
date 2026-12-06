// O ENSAIO (s17, a penúltima do capítulo 2; docs/DIFICULDADE.md §15; DESIGN.md §165; PUZZLES.md, Sala 42). LÊ a sala: o bloco `SALA` de
// src/scene/rooms/c2ensaio.ts (os pesos, a amarração, as frases, as duas linhas da porta, a resposta e a geometria), interpreta os glifos pela
// gramática da escada dos cestos e prova:
//   (1) os pesos saem das frases, e uma resposta só entre as 6750 tentativas que a Casa julga (as DUAS pesagens: qual linha primeiro, o estado
//       da 1ª e o da 2ª, que carrega todas as queimas da 1ª);
//   (2) toda frase é necessária (inclusive a do FUNDO do QUATRO, que só se lê quando ele cai);
//   (3) as armadilhas: a ordem de cima para baixo, «o ensaio não conta», o que pende do braço não pesaria, o número como peso, o número como nome;
//   (4) a sorte (L1, fim de capítulo): p1 ≤ 1/1000; o melhor testador possível gasta 8 vezes o pensar e mais de 3 h; e quem pensa pela metade;
//   (5) o que cada erro ensina (L2) e o que volta (L3), no código da sala;
//   (6) a geometria: os V caem no prato certo e nada se encosta; o que pende dos braços cai fora; o QUATRO tomba com o fundo para a frente; o que
//       se lê de onde;
//   (7) a grade (a vista da s18), a planta e o segredo da p27, que a sala carrega sem mudar.
// Uso: node tools/verify_c2_ensaio.mjs (termina com OK ou FALHOU)
import { readFileSync } from 'node:fs';

let fail = false;
const check = (c, m) => {
  console.log(`  ${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const src = readFileSync(new URL('../src/scene/rooms/c2ensaio.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('const SALA = ');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, src.indexOf('; // fim da SALA', a0)));
const code = src.replace(/\/\/.*$/gm, '');

// ══ A FICHA (da sala) ══
const NOMEW = { n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO', crime: 'CRIME', pena: 'PENA', igual: 'IGUAL', e: 'E', pequeno: 'PEQUENO', grande: 'GRANDE', conf: 'CONFIRMADO', boato: 'BOATO', dado: 'DADO' };
const txt = (ws) => ws.map((w) => NOMEW[w] ?? w).join(' ');
const VC = SALA.cestos.filter((c) => c.v); // os cestos em V
const BI = [...SALA.cestos.filter((c) => c.braco).map((c) => ({ nome: c.nome, lado: c.braco, cesto: true })), ...SALA.pedras.map((p) => ({ nome: p.nome, lado: p.braco, peso: p.peso }))]; // o que pende dos braços
const UNK = ['n1', 'n2', 'n3', 'n4', 'crime']; // as incógnitas, nesta ordem
const IX = Object.fromEntries(UNK.map((n, i) => [n, i]));
const real = UNK.map((n) => (n === 'crime' ? SALA.crime.peso : SALA.cestos.find((c) => c.nome === n).peso));
const DADO = SALA.dado;
const FUNDO = SALA.cestos.find((c) => c.fundo);
const FRASES = [
  { w: SALA.crime.frase.flat(), onde: 'a laje do CRIME' },
  ...SALA.conf.map((f, i) => ({ w: f.w, onde: `a ${i + 1}ª linha da moldura` })),
  { w: FUNDO.fundo, onde: `o FUNDO do ${NOMEW[FUNDO.nome]} (só se lê quando ele cai e tomba)`, fundo: true },
];
const SEG = 65; // uma tentativa inteira: as duas pesagens (até nove cordas, ~4 s cada; o dado posto duas vezes e recolhido; a volta pelos dois lados da balança) e o escuro
const PENSAR = 35; // minutos de pensar de um jogador bom que fez tudo antes e não conhece a solução (estimativa do enigmista)

// ══ A GRAMÁTICA (a do verify_c2_balanca_grande): uma frase → uma igualdade linear entre pesos ══
const NUMS = { n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 };
const SIZE = { pequeno: 1, grande: 2 };
function frase(ws, leitura = 'certa') {
  const w = ws.filter((x) => x !== 'conf' && x !== 'boato');
  const i = w.indexOf('igual');
  const coef = UNK.map(() => 0);
  let k = 0;
  const lado = (tk, s) => {
    const partes = [[]];
    for (const t of tk) t === 'e' ? partes.push([]) : partes[partes.length - 1].push(t);
    for (const p of partes) {
      if (p.length === 1 && p[0] in IX) coef[IX[p[0]]] += s;
      else if (p.length === 1 && p[0] in SIZE) k += s * SIZE[p[0]];
      else if (p.length === 2 && p[0] in NUMS && p[1] in SIZE) {
        if (leitura === 'nome') (coef[IX[p[0]]] += s), (k += s * SIZE[p[1]]);
        else k += s * NUMS[p[0]] * SIZE[p[1]];
      } else throw new Error(`parte que a gramática não lê: «${txt(p)}»`);
    }
  };
  lado(w.slice(0, i), 1);
  lado(w.slice(i + 1), -1);
  return { coef, k, ws };
}
const holds = (f, v) => f.k + f.coef.reduce((a, c, j) => a + c * v[j], 0) === 0;
// as duas linhas da porta: de que lado o dado pesa em cada uma (lido dos glifos: o DADO fica do lado da PENA ou do CRIME)
const LINHAS = SALA.porta.linhas.map((ws) => {
  const w = ws.filter((x) => x !== 'conf');
  const i = w.indexOf('igual');
  const L = w.slice(0, i);
  const Rr = w.slice(i + 1);
  const ladoDe = (x) => (L.includes(x) ? 'L' : Rr.includes(x) ? 'R' : null);
  if (ladoDe('dado') == null || ladoDe('pena') === ladoDe('crime')) throw new Error(`linha da porta que a gramática não lê: «${txt(ws)}»`);
  return { ws, dado: ladoDe('dado') === ladoDe('pena') ? 'P' : 'C' };
});

// ══ AS TENTATIVAS: o estado da máquina, as duas pesagens ══
// estado: cada V 0 (pendurado; ou no chão, as duas pernas queimadas: pesa o mesmo), 'C' ou 'P'; cada coisa de braço 0 (pendurada) ou 1 (caiu)
let CF = [{ v: [], b: [] }];
for (const _ of VC) CF = CF.flatMap((c) => [0, 'C', 'P'].map((s) => ({ ...c, v: [...c.v, s] })));
for (const _ of BI) CF = CF.flatMap((c) => [0, 1].map((s) => ({ ...c, b: [...c.b, s] })));
// (S = T também é tentativa: pesar duas vezes sem queimar nada; a Casa julga, e recusa)
const reach = (S, T) => S.v.every((s, i) => s === 0 || s === T.v[i]) && S.b.every((s, i) => s <= T.b[i]);
const PAR = [];
for (let i = 0; i < CF.length; i++) for (let j = 0; j < CF.length; j++) if (reach(CF[i], CF[j])) PAR.push([i, j]);
const TENT = PAR.flatMap(([i, j]) => [0, 1].map((p) => ({ p, i, j }))); // p = a linha pesada primeiro
// P − C sem o dado, num estado, com os pesos `v` (modo: 'certo'; 'semBraco' = o que pende do braço não pesaria)
function difer(cf, v, modo = 'certo') {
  let d = -v[IX.crime];
  cf.v.forEach((s, k) => {
    const w = v[IX[VC[k].nome]];
    if (s === 'C') d -= w;
    if (s === 'P') d += w;
  });
  if (modo !== 'semBraco')
    cf.b.forEach((s, k) => {
      if (s) return;
      const it = BI[k];
      const w = it.cesto ? v[IX[it.nome]] : it.peso;
      d += it.lado === 'P' ? w : -w;
    });
  return d;
}
const alvo = (linha) => (LINHAS[linha].dado === 'P' ? -DADO : DADO); // dado na PENA: P + 2 = C; no CRIME: P = C + 2
const key = (t) => `${t.p}:${t.i}:${t.j}`;
function aceitas(v, modo = 'certo', so2 = false) {
  const D = CF.map((c) => difer(c, v, modo));
  return TENT.filter((t) => (so2 || D[t.i] === alvo(t.p)) && D[t.j] === alvo(1 - t.p)).map(key);
}
const fmtCf = (cf) => {
  const p = [];
  cf.v.forEach((s, k) => s && p.push(`${NOMEW[VC[k].nome]} no prato ${s === 'C' ? 'do CRIME' : 'da PENA'}`));
  cf.b.forEach((s, k) => s && p.push(`${NOMEW[BI[k].nome]} caído do braço`));
  return p.length ? p.join(', ') : 'nada queimado';
};
const fmt = (t) => `1ª pesagem («${txt(LINHAS[t.p].ws)}»): ${fmtCf(CF[t.i])}; 2ª («${txt(LINHAS[1 - t.p].ws)}»): ${fmtCf(CF[t.j])}`;
// a resposta da SALA
const cfDe = (o) => {
  const cf = { v: VC.map((c) => o.v[c.nome] ?? 0), b: BI.map((it) => (o.cai.includes(it.nome) ? 1 : 0)) };
  return CF.findIndex((x) => x.v.join() === cf.v.join() && x.b.join() === cf.b.join());
};
const RESP = { p: SALA.solucao.primeira, i: cfDe(SALA.solucao.S), j: cfDe(SALA.solucao.T) };
const ALVO = key(RESP);

// ══ OS PESOS: as frases ══
const FR = FRASES.map((f) => frase(f.w));
const DOM = [13, 13, 13, 13, 21]; // (os cestos de 0 a 12, o crime de 0 a 20)
// (os vetores saem um a um, sem guardar os 600 mil)
const cada = (f) => {
  const v = [0, 0, 0, 0, 0];
  const rec = (j) => {
    if (j === v.length) return f(v);
    for (let x = 0; x < DOM[j]; x++) {
      v[j] = x;
      rec(j + 1);
    }
  };
  rec(0);
};
const compat = (fs) => {
  const out = [];
  cada((v) => fs.every((f) => holds(f, v)) && out.push([...v]));
  return out;
};
const garante = (Vs) => {
  if (!Vs.length) return [];
  let g = null;
  for (const v of Vs) {
    const a = new Set(aceitas(v));
    g = g ? new Set([...g].filter((k) => a.has(k))) : a;
    if (!g.size) return [];
  }
  return [...g];
};
const fmtG = (g) => (g.length ? (g.length > 2 ? `${g.length} tentativas igualmente garantidas (a leitura não decide)` : g.join(' / ')) : 'nenhuma resposta garantida');

console.log('O Ensaio (s17, a sala no jogo: rooms/c2ensaio.ts)');
console.log(`  a porta: ${LINHAS.map((l) => `«${txt(l.ws)}» (o dado ${l.dado === 'P' ? 'na PENA' : 'no CRIME'})`).join(' e ')}`);
console.log(`  as frases: ${FRASES.map((f) => `«${txt(f.w)}» (${f.onde})`).join(' · ')}`);
console.log(`  a amarração: ${VC.map((c) => `${NOMEW[c.nome]} em V entre o CRIME e a PENA`).join(', ')}; nos braços, ${BI.map((it) => `${NOMEW[it.nome]} no do ${it.lado === 'C' ? 'CRIME' : 'PENA'}`).join(', ')}`);

// (1) os pesos e uma resposta só
console.log('  (1) os pesos e uma resposta só:');
const Vt = compat(FR);
check(Vt.length === 1 && Vt[0].join() === real.join(), `as frases determinam os pesos: ${UNK.map((n, j) => `${NOMEW[n]} ${real[j]}`).join(', ')}`);
const acc = aceitas(real);
check(acc.length === 1 && acc[0] === ALVO && TENT.length === 2 * 5 ** VC.length * 3 ** BI.length, `uma resposta só entre as ${TENT.length} tentativas (2 ordens × 5 por V × 3 por coisa de braço): ${fmt(RESP)}`);
{
  const D = (cf) => difer(cf, real);
  const m = (cf, lado) => {
    let c = real[IX.crime];
    let p = 0;
    cf.v.forEach((s, k) => (s === 'C' ? (c += real[IX[VC[k].nome]]) : s === 'P' ? (p += real[IX[VC[k].nome]]) : 0));
    cf.b.forEach((s, k) => {
      if (s) return;
      const w = BI[k].cesto ? real[IX[BI[k].nome]] : BI[k].peso;
      BI[k].lado === 'C' ? (c += w) : (p += w);
    });
    return lado === 'C' ? [c + DADO, p] : [c, p + DADO];
  };
  const [c1, p1] = m(CF[RESP.i], LINHAS[RESP.p].dado);
  const [c2, p2] = m(CF[RESP.j], LINHAS[1 - RESP.p].dado);
  console.log(`    1ª: CRIME ${c1}, PENA ${p1}; 2ª: CRIME ${c2}, PENA ${p2} (a diferença sem o dado: ${D(CF[RESP.i])} e ${D(CF[RESP.j])})`);
  check(c1 === p1 && c2 === p2, 'nas duas pesagens a balança assenta');
  const nP = CF.filter((c) => D(c) === alvo(0)).length;
  const nC = CF.filter((c) => D(c) === alvo(1)).length;
  check(nP >= 5 && nC >= 5, `cada linha, sozinha, assenta em muitos estados (${nP} com o dado na PENA, ${nC} com o dado no CRIME): escolher a 1ª pesagem só por ela não serve; é preciso escolhê-la pela 2ª`);
  check(CF[RESP.i].b[BI.findIndex((it) => it.nome === FUNDO.nome)] === 0 && CF[RESP.j].b[BI.findIndex((it) => it.nome === FUNDO.nome)] === 0, `o ${NOMEW[FUNDO.nome]} fica pendurado nas duas pesagens: ler o fundo dele custa uma tentativa inteira (ele só cai queimado, e só a recusa o pendura de novo)`);
}

// (2) toda frase é necessária
console.log('  (2) toda frase é necessária:');
FRASES.forEach((f, i) => {
  const g = garante(compat(FR.filter((_, j) => j !== i)));
  check(!g.length, `sem «${txt(f.w)}» (${f.onde}): ${fmtG(g)}`);
});

// (3) as armadilhas
console.log('  (3) as armadilhas (o hábito antigo e a leitura pelo desenho):');
{
  const topo = aceitas(real).filter((k) => k.startsWith('0:'));
  check(!topo.length && RESP.p === 1, `a ordem de cima para baixo (a 1ª linha primeiro): ${topo.length ? `${topo.length} resposta(s)` : 'NENHUMA resposta'}; a resposta pesa primeiro a linha de BAIXO (a Casa não diz ordem: a conta diz)`);
  const ens = aceitas(real, 'certo', true);
  check(ens.length >= 100, `«o ensaio não conta» (só a 2ª pesagem precisa assentar): ${ens.length} tentativas parecem servir, e a Casa recusa todas menos uma`);
  const sb = aceitas(real, 'semBraco');
  check(!sb.includes(ALVO), `o que pende do braço não pesaria (o hábito das s15 e s16: só pesa o que está no prato): ${sb.length ? `${sb.length} tentativa(s), nenhuma é a resposta` : 'nenhuma tentativa assenta'}`);
  const wn = [1, 2, 3, 4, real[IX.crime]];
  const an = aceitas(wn);
  check(!an.includes(ALVO), `o número como peso (UM pesa 1...): ${an.length ? `${an.length} tentativa(s) assentariam, nenhuma é a resposta` : 'nenhuma tentativa assenta'}`);
  FRASES.forEach((f, i) => {
    const errada = frase(f.w, 'nome');
    if (JSON.stringify(errada) === JSON.stringify(frase(f.w))) return;
    const Vn = compat(FR.map((x, j) => (j === i ? errada : x)));
    const g = garante(Vn);
    check(!g.includes(ALVO), `«${txt(f.w)}» com o número como NOME (o cesto e mais um): ${Vn.length ? fmtG(g) : 'contradição'}`);
  });
  // o V ao contrário (o cesto cairia do lado da perna queimada): a 1ª queima mostra para onde ele balança, antes de qualquer pesagem (é a física)
  console.log('    · o V ao contrário: a 1ª perna queimada mostra para onde o cesto vai, antes de pesar (a física, não dica)');
}

// (4) a sorte
console.log('  (4) a sorte e a força bruta (L1, fim de capítulo; a Casa só diz «não», no fim, e a sala volta ao começo a cada erro):');
const h = (n) => ((n * SEG) / 3600).toFixed(1);
{
  const N = TENT.length;
  const p1 = 1 / N;
  const acaso = (N + 1) / 2;
  console.log(`    ${N} tentativas; a chance de acertar ao acaso numa tentativa: 1 em ${N}; nas 10 primeiras: ${((10 / N) * 100).toFixed(2)} %`);
  console.log(`    ao acaso: ~${acaso.toFixed(0)} tentativas de ~${SEG} s (as duas pesagens refeitas a cada recusa): ~${h(acaso)} h`);
  // o testador ideal: conhece a máquina (o V, o braço, as duas pesagens), não lê; ordena as tentativas pelo número de hipóteses de peso que cada
  // uma aceita (os cestos de 0 a 9, o crime de 0 a 15; GRANDE e PEQUENO pelo rótulo) e tenta a mais provável primeiro
  const cnt = new Map();
  const posDe = (cn) => {
    const nA = cn.get(ALVO) ?? 0;
    let gt = 0;
    let eq = 0;
    for (const v of cn.values()) v > nA ? gt++ : v === nA && eq++;
    return { pos: gt + (eq + 1) / 2, pool: cn.size };
  };
  const conta = (cn, v) => {
    const D = CF.map((c) => difer(c, v));
    const por = [new Map(), new Map()];
    D.forEach((d, i) => {
      for (const l of [0, 1]) if (d === alvo(l)) por[l].set(i, true);
    });
    for (const p of [0, 1])
      for (const i of por[p].keys())
        for (const j of por[1 - p].keys())
          if (reach(CF[i], CF[j])) {
            const k = `${p}:${i}:${j}`;
            cn.set(k, (cn.get(k) ?? 0) + 1);
          }
  };
  for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) for (let c = 0; c < 10; c++) for (let d = 0; d < 10; d++) for (let e = 0; e < 16; e++) conta(cnt, [a, b, c, d, e]);
  const ideal = posDe(cnt);
  console.log(`    o testador ideal (ordena as ${N} pelas hipóteses de peso que cada uma aceita): a certa por volta da ${ideal.pos.toFixed(0)}ª de ${ideal.pool} possíveis: ~${h(ideal.pos)} h`);
  check(p1 <= 1 / 1000, `a lei da sorte (fim de capítulo): 1 em ${N} por tentativa (o máximo é 1 em 1000)`);
  check((ideal.pos * SEG) / 60 >= 8 * PENSAR && (ideal.pos * SEG) / 3600 > 3, `o testador ideal custa ~${h(ideal.pos)} h (e ~${h(acaso)} h ao acaso), contra ~${PENSAR} min de pensar: ${((ideal.pos * SEG) / 60 / PENSAR).toFixed(0)} vezes, e mais de 3 h (a lei do fim de capítulo: 8 vezes e 3 h)`);
  // quem pensa pela metade
  console.log('    quem pensa pela metade (o que sobra para chutar, e quanto custa ao melhor testador dentro do que sobrou):');
  const iq = IX[FUNDO.nome];
  const cq = new Map();
  for (let q = 0; q <= 12; q++) {
    const v = [...real];
    v[iq] = q;
    for (const k of aceitas(v)) cq.set(k, (cq.get(k) ?? 0) + 1);
  }
  const oq = posDe(cq);
  const ens = aceitas(real, 'certo', true).length;
  console.log(`      · fez toda a dedução e não leu o fundo do ${NOMEW[FUNDO.nome]} (o peso dele de 0 a 12): ${oq.pool} tentativas possíveis, a certa por volta da ${oq.pos.toFixed(0)}ª (~${h(oq.pos)} h)`);
  console.log(`      · achou que o ensaio não conta (só a 2ª pesagem assentaria): ${ens} tentativas, ~${((ens + 1) / 2).toFixed(0)} na média (~${h((ens + 1) / 2)} h)`);
  console.log('      · pesou na ordem da porta (de cima para baixo): NENHUMA resposta; preso até largar a ordem');
  console.log('      · não sabe que o braço pesa: a conta não fecha com a resposta (acima)');
  check(oq.pos * SEG >= 30 * 60 && ens >= 100, `pensar pela metade não resolve barato: o elo mais fraco é não ler o fundo do ${NOMEW[FUNDO.nome]} (~${oq.pos.toFixed(0)} tentativas, ~${h(oq.pos)} h, e só para quem fez toda a dedução); ler custa uma tentativa`);
}

// (5) L2 e L3, no código da sala
console.log('  (5) o que cada erro ensina (L2) e o que volta (L3), no código da sala:');
{
  const jul = src.slice(src.indexOf('// JULGAMENTO'), src.indexOf('// FIM DO JULGAMENTO')).replace(/\/\/.*$/gm, '');
  check(jul.length > 50 && /movel\.assenta\(\)/.test(jul) && jul.indexOf('movel.assenta()') < jul.indexOf('movel.unlock()') && (jul.match(/movel\.show = true/g) ?? []).length === 1, 'a Casa julga as duas linhas juntas, SEM destravar; só destrava (e a balança se mexe) quando aceita');
  check(/rec\[l\] = /.test(jul) && /rec\[0\] !== null && rec\[1\] !== null/.test(jul) && /ctx\.recusa\(/.test(code), 'a 1ª pesagem só é anotada (o soquete da linha acende, sem dizer se assentou); com as duas anotadas, sim ou não; errado, a recusa da Casa (`ctx.recusa`)');
  check(!/caption\(/.test(code) && !/pede|pisca/.test(code), 'nenhuma legenda, nada pisca, nada pede o que falta');
  const rc = code.slice(code.indexOf('const resetAll = () => {'), code.indexOf('};', code.indexOf('const resetAll = () => {')));
  check(/vcs\.forEach\(resetVC\)/.test(rc) && /bis\.forEach\(resetBI\)/.test(rc) && /movel\.reset\(\)/.test(rc) && /rec = \[null, null\]/.test(rc) && !/p27|lisa/.test(rc), 'a recusa volta tudo o que é da tentativa (as pernas, os cestos, o que pende dos braços, o QUATRO tombado, as duas pesagens anotadas, a balança travada) e não o segredo');
  check(/recomecar: \(\) => \{/.test(code) && /estado: \(\) =>/.test(code) && /releaseDie = true/.test(code), 'o contrato do motor: `recomecar()`, `estado()`, e o dado volta para a mão depois da recusa');
  check(/fireAim/.test(code) && /0xe0b878/.test(code), 'fica a ajuda de EXECUÇÃO (a corda sob a mira clareia e o arremesso vai até ela), que não diz nada da solução');
  check(/fundoIns\.hidden = true/.test(code) && /fundoIns\.hidden = false/.test(code), `a frase do fundo do ${NOMEW[FUNDO.nome]} só entra na leitura com ele tombado (pendurado, o fundo olha para o chão)`);
}

// (6) a geometria
console.log('  (6) a geometria:');
const S = SALA.sala;
const BA = SALA.balanca;
const CB = SALA.cesto;
const pan = { C: [BA.x - BA.braco, BA.z], P: [BA.x + BA.braco, BA.z] };
const pw = BA.pan.w / 2;
const pd = BA.pan.d / 2;
{
  const HK = SALA.ganchoY;
  const L = HK - (BA.panY + CB.h + 0.06);
  const beamY = BA.hook - BA.desce;
  let okSpots = true;
  const mids = [];
  for (const c of VC) {
    const H = c.v.map((id) => [pan[id][0] + c.spots[id][0], pan[id][1] + c.spots[id][1]]);
    for (const id of c.v) if (Math.abs(c.spots[id][0]) + CB.w / 2 > pw - 0.03 || Math.abs(c.spots[id][1]) + CB.d / 2 > pd - 0.03) okSpots = false;
    const D = Math.hypot(H[0][0] - H[1][0], H[0][1] - H[1][1]);
    const ry = HK - Math.sqrt(L * L - (D / 2) ** 2);
    mids.push({ c, x: (H[0][0] + H[1][0]) / 2, z: (H[0][1] + H[1][1]) / 2, y: ry, H, plano: H[0][1] === H[1][1] ? H[0][1] : null });
  }
  check(okSpots, 'cada cesto do V assenta DENTRO do prato do gancho que segura (o gancho bem em cima do lugar dele; a perna com o comprimento exato)');
  const sobre = mids.filter((m) => Object.values(pan).some(([px, pz]) => Math.abs(m.x - px) < pw + 0.15 && Math.abs(m.z - pz) < pd + 0.15));
  check(!sobre.length, `pendurado nas duas pernas, nenhum cesto fica em cima de um prato (os fundos dos V: ${mids.map((m) => `${NOMEW[m.c.nome]} (${m.x.toFixed(2)}, ${m.z.toFixed(2)}) a ${(m.y - 0.06 - CB.h).toFixed(2)} m`).join(', ')})`);
  let sep = Infinity;
  for (let i = 0; i < mids.length; i++) for (let j = i + 1; j < mids.length; j++) sep = Math.min(sep, Math.hypot(mids[i].x - mids[j].x, mids[i].z - mids[j].z) + (Math.abs(mids[i].y - mids[j].y) > CB.h + 0.1 ? 9 : 0));
  check(sep > CB.w + 0.15, `os cestos pendurados não se encostam (a menor distância entre dois na mesma altura: ${sep.toFixed(2)} m)`);
  const planos = mids.map((m) => m.plano);
  check(planos.every((z) => z !== null && Math.abs(z - BA.z) > 0.2) && new Set(planos).size === planos.length, `cada V pende num plano só dele (z ${planos.join(', ')}), longe do plano da viga (z ${BA.z}): as pernas não cruzam a viga nem as de outro V`);
  // as pernas não encostam nas correntes dos pratos (dos cantos ao gancho da ponta): a menor distância de cada perna (pendurada e, caído o cesto, a
  // vertical que sobra) a cada corrente
  const seg = (p, a, b) => {
    const ab = b.map((x, i) => x - a[i]);
    const t = Math.max(0, Math.min(1, p.reduce((s, x, i) => s + (x - a[i]) * ab[i], 0) / ab.reduce((s, x) => s + x * x, 0)));
    return Math.hypot(...p.map((x, i) => x - (a[i] + t * ab[i])));
  };
  const segSeg = (a, b, c, d) => {
    let m = Infinity;
    for (let k = 0; k <= 40; k++) {
      const p = a.map((x, i) => x + ((b[i] - x) * k) / 40);
      m = Math.min(m, seg(p, c, d));
    }
    return m;
  };
  const chains = [];
  for (const [px, pz] of Object.values(pan))
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) chains.push([[px + sx * (pw - 0.05), BA.panY + 0.03, pz + sz * (pd - 0.05)], [px, beamY - 0.17, pz]]);
  let dmin = Infinity;
  for (const m of mids)
    for (const [hx, hz] of m.H) {
      const legs = [[[hx, HK, hz], [m.x, m.y, m.z]], [[hx, HK, hz], [hx, BA.panY + CB.h + 0.06, hz]]];
      for (const [a, b] of legs) for (const [c, d] of chains) dmin = Math.min(dmin, segSeg(a, b, c, d));
    }
  check(dmin > 0.15, `nenhuma perna (pendurada ou, caído o cesto, a que sobra em pé) encosta nas correntes dos pratos (a menor distância: ${dmin.toFixed(2)} m)`);
  // os lugares de cada prato não se sobrepõem (os cestos, o CRIME, o dado)
  const CR = SALA.crime;
  let okPan = true;
  for (const id of ['C', 'P']) {
    const Lp = [...VC.map((c) => ({ x: c.spots[id][0], z: c.spots[id][1], w: CB.w, d: CB.d })), { x: 0, z: BA.dado_dz, w: 0.34, d: 0.34 }, ...(id === 'C' ? [{ x: CR.dx, z: CR.dz, w: CR.w, d: CR.d + 0.05 }] : [])];
    for (let i = 0; i < Lp.length; i++) for (let j = i + 1; j < Lp.length; j++) if (Math.abs(Lp[i].x - Lp[j].x) < (Lp[i].w + Lp[j].w) / 2 + 0.02 && Math.abs(Lp[i].z - Lp[j].z) < (Lp[i].d + Lp[j].d) / 2 + 0.02) okPan = false;
  }
  check(okPan && BA.dado_dz + 0.17 < pd - 0.02, 'em cada prato, os lugares dos três cestos, o do CRIME e o do dado (na frente) não se sobrepõem');
  // o que pende dos braços: fora do prato, e as coisas do mesmo braço não se encostam (penduradas, caídas, e o QUATRO tombado)
  const BR = SALA.braco;
  const its = [...SALA.cestos.filter((c) => c.braco).map((c) => ({ nome: c.nome, lado: c.braco, dz: c.dz, w: CB.w, d: CB.d, h: CB.h })), ...SALA.pedras.map((p) => ({ nome: p.nome, lado: p.braco, dz: p.dz, w: p.w, d: p.d, h: p.h }))];
  const fora = its.every((it) => BR.arm - it.w / 2 > pw + 0.1);
  check(fora, `o que pende dos braços fica para FORA do prato (${BR.arm} m do meio; o prato tem ${pw} de meia largura): queimado, cai no chão`);
  const foot = (it) => {
    const x = pan[it.lado][0] + (it.lado === 'C' ? -1 : 1) * BR.arm;
    const z = BA.z + it.dz;
    if (it.nome !== FUNDO.nome) return [x - it.w / 2, z - it.d / 2, x + it.w / 2, z + it.d / 2];
    return [x - it.w / 2, z - 1.5 * it.d, x + it.w / 2, z - it.d / 2]; // (capotado para trás: de boca para baixo, um cesto atrás, o fundo para cima)
  };
  let okIt = true;
  for (let i = 0; i < its.length; i++)
    for (let j = i + 1; j < its.length; j++) {
      const [a, b] = [foot(its[i]), foot(its[j])];
      if (a[0] < b[2] + 0.05 && b[0] < a[2] + 0.05 && a[1] < b[3] + 0.05 && b[1] < a[3] + 0.05) okIt = false;
    }
  check(okIt, `no chão, as coisas caídas não se encostam (o ${NOMEW[FUNDO.nome]} capota para trás e fica com o fundo para cima)`);
  const RO = SALA.rotulos;
  const okRo = [RO.crime, RO.pena].every(([x, z]) => its.every((it) => {
    const f = foot(it);
    return x + 0.29 < f[0] - 0.3 || x - 0.29 > f[2] + 0.3 || z - 0.19 > f[3] + 0.3 || z + 0.19 < f[1] - 0.3;
  }));
  check(okRo, 'os rótulos CRIME e PENA ficam fora de onde as coisas dos braços caem');
  // o fundo do QUATRO lê-se de pé, na frente dele
  const PXS = (s, d, lines, fov) => (s / d) * (lines / (2 * Math.tan((fov * Math.PI) / 360)));
  const TELAS = [['PC', 720, 63], ['celular', 390, 66]];
  const f = foot(its.find((it) => it.nome === FUNDO.nome));
  // (o fundo para cima, a CB.h do chão; de pé a 1 m dele, olhando para baixo: a distância e o escorço)
  const dF = Math.hypot(1.0, 1.6 - CB.h);
  const esc = (1.6 - CB.h) / dF;
  const ok = TELAS.every(([, l, fov]) => PXS(SALA.fundo.size * esc, dF, l, fov) >= 9);
  check(ok, `de pé a 1 m do ${NOMEW[FUNDO.nome]} capotado (o fundo para cima, a ${CB.h} m do chão, em z ${((f[1] + f[3]) / 2).toFixed(2)}), os glifos do fundo (${SALA.fundo.size} m, vistos de cima a ${((Math.asin(esc) * 180) / Math.PI).toFixed(0)}°) com ${TELAS.map(([n, l, fov]) => `${PXS(SALA.fundo.size * esc, dF, l, fov).toFixed(0)} px no ${n}`).join(' e ')}`);
  // a tábua da porta e a moldura: lê-se de onde se põe o dado em cada prato (de pé, 1,6 m na frente dele)
  const PO = SALA.porta;
  const MO = SALA.moldura;
  for (const id of ['C', 'P']) {
    const ox = pan[id][0];
    const oz = BA.z + pd + 1.6;
    const d = Math.hypot(PO.tx - ox, S.Z0 - oz, PO.ys[0] - 1.6);
    const a = Math.abs((Math.atan2(PO.tx - ox, oz - S.Z0) * 180) / Math.PI);
    check(TELAS.every(([, l, fov]) => PXS(PO.size, d, l, fov) >= 5) && a < 40, `pondo o dado no prato ${id === 'C' ? 'do CRIME' : 'da PENA'}: a tábua da porta a ${d.toFixed(1)} m e ${a.toFixed(0)}° do olhar, ${TELAS.map(([n, l, fov]) => `${PXS(PO.size, d, l, fov).toFixed(1)} px no ${n}`).join(', ')} (lê-se melhor de perto; o soquete aceso se vê daqui)`);
  }
  const yMin = Math.min(...MO.ys);
  check(TELAS.every(([, l, fov]) => PXS(MO.size, Math.hypot(1.6, 1.6 - yMin), l, fov) >= 8), `de pé a 1,6 m da moldura, a linha de baixo (a ${yMin} m) com 8 px ou mais`);
  // o Fogo alcança cada corda (o dado de Fogo sobe uns 2,3 m acima da mão, a ~1,34 m): o ponto mais baixo de cada perna de V e de cada corda de braço
  const ALC = 1.34 + 2.2;
  const baixa = [...mids.map((m) => m.y + 0.06), BA.panY + BR.y + 0.3];
  check(baixa.every((y) => y < ALC - 0.4), `toda corda tem um trecho ao alcance do arremesso (o ponto mais baixo de cada uma: ${baixa.map((y) => y.toFixed(2)).join(', ')} m; o Fogo chega a ~${ALC.toFixed(1)} m)`);
  check(SALA.barraY > HK && SALA.barraY < S.TETO - 0.7, `os ganchos dos V em barras de ferro de parede a parede a ${SALA.barraY} m (embaixo das vigas do teto, acima de onde o Fogo chega)`);
}

// (7) a grade, a planta e o segredo da p27 (a sala os carrega sem mudar)
console.log('  (7) a grade (a vista da s18), a planta e o segredo da p27:');
{
  const DV = SALA.desvio;
  const GR = SALA.grade;
  const plan = JSON.parse(readFileSync(new URL('../src/scene/planta_cap2.json', import.meta.url), 'utf8'));
  const e17 = plan.salas.find((s) => s.n === 'O Ensaio');
  check(!!e17 && e17.d === 'N' && e17.saida[0] === 'R' && Math.abs(e17.saida[1] - SALA.porta.z) < 0.05 && e17.entrada[0] === 'F' && S.X1 - S.X0 === 12 && S.Z1 - S.Z0 === 22, `a sala está na planta como era: 12 × 22 m, girada para o norte, a porta na parede da direita em z ${SALA.porta.z}, a entrada na frente (planta_cap2.json)`);
  const gx = e17.x + S.X1;
  const gy = e17.z + GR.z;
  const SALAO = [58, -22, 78, -2];
  const bal = [68, -12];
  const ang = (Math.atan2(gy - bal[1], bal[0] - gx) * 180) / Math.PI;
  check(gx < SALAO[0] && gy > SALAO[1] + 1 && gy < SALAO[3] - 1 && GR.z < DV.z && Math.abs(ang) < 45 && /views: \[\{ room: 'A Balança Grande'/.test(src), `a grade na parede da direita, dentro do desvio (z ${GR.z}): de frente para o salão de pesos, a Balança Grande a ${Math.abs(ang).toFixed(0)}° da frente; a sala declara a vista (\`views\`)`);
  const P = SALA.p27;
  const L = P.lisa;
  const SQ = P.soquete;
  const NI = P.nicho;
  const Z0 = S.Z0;
  const dGiz = Math.hypot(1.3, 1.6 - L.y);
  check(dGiz < 4.5 && /sockets: \[\.\.\.movel\.sockets, p27\.socket\]/.test(src), `de pé no desvio, a 1,3 m da parede do fundo: o giz alcança a lisa (${dGiz.toFixed(2)} m) e o soquete é encaixe`);
  const ropes = VC.flatMap((c) => c.v.map((id) => [pan[id][0] + c.spots[id][0], pan[id][1] + c.spots[id][1]]));
  const dCorda = Math.min(...ropes.map(([x, z]) => Math.hypot(SQ.x - x, Z0 + 0.32 - z)));
  check(dCorda > 5 && SQ.x > DV.x0 && Z0 + 0.32 < DV.z && !/skyHoles/.test(src), `o soquete fica a ${dCorda.toFixed(1)} m da corda mais perto, atrás do muro do desvio: nenhum arremesso às cordas chega nele; a sala não tem furo`);
  check(/if \(lisa\.done\(\)\)/.test(src) && Math.abs(NI.x - L.x) < 1.6 && L.w_.join(' ') === 'abrir pedra conf' && P.tabua.w_.join(' ') === 'condenado crime perg', 'sem esfregar, a pedra polida não pega; lida, o Fogo a acende e a pedra do nicho corre: «ABRIR PEDRA CONFIRMADO»; em cima, «CONDENADO CRIME ?»');
  const hp = readFileSync(new URL('../src/story/herpages.ts', import.meta.url), 'utf8');
  check(/id: 'p27'/.test(hp) && /diary\.addPage\('p27'\)/.test(src) && /bonus: \(\) => p27\.open/.test(src), 'a folha p27 está no caderno e o nicho a entrega; abrir conta como o segredo da sala (bonus)');
  check(/recomecar: \(\) => \{[^}]*resetAll\(\)/.test(code) && !/p27\.reset|lid/.test(code.slice(code.indexOf('const resetAll = () => {'), code.indexOf('};', code.indexOf('const resetAll = () => {')))), 'a recusa não fecha o nicho da p27 nem apaga a lisa lida');
}

console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
