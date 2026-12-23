// Verifica «PEDRA MOLHADA» (capítulo 5, s1; a 1ª introdução do DESLIZAR; docs/cap5/puzzles.md §1). Lê o bloco SALA da sala
// (src/scene/rooms/c5pedramolhada.ts) ou, enquanto ela não existir, o do projeto. Prova:
//   1. a planta e o chão: as paradas, as faixas, o dado passa por baixo da grade, o jogador não; o portão aberto leva à saída;
//   2. uma resposta só: a luz tem UM caminho que acende TRÊS, CINCO e UM, nesta ordem e só eles, com quantos rastros forem;
//   3. as armadilhas: a rota direta, o braseiro que já arde, o marco que reparte a luz;
//   4. a sorte e a força bruta; 5. as palavras; 6. a ficha da régua.
// Uso: node tools/verify_c5_pedramolhada.mjs
import { empurrao } from '../src/scene/entaoRegra.js';
import { V, aceita, arvores, cadeia, chega, confereChao, corridas, dados, historia, lerSala, luz, passeios, plantaJogo, salaDe, vocabulario } from './entao_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c5pedramolhada');
console.log(`(o bloco SALA de ${fonte})`);
const S = salaDe(SALA);
const tipo = (() => {
  const t = new Map(S.paradas.map((p) => [p.id, p.tipo]));
  return (id) => t.get(id);
})();
const nome = Object.fromEntries(SALA.paradas.map((p) => [p.id, { n0: 'ZERO', n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO' }[p.n] ?? (p.id === 'X' ? 'o que já arde' : p.id)]));
const diz = (h) => (h.length ? h.map((x) => `${nome[x.id]} aos ${x.m} m`).join(', ') : 'nada');

console.log('1. A planta e o chão');
{
  const j = plantaJogo('Pedra Molhada');
  check(!!j && j.x === SALA.mundo.origem[0] && j.z === SALA.mundo.origem[1] && j.y === SALA.planta.nivel && j.saida[0] === 'R' && j.saida[1] === SALA.mundo.saida.z && j.entrada[0] === 'B' && j.entrada[1] === SALA.mundo.entrada.x, 'a origem, a altura, a entrada e a saída são as de src/scene/planta_cap5.json (que a planta confere com a caixa aprovada)');
}
const bras = SALA.paradas.filter((p) => p.braseiro);
S.solidos = [...S.solidos, ...bras.map((p) => [p.braseiro[0] - 0.3, 0, p.braseiro[1] - 0.3, p.braseiro[0] + 0.3, 1.1, p.braseiro[1] + 0.3])];
const G = confereChao(SALA, S, check, empurrao);
check(SALA.grade.fresta >= 2 * S.R + 0.05, `o dado (${2 * S.R} m) passa por baixo da grade (fresta de ${SALA.grade.fresta} m)`);
{
  const g = SALA.grade;
  const [bx, pc] = [bras.map((p) => [p.braseiro[0] - 0.3, p.braseiro[1] - 0.3, p.braseiro[0] + 0.3, p.braseiro[1] + 0.3]), SALA.poco.rect];
  const al = [SALA.alavanca[0] - 0.2, SALA.alavanca[1] - 0.2, SALA.alavanca[0] + 0.2, SALA.alavanca[1] + 0.2];
  const fechada = [[SALA.caixa.X0, g.z - 0.1, SALA.caixa.X1, g.z + 0.1]];
  const aberta = [[SALA.caixa.X0, g.z - 0.1, g.portao[0], g.z + 0.1], [g.portao[1], g.z - 0.1, SALA.caixa.X1, g.z + 0.1]];
  const pe = [-2.5, SALA.patamar.degraus.zLow + 0.5];
  const antes = chega(SALA.caixa, [...bx, pc, al, ...fechada], pe);
  const depois = chega(SALA.caixa, [...bx, pc, al, ...aberta], pe);
  const sai = [SALA.caixa.X1 - 0.4, SALA.mundo.saida.z];
  check(antes([-2, -11], 0.3) && antes(SALA.alavanca, 0.9), 'da entrada, o jogador chega ao pé da alavanca e à alavanca');
  check(!antes(sai) && !antes([0, -8]), 'com o portão fechado, ele não passa da grade');
  check(depois(sai), 'com o portão aberto, chega à porta da saída (os braseiros e a escada do atalho não fecham o caminho)');
}

console.log('2. Uma resposta só');
const arv = arvores(G, tipo, 'L', SALA.acesas, SALA.ordem, 1e-6);
check(arv.length === 1, `com QUALQUER conjunto de trechos e quantos rastros forem, a luz só tem ${arv.length} caminho que acende ${SALA.ordem.map((i) => nome[i]).join(', ')}, nesta ordem e só eles`);
const sol = SALA.solucao[0];
const tr = (ids) => ids.slice(1).map((id, k) => [ids[k], id, G.get(ids[k]).find((x) => x.id === id)?.m]);
check(sol.slice(1).every((id, k) => G.get(sol[k]).some((x) => x.id === id)), `a solução escrita se desenha: ${sol.length - 1} empurrões, ${tr(sol).reduce((s, t) => s + t[2], 0)} m`);
{
  const h = historia(S, [sol], 'L', SALA.acesas).map((x) => ({ id: x.id, m: Math.round(x.t * V * 1e6) / 1e6 }));
  check(aceita(h, SALA.ordem) && JSON.stringify(h) === JSON.stringify(luz(tr(sol), tipo, 'L', SALA.acesas)), `ela acende ${diz(h)} (${(h.at(-1).m / V).toFixed(1)} s de luz)`);
  const folga = Math.min(...h.slice(1).map((x, i) => x.m - h[i].m));
  check(folga >= 2, `entre um braseiro e o seguinte há pelo menos ${folga} m (${folga / V} s): a ordem se vê`);
}

console.log('3. As armadilhas');
const H = (ids) => luz(tr(ids), tipo, 'L', SALA.acesas);
for (const [ids, t] of [
  [['L', 'B1'], 'o braseiro mais perto, em frente, é o UM, que tem de ser o último'],
  [['L', 'N', 'B3', 'X', 'm3', 'B5', 'm1', 'B1'], 'a rota curta passa pelo braseiro que já arde, e a luz morre nele'],
  [['L', 'N', 'B3', 'm2', 'm6', 'm5', 'm3', 'B5', 'm3', 'B1'], 'voltar pelo marco reparte a luz: os dois acendem juntos'],
  [['L', 'N', 'B3', 'm2', 'B1', 'm1', 'B5'], 'pelo norte, o UM vem antes do CINCO'],
]) {
  if (tr(ids).some((x) => x[2] === undefined)) check(false, `a armadilha ${ids.join(' ')} não se desenha`);
  else check(!aceita(H(ids), SALA.ordem), `${ids.join(' → ')}: ${t}. Acende ${diz(H(ids))}`);
}
{
  const semX = arvores(G, (id) => (id === 'X' ? 'marco' : tipo(id)), 'L', [], SALA.ordem, 1e-6);
  const curta = Math.min(...semX.map((a) => a.ms.at(-1)));
  check(semX.length > 1 && curta < arv[0].ms.at(-1), `sem o braseiro que já arde haveria ${semX.length} respostas, a mais curta com ${curta} m (em vez de ${arv[0].ms.at(-1)}): ele é parte do puzzle`);
  const outras = [['B3', 'B1', 'B5'], ['B1', 'B3', 'B5'], ['B1', 'B5', 'B3']].map((o) => arvores(G, tipo, 'L', SALA.acesas, o, 1e-6).length);
  check(outras.every((n) => n > 0), `a ordem tem de ser lida: os mesmos três braseiros acendem também em outras três ordens (${outras.join(', ')} jeitos), e a Casa recusa`);
}
for (const p of bras.filter((b) => b.id !== 'X')) check(alcanca(p.id), `o ${nome[p.id]} pode acender (não é enfeite)`);
function alcanca(id) {
  let ok = false;
  passeios(G, 'L', 8, (ids, t) => ids.at(-1) === id && !ok && luz(t, tipo, 'L', SALA.acesas).some((x) => x.id === id) && (ok = true));
  return ok;
}

console.log('4. A sorte e a força bruta');
const c = SALA.custo;
const N = sol.length - 1;
const seg = (n) => n * c.empurrao + c.montar + c.julgar;
const min = (s) => (s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);
const pensar = c.pensar * 60;
let nota = 0;
{
  const K = 11;
  let [n, certos, p] = [0, 0, 0];
  const resp = new Set();
  const porTam = {};
  let leu = 0;
  let leuCerto = [];
  passeios(G, 'L', K, (ids, t, pr) => {
    n++;
    const h = luz(t, tipo, 'L', SALA.acesas);
    resp.add(h.map((x, i) => x.id + (i + 1 < h.length && h[i + 1].m - x.m < 0.375 ? '=' : '>')).join(''));
    const ok = aceita(h, SALA.ordem);
    if (ok) certos++;
    if (t.length === N) {
      porTam.n = (porTam.n ?? 0) + 1;
      if (ok) p += pr;
    }
    // (quem lê a frase e não entende a luz: desenha rastros que passam por TRÊS, CINCO e UM, nesta ordem, sem tocar outro apagado, e param no UM)
    const v = [...new Set(ids.filter((i) => /^B/.test(i)))];
    if (t.length <= N && ids.at(-1) === SALA.ordem.at(-1) && v.join() === SALA.ordem.join()) {
      leu++;
      if (ok) leuCerto.push(leu);
    }
  });
  const p1 = 1 / resp.size;
  note(`rastros de 1 a ${K} empurrões: ${n}; certos: ${certos}; respostas diferentes que a Casa pode ver: ${resp.size}`);
  check(p1 <= 1 / 100, `p1 (contando só respostas DIFERENTES, a conta mais dura): 1 em ${resp.size} (introdução: no máximo 1 em 100)`);
  check(p <= 1 / 1000, `empurrar ao acaso ${N} vezes acerta 1 vez em ${Math.round(1 / p)}: ${min((1 / p) * seg(N))}`);
  const ideal = (resp.size / 2) * seg(7);
  nota = ideal >= 5 * pensar ? 2 : ideal >= 3 * pensar ? 2 : 0; // (3 pediria também p1 ≤ 1/1000)
  check(ideal >= 3 * pensar, `o melhor testador que não lê (só respostas novas, nunca repete uma): ~${Math.round(resp.size / 2)} tentativas, ${min(ideal)}; pensar, ~${c.pensar} min (${(ideal / pensar).toFixed(1)} vezes; a introdução pede 3)`);
  note(`quem lê a frase e não entende a luz: ${leu} rastros de até ${N} empurrões passam por TRÊS, CINCO e UM nesta ordem, e ${leuCerto.length} serve: em média ${min(((leu + 1) / 2) * seg(8))} (${((((leu + 1) / 2) * seg(8)) / pensar).toFixed(1)} vezes o pensar)`);
}
{
  const r = dados(51);
  corridas.max = 0;
  const vai = (k) => {
    const ids = ['L'];
    while (ids.length < k) {
      const s = G.get(ids.at(-1));
      ids.push(s[Math.floor(r() * s.length)].id);
    }
    return ids;
  };
  for (let i = 0; i < 3000; i++) cadeia(S, [vai(24), vai(24)], [{ id: 'L', t: 0 }], SALA.acesas, 40);
  check(corridas.max < 150, `no pior de 3000 pares de rastros compridos ao acaso, ${corridas.max} luzes ao mesmo tempo (a trava do motor é 200)`);
}

console.log('5. As palavras');
{
  const Voc = vocabulario();
  const pede = [...new Set(SALA.frase)].filter((w) => w !== 'seguir');
  const mal = pede.filter((w) => !Voc.get(w) || Voc.get(w).vezes < 2 || !Voc.get(w).fortes);
  check(!mal.length, `toda palavra da frase, menos a da face, já foi ensinada (${pede.join(', ')})${mal.length ? `; FALTAM ${mal.join(', ')}` : ''}`);
  check(Voc.has('seguir'), `ENTÃO já foi visto (${Voc.get('seguir')?.onde.join('; ')}); aqui o 1º pulso o ensina pelo efeito`);
}

console.log('6. A ficha da régua');
{
  const f = { I: 2, O: 2, M: 1, Inf: 1, F: nota };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(f.I >= 2 && f.O >= 2 && f.F >= 2 && t >= 7 && t <= 9, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 2 (7 a 9), como pede a 1ª sala da face`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
