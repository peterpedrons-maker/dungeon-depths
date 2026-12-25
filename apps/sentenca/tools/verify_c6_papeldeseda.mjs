// O VERIFICADOR DE «PAPEL DE SEDA» (cap. 6, s12, na tela «Última Chamada»; docs/cap6/puzzles.md §13; docs/DIFICULDADE.md). Lê o bloco SALA da sala e a regra que o jogo usa
// (src/scene/sedaRegra.js). Prova: a arrumação é uma só; cada ferramenta faz falta (a Troca, a luz de trás, o segundo corte); os enganos não abrem; a frase de um lado só, à
// tinta, não se escreve; a sorte e a força bruta; o segredo; ninguém preso. Uso: node tools/verify_c6_papeldeseda.mjs
import { readFileSync } from 'node:fs';
import { abre, comeco, fazSoma, igual, leitura } from '../src/scene/sedaRegra.js';
const ler = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const TS = ler('../src/scene/rooms/c6papeldeseda.ts');
const S = JSON.parse(TS.match(/const SALA = (\{[\s\S]*?\n\}); \/\/ fim da SALA/)[1]);
const LEX = JSON.parse(ler('../src/story/lexicon.json'));
const FAM = Object.fromEntries(LEX.map((w) => [w.id, w.fam]));
const CRUA = fazSoma(LEX);
const mem = new Map();
const soma = (a, b) => { const k = `${a}|${b}`; if (!mem.has(k)) mem.set(k, CRUA(a, b)); return mem.get(k); };
let fail = 0;
const ok = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) fail++; };
const N = S.folhas.length;
const L = ['e', 'f'];

console.log('── a soma dos talhos ──');
{
  for (const [a, b, c] of [['sala', 'mesa', 'sala'], ['livro', 'dado', 'livro'], ['n3', 'n2', 'n5'], ['n4', 'n1', 'n5']]) ok(soma(a, b) === c, `${a} com ${b} por trás lê-se ${c}`);
  const l0 = L.map((l) => leitura(comeco(S), l, soma));
  ok(l0[0].every((w, i) => w === S.folhas[i].e), `no começo, de quem entra: ${l0[0].join(' ')} (a tinta)`);
  ok(l0[1].filter((w) => w && !S.folhas.some((q) => q.f === w)).length >= 1, `e do fundo, com o fogo atrás: ${l0[1].map((w) => w ?? 'riscos').join(' ')} (o cinco não está escrito em lado nenhum)`);
}

// ── todas as arrumações ── a Troca só passa palavras da mesma família: cada lugar guarda a família dele
const LUG = S.folhas.flatMap((q, i) => L.map((l) => ({ i, l, w: q[l], fam: FAM[q[l]] })));
const FAMS = [...new Set(LUG.map((q) => q.fam))];
const perms = (a) => { const o = []; const f = (p, r) => { if (!r.length) return void o.push(p); const v = new Set(); r.forEach((x, k) => { if (v.has(x)) return; v.add(x); f([...p, x], [...r.slice(0, k), ...r.slice(k + 1)]); }); }; f([], a); return o; };
const POR = FAMS.map((f) => { const g = LUG.filter((q) => q.fam === f); return { g, p: perms(g.map((q) => q.w)) }; });
const FORA = [[]];
for (let i = 0; i < N; i++) FORA.push([i]);
for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) FORA.push([i, j]);
const LUZ = [{ e: true, f: false }, { e: false, f: true }, { e: true, f: true }];
const est = { folhas: S.folhas.map(() => ({})), fora: Array(N).fill(false), espera: Array(N).fill(false), fogo: {} };
const todas = function* () {
  const vai = function* (k) {
    if (k === POR.length) return yield;
    for (const p of POR[k].p) { POR[k].g.forEach((q, n) => (est.folhas[q.i][q.l] = p[n])); yield* vai(k + 1); }
  };
  for (const _ of vai(0)) for (const f of FORA) { for (let i = 0; i < N; i++) est.fora[i] = f.includes(i); for (const z of LUZ) { est.fogo = z; yield f; } }
};
const deita = () => est.folhas.map((q, i) => (est.fora[i] ? '×' : `${q.e}|${q.f}`)).join('  ');
const arr = () => est.folhas.map((q) => `${q.e}|${q.f}`).join(' ');
let tot = 0;
const portas = new Map(); const segredos = new Map(); const so = { e: 0, f: 0 };
const quem = { portas: new Set(), segredos: new Set() };
// (o que também seria verdade diante das figuras, e a porta não aceita: tem de não ser possível fazer os dois lados com isto)
const VERD = { e: new Set(['sala n5 livro', 'n1 sala n5 livro', 'n5 livro sala', 'n5 livro n1 sala']), f: new Set(['dado n2 mesa', 'n1 dado n2 mesa', 'n2 mesa dado', 'n2 mesa n1 dado']) };
let outras = 0, tinta5 = 0, umCorte = 0;
for (const f of todas()) {
  tot++;
  const [a, b] = L.map((l) => leitura(est, l, soma).join(' '));
  if (a === S.diz.e.join(' ')) so.e++;
  if (b === S.diz.f.join(' ')) so.f++;
  if (abre(S, est, soma)) { const k = `${deita()}  (fogo ${est.fogo.e ? 'na entrada ' : ''}${est.fogo.f ? 'no fundo' : ''})`; portas.set(k, (portas.get(k) ?? 0) + 1); quem.portas.add(arr()); if (f.length < 2) umCorte++; }
  else if (VERD.e.has(a) && VERD.f.has(b)) outras++;
  if (igual(est, soma)) { const k = `${a}`; segredos.set(k, (segredos.get(k) ?? 0) + 1); quem.segredos.add(arr()); if (!(est.fogo.e && est.fogo.f)) fail++; }
}
const nP = [...portas.values()].reduce((a, b) => a + b, 0), nG = [...segredos.values()].reduce((a, b) => a + b, 0);
console.log(`── a porta (${tot.toLocaleString('pt-BR')} maneiras de deixar a sala) ──`);
ok(portas.size === 1, `uma só: ${[...portas.keys()].join(' ;; ')}`);
ok(nP <= 3, `(nas duas riscadas, o que sobra pode ficar de ${nP} maneiras: não se lê)`);
ok(outras === 0, 'nenhuma outra frase verdadeira diante das figuras cabe nos dois lados: a Casa nunca recusa quem disse a verdade');
ok(umCorte === 0, 'com um corte só, não abre: o dado e o eco');
{
  const sem = (muda) => { const q = comeco(S); let c = 0; for (const f of FORA) for (const z of LUZ) { S.folhas.forEach((_, i) => (q.fora[i] = f.includes(i))); q.fogo = z; if (muda(q, f, z)) c++; } return c; };
  ok(sem((q) => abre(S, q, soma)) === 0, 'sem trocar palavras, só com luz e cortes, não abre');
  ok(S.diz.e.some((w) => !LUG.some((q) => q.w === w)), `${S.diz.e.filter((w) => !LUG.some((q) => q.w === w)).join(', ')}: não estão talhadas em lado nenhum; só a soma as diz`);
}
console.log('── os enganos ──');
{
  const E = (fo, fora, fogo) => ({ folhas: fo.map(([e, f]) => ({ e, f })), fora: fo.map((_, i) => fora.includes(i)), espera: fo.map(() => false), fogo });
  const CERTA = [['sala', 'mesa'], ['n1', 'pedra'], ['n3', 'n2'], ['livro', 'dado'], ['n1', 'n4']];
  const F = { e: false, f: true };
  ok(abre(S, E(CERTA, [1, 4], F), soma), 'a certa abre');
  ok(!abre(S, E(CERTA, [1, 4], { e: true, f: true }), soma), 'os dois fogos acesos (o hábito): o lado do fundo também soma, e já não diz o dado nem a mesa');
  ok(!abre(S, E(CERTA, [1, 4], { e: true, f: false }), soma), 'o fogo do lado errado: não');
  ok(!abre(S, E([['sala', 'dado'], ['n1', 'pedra'], ['n3', 'n2'], ['livro', 'mesa'], ['n1', 'n4']], [1, 4], F), soma), 'a frase do fundo arrumada da esquerda para a direita de quem entra: do outro lado lê-se ao contrário');
  ok(!abre(S, E([['sala', 'mesa'], ['n1', 'pedra'], ['n2', 'n3'], ['livro', 'dado'], ['n1', 'n4']], [1, 4], F), soma), 'o três e o dois trocados de lado: não');
  ok(!abre(S, E([['mesa', 'sala'], ['n1', 'pedra'], ['n3', 'n2'], ['dado', 'livro'], ['n1', 'n4']], [1, 4], F), soma), 'só o lado da entrada certo: não');
  // riscar o fogo da entrada em vez de o trocar gasta um dos dois cortes
  ok(umCorte === 0, 'apagar o fogo da entrada com o NÃO gasta um corte, e sobra uma folha a mais');
}
console.log('── o caminho ──');
// trocas a fazer (em largura, uma família de cada vez)
const passos = (metas) => POR.map(({ g }, k) => {
  const alvo = new Set(metas.map((m) => { const w = m.split(' ').flatMap((q) => q.split('|')); return g.map((q) => w[q.i * 2 + (q.l === 'f' ? 1 : 0)]).join(); }));
  let f = [g.map((q) => q.w).join()]; const v = new Set(f); let d = 0;
  while (!f.some((x) => alvo.has(x))) { const p = []; for (const x of f) { const q = x.split(','); for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) { const r = [...q]; [r[i], r[j]] = [r[j], r[i]]; const s = r.join(); if (!v.has(s)) { v.add(s); p.push(s); } } } f = p; d++; }
  return d;
});
const tp = passos([...quem.portas]), tg = passos([...quem.segredos]);
const nt = tp.reduce((a, b) => a + b, 0) + 1;
ok(nt >= 5, `a porta: ${nt - 1} trocas de palavra, a do fogo, e dois cortes`);
ok(tg.reduce((a, b) => a + b, 0) >= 2, `o segredo: ${tg.reduce((a, b) => a + b, 0)} trocas, o segundo fogo aceso, e dois cortes`);
console.log('── a sorte e a força bruta ──');
{
  const C = S.custo;
  const p = nP / tot;
  ok(p <= 1 / 1000, `uma arrumação ao acaso abre 1 vez em ${Math.round(1 / p).toLocaleString('pt-BR')}`);
  const forca = (tot / (nP + 1)) * (C.troca * 1 + C.corte + C.tentar + C.recomeca) / 3600;
  ok(forca * 3600 >= 5 * C.pensar, `à força (uma troca e uma argola por prova): ~${Math.round(forca).toLocaleString('pt-BR')} h, contra ~${C.pensar / 60} min de pensar (tempos estimados)`);
  // meia ideia: já sabe da soma, da luz do fundo e dos dois cortes, e põe as palavras ao acaso
  let m = 0; for (const f of todas()) if (f.length === 2 && est.fogo.f && !est.fogo.e) m++;
  ok(m / nP >= 1000, `quem já sabe que a luz é a do fundo e que são dois cortes, e arruma ao acaso: 1 em ${Math.round(m / nP).toLocaleString('pt-BR')}`);
  // outra: já fez o lado da entrada
  console.log(`  o lado da entrada certo: ${so.e} maneiras; o do fundo: ${so.f}; os dois: ${nP}`);
  ok(so.e / nP >= 8 && so.f / nP >= 8, 'acertar um lado não dá o outro');
}
console.log('── o corpo dentro de uma folha ── (dois riscos, e quem está dentro de uma terceira, que por isso não volta)');
{
  let sem = 0, com = 0, porta = 0;
  const vai = (k) => {
    if (k < POR.length) return POR[k].p.forEach((p) => { POR[k].g.forEach((q, n) => (est.folhas[q.i][q.l] = p[n])); vai(k + 1); });
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) for (let c = 0; c < N; c++) {
      if (c === i || c === j) continue;
      for (const z of LUZ) {
        est.fogo = z;
        for (let q = 0; q < N; q++) est.fora[q] = q === i || q === j || q === c;
        est.espera.fill(false);
        if (igual(est, soma)) sem++;
        est.espera[c] = true;
        if (igual(est, soma)) com++;
        if (abre(S, est, soma)) porta++;
      }
    }
  };
  vai(0);
  est.espera.fill(false);
  ok(sem > 0, `se a folha à espera contasse como riscada, o nicho abria de ${sem} maneiras (CINCO CINCO)`);
  ok(com === 0 && porta === 0, 'com uma folha à espera a Casa não julga: nem o nicho nem a porta abrem');
}
console.log('── o segredo ──');
ok(nG > 0 && nG / tot <= 1 / 300, `${nG} de ${tot}: 1 em ${Math.round(tot / nG)}; dizem ${[...segredos.keys()].join(' / ')}`);
ok(!abre(S, comeco(S), soma) && !igual(comeco(S), soma), 'no começo, nem porta nem segredo');
console.log('── a sala ──');
{
  const FI = S.fila;
  const xs = S.folhas.map((q) => q.x);
  ok(xs.every((x, i) => !i || xs[i - 1] - x >= FI.larg + 0.3), 'as folhas não se tocam, e vão da esquerda para a direita de quem entra');
  const oeste = Math.min(...xs) - FI.larg / 2 - S.caixa.X0;
  ok(S.viga.x0 - S.caixa.X0 >= 1.5 && S.caixa.X1 - S.viga.x1 >= 1.2, `dá-se a volta à fila pelos dois lados, sem riscar nada (${oeste.toFixed(1)} m a oeste)`);
  for (const [l, [x, z]] of Object.entries(S.braseiros)) ok((l === 'e' ? z < FI.z : z > FI.z) && Math.abs(z - FI.z) < 4 && xs.every((q) => Math.abs(q - x) > FI.larg / 2), `o fogo do lado ${l === 'e' ? 'da entrada' : 'do fundo'}: atrás da fila, no vão entre duas folhas`);
  ok(FI.larg >= 1.4 && FI.alto >= 2, 'o alvo é a face quase inteira de cada folha (1,4 × 1,8 m)');
  const M = S.mundo.saida; ok(M.z > S.caixa.Z0 && M.z < S.caixa.Z1 && S.viga.x0 - S.caixa.X0 >= 3, 'à argola chega-se dos dois lados da fila: ninguém fica preso');
}
console.log(fail ? `\n${fail} FALHA(S)\nFALHOU` : '\nOK');
process.exit(fail ? 1 : 0);
