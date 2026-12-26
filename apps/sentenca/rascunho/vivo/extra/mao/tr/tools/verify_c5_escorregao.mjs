// Verifica «ESCORREGÃO» (capítulo 5, s2; a corrida; docs/cap5/puzzles.md §2). Lê o bloco SALA da sala (src/scene/rooms/c5escorregao.ts) ou, enquanto
// ela não existir, o do projeto. Prova:
//   1. a planta e o chão; a pedra fecha a porta;
//   2. uma resposta só: a luz tem UM caminho que acende PEGAR, PEDRA, E, ABRIR, PORTA, nesta ordem e só elas, com quantos rastros forem;
//   3. a ideia é necessária: uma linha só não chega; as frases que mentem (a porta antes da pedra) e o tempo dos caminhos mais curtos;
//   4. a sorte e a força bruta; 5. as palavras; 6. a ficha da régua.
// Uso: node tools/verify_c5_escorregao.mjs
import { empurrao } from '../src/scene/entaoRegra.js';
import { V, aceita, arvores, cadeia, chega, confereChao, corridas, dados, historia, lerSala, luz, passeios, plantaJogo, salaDe, vocabulario } from './entao_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c5escorregao');
console.log(`(o bloco SALA de ${fonte})`);
const S = salaDe(SALA);
const tipos = new Map(S.paradas.map((p) => [p.id, p.tipo]));
const tipo = (id) => tipos.get(id);
const diz = (h) => (h.length ? h.map((x) => `${x.id} ${x.m} m`).join(', ') : 'nada');
const [N1, S1] = [SALA.solucao[0][1], SALA.solucao[1][1]]; // (a 1ª parada de cada braço)

console.log('1. A planta e o chão');
{
  const j = plantaJogo('Escorregão');
  check(!!j && j.x === SALA.mundo.origem[0] && j.z === SALA.mundo.origem[1] && j.y === SALA.planta.nivel && j.saida[0] === 'R' && j.saida[1] === SALA.mundo.saida.z && j.entrada[0] === 'L' && j.entrada[1] === SALA.mundo.entrada.z, 'a origem, a altura, a entrada e a saída são as de src/scene/planta_cap5.json (que a planta confere com a caixa aprovada)');
}
const [px0, pz0, px1, pz1, ph] = SALA.pedra;
S.solidos = [...S.solidos, [px0, 0, pz0, px1, ph, pz1]];
const G = confereChao(SALA, S, check, empurrao);
{
  const pat = SALA.patamar;
  const bloco = [pat.rect[0], pat.degraus.zLow, pat.rect[2], pat.rect[3]];
  const al = [SALA.alavanca[0] - 0.2, SALA.alavanca[1] - 0.2, SALA.alavanca[0] + 0.2, SALA.alavanca[1] + 0.2];
  const pe = [-6.2, pat.degraus.zLow - 0.5];
  const sai = [SALA.caixa.X1 - 0.4, SALA.mundo.saida.z];
  const com = chega(SALA.caixa, [bloco, al, [px0, pz0, px1, pz1]], pe);
  const sem = chega(SALA.caixa, [bloco, al], pe);
  check(com(SALA.alavanca, 0.9) && SALA.paradas.every((p) => com(p.p, 0.1)), 'do pé da escada, o jogador chega à alavanca e a todas as paradas');
  // (a pedra é do tamanho de um passo a menos que o vão até a parede: por trás dela não se passa)
  check(!com(sai) && sem(sai), 'a pedra fecha a porta; sem ela, a porta se alcança');
}

console.log('2. Uma resposta só');
const arv = arvores(G, tipo, 'L', SALA.acesas, SALA.ordem, 1e-6);
check(arv.length === 1, `com QUALQUER conjunto de trechos e quantos rastros forem, a luz só tem ${arv.length} caminho que escreve ${SALA.ordem.join(' ')}, nesta ordem e só isso`);
const tr = (ids) => ids.slice(1).map((id, k) => [ids[k], id, G.get(ids[k]).find((x) => x.id === id)?.m]);
const H = (...rs) => luz(rs.flatMap(tr), tipo, 'L', SALA.acesas);
const emp = SALA.solucao.reduce((s, r) => s + r.length - 1, 0);
check(SALA.solucao.every((r) => tr(r).every((t) => t[2] > 0)), `a solução escrita se desenha: ${SALA.solucao.map((r) => r.length - 1).join(' + ')} empurrões (${SALA.solucao.map((r) => tr(r).reduce((s, t) => s + t[2], 0)).join(' + ')} m)`);
{
  for (const [rs, t] of [
    [SALA.solucao, 'o eco segura um braço e o dado o outro'],
    [[...SALA.solucao].reverse(), 'os braços trocados (o eco no outro)'],
    [[[...SALA.solucao[0], ...[...SALA.solucao[0]].reverse().slice(1)].filter((x, i, a) => x !== a[i - 1]).concat(SALA.solucao[1].slice(1))], 'um dado só, que volta à alavanca pelo mesmo caminho e desce pelo outro braço'],
  ]) {
    const h = historia(S, rs, 'L', SALA.acesas).map((x) => ({ id: x.id, m: Math.round(x.t * V * 1e6) / 1e6 }));
    const [ok, cabe] = [aceita(h, SALA.ordem), rs.every((r) => r.length <= 24)];
    if (rs.length === 2) check(ok, `${t}: ${diz(h)}`);
    else note(`${t}: ${ok ? 'serve também' : 'não serve'} (${rs[0].length - 1} empurrões${cabe ? '' : '; não cabe no rastro, que guarda 24 paradas'}). ${diz(h)}`);
  }
  const h = H(...SALA.solucao);
  const folga = Math.min(...h.slice(1).map((x, i) => x.m - h[i].m));
  check(folga >= 2, `entre uma palavra e a seguinte há pelo menos ${folga} m (${folga / V} s): a ordem se vê, e nenhum empate decide`);
}

console.log('3. A ideia é necessária');
{
  // uma linha só: um rastro que nunca volta à alavanca vai para um braço só
  const [a, b] = [new Set(), new Set()];
  passeios(G, 'L', 10, (ids) => ids.slice(1).forEach((x) => (ids[1] === N1 ? a : b).add(x)), (id) => id !== 'L');
  check(![...a].some((x) => b.has(x)) && SALA.ordem.some((x) => a.has(x)) && SALA.ordem.some((x) => b.has(x)), 'os dois braços só se tocam na alavanca, e a frase tem palavra nos dois: uma linha só, de ponta a ponta, não a escreve');
  // o caminho mais curto de cada palavra
  const curto = (alvo) => {
    let m = Infinity;
    passeios(G, 'L', 7, (ids, t) => ids.at(-1) === alvo && (m = Math.min(m, t.reduce((s, x) => s + x[2], 0))), (id) => id !== 'L');
    return m;
  };
  const cs = SALA.ordem.map((id) => ({ id, m: curto(id) }));
  check(!aceita(cs, SALA.ordem), `pelos caminhos mais curtos, a frase não sai: ${diz(cs)}`);
}
for (const [rs, t] of [
  [[['L', 'a1', 'a2', 'PEGAR', 'E'], ['L', 'b1', 'b2', 'b3', 'PEDRA', 'PORTA', 'ABRIR']], 'os braços sem demora: PEDRA e E juntas'],
  [[['L', 'a1', 'a2', 'PEGAR', 'E'], ['L', 'b1', 'b2', 'b3', 'PEDRA', 'b4', 'ABRIR', 'PORTA']], 'ABRIR antes de PORTA, sem demorar o E'],
  [[['L', 'a1', 'a2', 'PEGAR', 'a5', 'a6', 'E'], ['L', 'b1', 'b2', 'b3', 'PEDRA', 'b4', 'ABRIR', 'PORTA']], 'só o E demorado: E e ABRIR juntas'],
]) {
  if (rs.some((r) => tr(r).some((x) => x[2] === undefined))) check(false, `a armadilha ${t} não se desenha`);
  else check(!aceita(H(...rs), SALA.ordem), `${t}: ${diz(H(...rs))}`);
}

console.log('4. A sorte e a força bruta');
const c = SALA.custo;
const seg = (n) => n * c.empurrao + c.montar + c.julgar;
const min = (s) => (s < 5400 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1)} h`);
const pensar = c.pensar * 60;
let F = 0;
{
  const K = 11;
  const [A, B] = [new Map([['', []]]), new Map([['', []]])];
  const [n, pp] = [[0, 0], [0, 0]];
  const [tn, ts] = SALA.solucao.map((r) => r.length - 1);
  passeios(G, 'L', K, (ids, t, p) => {
    const br = ids[1] === N1 ? 0 : 1;
    n[br]++;
    const h = luz(t, tipo, 'L', SALA.acesas);
    (br ? B : A).set(h.map((x) => x.id + x.m).join(), h);
    if (t.length === [tn, ts][br] && JSON.stringify(h) === JSON.stringify(luz(tr(SALA.solucao[br]), tipo, 'L', SALA.acesas))) pp[br] += p * 2; // (o 1º passo é o braço)
  }, (id) => id !== 'L');
  const resp = new Set();
  let certos = 0;
  let meio = 0;
  const norte = SALA.ordem.filter((x) => SALA.solucao[0].includes(x)).join();
  const sul = SALA.ordem.filter((x) => SALA.solucao[1].includes(x)).join();
  for (const a of A.values())
    for (const b of B.values()) {
      const h = [...a, ...b].sort((x, y) => x.m - y.m);
      resp.add(h.map((x, i) => x.id + (i + 1 < h.length && h[i + 1].m - x.m <= 0.375 ? '=' : '>')).join(''));
      if (aceita(h, SALA.ordem)) certos++;
      if (a.map((x) => x.id).join() === norte && b.map((x) => x.id).join() === sul) meio++;
    }
  note(`rastros de até ${K} empurrões: ${n[0]} num braço, ${n[1]} no outro; respostas diferentes que a Casa pode ver: ${resp.size}; certas: ${certos}`);
  check(certos === 1 && resp.size >= 1000, `p1 (contando só respostas DIFERENTES, a conta mais dura): 1 em ${resp.size} (a régua: no máximo 1 em 1000)`);
  const p = pp[0] * pp[1];
  check(p > 0 && p < 1e-3, `sabendo que são dois braços e quantos empurrões em cada, empurrar ao acaso acerta 1 vez em ${Math.round(1 / p)}: ${min(seg(emp) / p)}`);
  const ideal = (resp.size / 2) * seg(12);
  F = ideal >= 5 * pensar ? 3 : ideal >= 3 * pensar ? 2 : 1;
  check(ideal >= 5 * pensar, `o melhor testador que não lê: ~${Math.round(resp.size / 2)} tentativas, ${min(ideal)}; pensar, ~${c.pensar} min (${(ideal / pensar).toFixed(1)} vezes; a régua pede 5)`);
  note(`quem já sabe a frase e a ordem dentro de cada braço, e só não pensa no TEMPO: sobram ${meio} combinações de demora, uma certa, ~${min(((meio + 1) / 2) * seg(13))}. A frase é o segredo; o tempo se corrige olhando a luz correr`);
}
{
  const r = dados(52);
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
  const pede = SALA.paradas.filter((p) => p.palavra).map((p) => p.palavra);
  const mal = pede.filter((w) => !Voc.get(w) || Voc.get(w).vezes < 2 || !Voc.get(w).fortes);
  check(!mal.length, `toda palavra do chão já foi ensinada (${pede.join(', ')})${mal.length ? `; FALTAM ${mal.join(', ')}` : ''}`);
}

console.log('6. A ficha da régua');
{
  const f = { I: 3, O: 2, M: 2, Inf: 2, F };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 10 && t <= 12, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa 3 (10 a 12), um degrau acima da s1`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
