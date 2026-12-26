// Verifica «MAL CONTADO» (capítulo 6, s10; docs/cap6/puzzles.md §11), com as regras do jogo (src/scene/contaRegra.js e entaoRegra.js) e o bloco SALA de
// rooms/c6malcontado.ts: a resposta é uma só (a menos da ordem do que não se toca), cada peça da ideia é necessária, ninguém fica preso, e quanto custa testar.
// Uso: node tools/verify_c6_malcontado.mjs
import { readFileSync } from 'node:fs';
import { chega as anda, vocabulario } from './entao_modelo.mjs';
import { lerSala6, min, planta6 } from './nao_modelo.mjs';
import { aceita, comeca, leva, vazia } from '../src/scene/contaRegra.js';
import { VEL, acontece, caixaDoTrecho, chega, mesmaChegada, semCortados } from '../src/scene/entaoRegra.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const S = lerSala6('c6malcontado');
const codigo = readFileSync(new URL('../src/scene/rooms/c6malcontado.ts', import.meta.url), 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');

console.log('── a sala ──');
{
  const j = planta6('Mal Contado');
  check(!!j && j.x === S.mundo.origem[0] && j.z === S.mundo.origem[1] && j.y === S.planta.nivel && j.saida.join() === `L,${S.mundo.saida.z}` && j.entrada.join() === `R,${S.mundo.entrada.z}`, 'a origem, a entrada e a saída são as da planta');
}
const P = new Map([['S', { x: S.sino.p[0], y: 0, z: S.sino.p[1], tipo: 'instante' }], ...S.marcos.map((m) => [m.id, { x: m.p[0], y: 0, z: m.p[1], tipo: 'marco' }]), ...S.bracos.map((b) => [b.id, { x: b.p[0], y: 0, z: b.p[1], tipo: 'instante' }])]);
const BR = new Map(S.bracos.map((b) => [b.id, b]));
const RAS = S.rastros.map((ids) => ({ room: 0, ids, ds: ids.slice(1).map((q, k) => Math.hypot(P.get(q).x - P.get(ids[k]).x, P.get(q).z - P.get(ids[k]).z)) }));

// ══ UMA BATIDA ══ o sino toca; a luz corre pela regra do ENTÃO (a do jogo); `cortes` = os trechos riscados ('r.k'), ou 'S'
function batida(conta, cortes) {
  let c = conta;
  const cort = (r, k) => cortes.includes(`${r}.${k}`);
  let ps = cortes.includes('S') ? [] : semCortados(acontece(RAS, 'S', 0), cort);
  const ev = [];
  while (ps.length) {
    ps.sort((a, b) => a.t - b.t || a.r - b.r || a.k - b.k);
    const p = ps.shift();
    const id = RAS[p.r].ids[p.k + 1];
    ps = ps.filter((o) => !mesmaChegada(o, p, RAS));
    if (chega(P.get(id).tipo, false) !== 'baque') continue;
    if (BR.has(id)) {
      const n = leva(BR.get(id), c);
      ev.push({ id, t: p.t, moveu: !!n });
      c = n ?? c;
    }
    ps.push(...semCortados(acontece(RAS, id, p.t), cort));
  }
  return { c, ev };
}
const cheia = batida(comeca(S), []);
{
  check(cheia.ev.map((e) => e.id).join() === 'a1,b1,a2,b2,a3,b3', `a luz passa pelos braços nesta ordem: ${cheia.ev.map((e) => `${e.id} ${e.t.toFixed(2)} s`).join(', ')}`);
  const ts = cheia.ev.map((e) => e.t);
  check(ts.every((t, i) => !i || t - ts[i - 1] >= 0.35), `nunca dois ao mesmo tempo (o menor intervalo: ${Math.min(...ts.slice(1).map((t, i) => t - ts[i])).toFixed(2)} s)`);
  check(S.sino.cada - ts.at(-1) >= 7, `entre a última placa e a batida seguinte há ${(S.sino.cada - ts.at(-1)).toFixed(1)} s para mudar os cortes`);
}

// ══ A BUSCA ══ todos os pares de cortes; guardam-se os que fazem coisas diferentes
const TRECHOS = ['S', ...RAS.flatMap((r, i) => r.ds.map((_, k) => `${i}.${k}`))];
const PARES = [[], ...TRECHOS.map((t) => [t]), ...TRECHOS.flatMap((t, i) => TRECHOS.slice(i + 1).map((u) => [t, u]))];
const jeitos = new Map();
for (const k of PARES) {
  const nome = batida([9, 9, 9, 9], k).ev.map((e) => e.id).sort().join('') || '-';
  if (!jeitos.has(nome) || jeitos.get(nome).length > k.length) jeitos.set(nome, k);
}
const chv = (c) => c.join('');
const META = S.cochos.map((c) => c.diz);
function mapa({ cfg = [...jeitos.values()], vale = () => true } = {}) {
  const G = new Map([[chv(comeca(S)), { c: comeca(S), d: 0, vai: [] }]]);
  let fr = [...G.values()];
  for (let d = 1; fr.length; d++) {
    const nx = [];
    for (const s of fr)
      for (const k of cfg) {
        const r = batida(s.c, k);
        if (!r.ev.some((e) => e.moveu) || !vale(r, s)) continue;
        const q = chv(r.c);
        s.vai.push([q, r.ev.map((e) => e.id).join('+')]);
        if (!G.has(q)) {
          G.set(q, { c: r.c, d, vai: [] });
          nx.push(G.get(q));
        }
      }
    fr = nx;
  }
  return G;
}
const G = mapa();
const fim = chv(META);
const caminhos = (() => {
  const volta = new Map();
  for (const [q, s] of G) for (const [n] of s.vai) volta.set(n, [...(volta.get(n) ?? []), q]);
  const bons = new Set([fim]);
  const fila = [fim];
  while (fila.length) for (const q of volta.get(fila.pop()) ?? []) if (!bons.has(q)) bons.add(q), fila.push(q);
  const out = [];
  const rec = (q, a) => (q === fim ? out.push(a) : G.get(q).vai.forEach(([n, j]) => bons.has(n) && rec(n, [...a, j])));
  rec(chv(comeca(S)), []);
  return { out, bons };
})();
console.log('── a resposta ──');
{
  const { out, bons } = caminhos;
  console.log(`· ${PARES.length} jeitos de pôr até dois cortes, que fazem ${jeitos.size} coisas diferentes; ${G.size} contas a que a máquina pode chegar; o começo ${chv(comeca(S))}, o que a porta quer ${fim}`);
  check(out.length > 0, `chega-se à resposta em ${G.get(fim)?.d} batidas`);
  const mult = new Set(out.map((a) => [...a].sort().join(' | ')));
  check(mult.size === 1 && out.every((a) => a.length === G.get(fim).d), `todo caminho que chega usa as MESMAS batidas (${[...mult][0]}); mudam só ${out.length} ordens`);
  const i1 = (a) => a.findIndex((x) => x.startsWith('a'));
  check(out.every((a) => a.slice(i1(a)).every((x) => x.startsWith('a'))), 'em todos, o rastro do oeste (b) vem inteiro antes do do leste (a)');
  check(bons.size <= 12, `só ${bons.size} das ${G.size} contas ainda têm saída`);
  let c = comeca(S);
  console.log(`· um deles: ${out[0].map((j) => { c = batida(c, jeitos.get(j.split('+').sort().join(''))).c; return `[${j}] → ${chv(c)}`; }).join('   ')}`);
}
console.log('── cada ideia é necessária ──');
{
  const sem = (rot, o) => {
    const g = mapa(o);
    check(!g.has(fim), `${rot}: não chega (${g.size} contas)`);
  };
  sem('deixar a máquina trabalhar, sem cortar', { cfg: [[]] });
  sem('um corte só', { cfg: PARES.filter((k) => k.length < 2) });
  sem('nunca deixar um braço mexer num cocho vazio («esse eu não posso deixar passar»)', { vale: (r) => r.ev.every((e) => e.moveu) });
  sem('nunca deixar cair pedra no campo', { vale: (r) => !r.ev.some((e) => e.moveu && BR.get(e.id).para < 0) });
  for (const k of [...jeitos.values()].filter((k) => k.length)) if (mapa({ cfg: [k] }).has(fim)) check(false, `os mesmos cortes ${k} do começo ao fim bastam`);
  check(true, 'os mesmos cortes do começo ao fim: nenhum par chega');
  const g = mapa({ cfg: [...jeitos.entries()].filter(([n]) => /^a+/.test(n) || n === '-').map(([, k]) => k) });
  check(!g.has(fim), 'só o rastro do leste: não chega');
  // o leste primeiro
  const l = mapa({ vale: (r, s) => !(r.ev.some((e) => e.id[0] === 'b') && s.c[3] > 0) });
  check([...G].every(([q, s]) => !caminhos.bons.has(q) || s.c[3] === 0 || !s.vai.some(([n, j]) => caminhos.bons.has(n) && j.includes('b'))) && l.has(fim), 'com pedra no cocho mais baixo, o rastro do oeste já não serve (o primeiro braço dele a joga fora)');
}
console.log('── a sorte e a força bruta ──');
{
  const { cada } = S.sino;
  const T = S.custo;
  // ao acaso: a cada batida, um jeito qualquer de cortar entre os que mexem em alguma coisa, até nada mais servir
  const p = new Map([[chv(comeca(S)), 1]]);
  for (const [q, s] of [...G].sort((a, b) => a[1].c.reduce((t, n, i) => t + n * [8, 5, 3, 1][i], 0) < b[1].c.reduce((t, n, i) => t + n * [8, 5, 3, 1][i], 0) ? 1 : -1)) for (const [n] of s.vai) p.set(n, (p.get(n) ?? 0) + (p.get(q) ?? 0) / s.vai.length);
  const px = p.get(fim);
  check(px <= 1 / 1000, `ao acaso, uma rodada inteira acerta 1 vez em ${Math.round(1 / px).toLocaleString('pt-BR')}`);
  // o testador que já sabe tudo o que cada braço faz e anota: visita as contas da mais perto à mais longe, refazendo o caminho a cada vez
  let t = 0;
  let n = 0;
  const porD = [...G.values()].sort((a, b) => a.d - b.d);
  for (const s of porD) {
    if (chv(s.c) === fim) break;
    for (const _ of s.vai) {
      n++;
      t += T.recomeca + (s.d + 1) * (cada + T.corte);
    }
  }
  const nd = G.get(fim).d;
  const iguais = porD.filter((s) => s.d === nd).length;
  check(t / 2 >= 5 * T.pensar, `à força, anotando tudo: ~${Math.round(n / 2)} provas, ${min(t / 2)}, contra ~${min(T.pensar)} de pensar (${Math.round(t / 2 / T.pensar)} vezes; ${iguais} contas à mesma distância; os tempos são estimativas)`);
  // o guloso: em cada batida, o jeito que mais aproxima da conta pedida
  const erro = (c) => c.reduce((a, v, i) => a + Math.abs(v - META[i]), 0);
  let c = comeca(S);
  const vi = [];
  for (let k = 0; k < 30 && !aceita(S, c); k++) {
    const op = [...jeitos.values()].map((j) => batida(c, j)).filter((r) => r.ev.some((e) => e.moveu)).sort((a, b) => erro(a.c) - erro(b.c));
    if (!op.length || erro(op[0].c) >= erro(c)) break;
    c = op[0].c;
    vi.push(chv(c));
  }
  check(!aceita(S, c), `quem escolhe sempre o que mais aproxima os números para em ${vi.at(-1)} (${vi.join(' → ')})`);
}
console.log('── nunca preso ──');
{
  let c = comeca(S);
  let n = 0;
  const vistas = [chv(c)];
  while (!vazia(c) && n < 40) c = batida(c, []).c, n++, vistas.push(chv(c));
  check(vazia(c), `sozinha, a máquina se esvazia em ${n} batidas (${Math.round(n * S.sino.cada)} s), e a Casa torna a encher: ${vistas.join(' → ')}`);
  check(!vistas.includes(fim), 'trabalhando sozinha, ela nunca passa pela resposta');
  check([...G.values()].every((s) => s.c.every((v) => v <= 7)), 'nenhum cocho passa de 7 pedras (é o que se desenha)');
  const L = S.cocho / 2;
  const pas = S.passarela.rect;
  const cal = S.bracos.map((b) => {
    const a = S.cochos[b.de].p;
    if (b.para < 0) return [a[0] + 0.59, pas[3], a[0] + 0.85, a[1] - L + 0.1];
    const q = S.cochos[b.para].p;
    const s = Math.sign(q[0] - a[0]);
    const z = a[1] + L + (b.id === 'b2' ? 0.42 : 0.16);
    return [Math.min(a[0] + s * 0.2, q[0] - s * 0.2), z - 0.12, Math.max(a[0] + s * 0.2, q[0] - s * 0.2), z + 0.12];
  });
  const [px, pz] = S.sino.peso;
  const rects = [pas, S.muro, S.campo, ...S.cochos.map((c) => [c.p[0] - L, c.p[1] - L, c.p[0] + L, c.p[1] + L]), ...cal, [px - 0.3, pz - 0.15, px + 0.3, pz + 0.3], ...S.laminas.map((l) => (l.eixo === 'x' ? [l.c - 0.07, l.de, l.c + 0.07, l.ate] : [l.de, l.c - 0.07, l.ate, l.c + 0.07]))];
  const de = [S.passarela.degraus.x0 - 0.5, (pas[1] + pas[3]) / 2];
  const vai = anda(S.caixa, rects, de);
  check(vai([X(S.caixa.X0), S.mundo.saida.z]) && S.bracos.every((b) => vai([b.p[0], b.p[1] + 0.8], 0.3)), 'do pé dos degraus vai-se à porta e a todas as placas, com todas as lâminas de pé');
  check(S.cochos.every((c) => c.p[0] > pas[0] - 0.5 && c.p[0] < pas[2] && c.p[1] - L - pas[3] < 2.5), `o que cada cocho diz lê-se da passarela, a ${(S.cochos[0].p[1] - L - pas[3]).toFixed(2)} m da beira`);
  function X(x0) {
    return x0 + 0.7;
  }
}
console.log('── os alvos ──');
{
  const cx = RAS.flatMap((r, i) => r.ds.map((_, k) => ({ id: `${i}.${k}`, c: caixaDoTrecho({ ...P.get(r.ids[k]), y: 0 }, { ...P.get(r.ids[k + 1]), y: 0 }) })));
  check(cx.every(({ c }) => Math.max(c[3] - c[0], c[5] - c[2]) >= 0.65), `todo trecho tem pelo menos ${Math.min(...cx.map(({ c }) => Math.max(c[3] - c[0], c[5] - c[2]))).toFixed(2)} m de alvo`);
  const meio = (c) => [(c[0] + c[3]) / 2, (c[2] + c[5]) / 2];
  let m = 99;
  for (const a of cx) for (const b of cx) if (a.id < b.id && a.id[0] !== b.id[0]) m = Math.min(m, Math.hypot(meio(a.c)[0] - meio(b.c)[0], meio(a.c)[1] - meio(b.c)[1]));
  check(m >= 1.5, `os alvos dos dois rastros ficam a ${m.toFixed(1)} m um do outro, pelo menos`);
}
console.log('── as palavras ──');
{
  const V = vocabulario();
  const usa = [...new Set([...S.verga, ...S.cochos.map((c) => `n${c.diz}`), 'pedra'])];
  const falta = usa.filter((w) => w !== 'seguir' && !V.get(w)?.fortes); // (ENTÃO é a face 5)
  check(!falta.length, `toda palavra da porta e dos cochos já foi ensinada: ${usa.join(', ')}${falta.length ? ` (faltam ${falta})` : ''}`);
  check(!usa.includes('grande') && !usa.includes('lancar') && !usa.includes('casa') && !S.laminas.some((l) => l.palavras.includes('lancar') || l.palavras.includes('casa')), 'nem GRANDE (o título), nem LANÇAR, nem CASA');
  check(/nao: true/.test(codigo) && /ctx\.eco\.clear\(\)/.test(codigo) && /ambience: /.test(codigo) && /export (function|const) arDoCampo\b[^]*?semMusica: true/.test(readFileSync(new URL('../src/scene/rooms/c6som.ts', import.meta.url), 'utf8')), 'a sala limpa o eco e o NÃO ao recomeçar, e não tem música');
}
console.log(`── a régua ── I 3 · O 2 · M 3 · Inf 2 · F 3 = 13, faixa 4`);
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
