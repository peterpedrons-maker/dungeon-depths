// Verifica «VERDE» (capítulo 4, s14; o respiro 3) e o SEGREDO dela, a constelação C10 (a gema 1): o céu embaixo, a que vaga escreve com o caminho
// dela (docs/cap4/puzzles.md §14; docs/cap4/planta.md §7 e §8). Lê o bloco SALA de src/scene/rooms/c4verde.ts e a regra de src/scene/ceuEmbaixo.js
// (a MESMA que a sala usa). Prova: 1. a planta e o FURO (o 5º da face 6), longe do puzzle; 2. a palavra única (a moldura e as quatro fixas); 3. o
// jogo (a que vaga passa de colar em colar): o caminho mais curto, ninguém preso; 4. as pistas necessárias e as armadilhas; 5. a sorte e o custo.
// Uso: node tools/verify_c4_verde.mjs
import { readFileSync } from 'node:fs';
import { lerSala, plantaSala, portaLocal } from './troca_modelo.mjs';
import { ceuEmbaixo } from '../src/scene/ceuEmbaixo.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const fmt = (n) => Math.round(n).toLocaleString('pt-BR');
const { SALA, fonte } = lerSala('c4verde', 'c4verde.ts');
console.log(`(o bloco SALA de ${fonte})`);
const LEX = Object.values(JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'))).filter((w) => w.id);
const R = ceuEmbaixo(SALA, { lex: LEX });
const C = SALA.ceu;
const { X0, X1, Z0, Z1 } = SALA.caixa;
const pos = (i) => [C.centro[0] + ((i % 3) - 1) * C.passo, C.centro[1] + (Math.floor(i / 3) - 1) * C.passo];

// ══ 1 ══
console.log('1. A planta e o furo');
{
  const P = plantaSala('14');
  const [ox, oy] = SALA.mundo.origem;
  const cx = [ox + X0, oy + Z0, ox + X1, oy + Z1];
  check(cx.every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, a caixa da planta (${P.rect.join(', ')})`);
  const ent = portaLocal(P.ent, SALA.mundo.origem);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  check(P.ent.lado === 'E' && Math.abs(ent.z - SALA.mundo.entrada.z) < 1e-6 && P.ext.lado === 'E' && Math.abs(sai.z - SALA.mundo.saida.z) < 1e-6, `entra-se pelo leste (z ${ent.z}) e sai-se pelo leste (z ${sai.z}), como na planta`);
  const src = readFileSync(new URL('./planta/planta_cap4.py', import.meta.url), 'utf8');
  const c6 = src.match(/^FACE6_C = \(([\d.-]+), ([\d.-]+)\)/m).slice(1).map(Number);
  const passo = Number(src.match(/^PASSO = ([\d.]+)/m)[1]);
  const HA = [c6[0] - passo, c6[1] - passo];
  const f = SALA.furo;
  check(Math.abs(ox + f.p[0] - HA[0]) < 0.005 && Math.abs(oy + f.p[1] - HA[1]) < 0.005, `o 5º furo (${f.letra}) em (${HA.join('; ')}) no mundo, (${f.p.join('; ')}) na sala: o ponto da face 6 da planta`);
  check(Math.min(f.p[0] - X0, X1 - f.p[0], f.p[1] - Z0, Z1 - f.p[1]) >= 1.5, 'a 1,5 m ou mais das paredes');
  const d = Math.min(...C.casas.map((_, i) => Math.hypot(pos(i)[0] - f.p[0], pos(i)[1] - f.p[1])), Math.hypot(C.fora.p[0] - f.p[0], C.fora.p[1] - f.p[1]));
  check(d - f.mancha / 2 > 1.5, `a mancha dele (${f.mancha} m) fica a ${(d - f.mancha / 2).toFixed(1)} m do colar mais perto: não ilumina o puzzle`);
  const dn = Math.hypot(SALA.nicho.p[0] - C.centro[0], SALA.nicho.p[2] - C.centro[1]);
  check(dn > 8, `o nicho da gema a ${dn.toFixed(0)} m do céu de cristal (a gema não se confunde com ele)`);
  check(C.casas.every((_, i) => pos(i)[0] - 0.45 > X0 && pos(i)[1] - 0.45 > Z0) && pos(2)[0] + 0.45 < SALA.patamar.rect[0], 'a grade cabe entre as paredes e o patamar');
}

// ══ 2 ══
console.log('\n2. A palavra: a moldura e as estrelas fixas');
const S = (l) => [...l].sort((a, b) => a - b).join(',');
const comG = LEX.filter((w) => w.g);
const pts = comG.filter((w) => S(w.g.p) === S(C.fixas) && !(w.g.ring ?? []).length && !(w.g.big ?? []).length);
const naMold = pts.filter((w) => w.g.F === C.moldura && (w.g.l ?? []).length);
check(naMold.length === 1 && naMold[0].id === C.palavra, `quatro fixas nos cantos: ${pts.map((w) => w.id).join(', ')}; na moldura dos conceitos, só ${naMold.map((w) => w.id).join(', ')}`);
// quais dessas a que vaga consegue escrever (um caminho só, sem riscar o que não é da palavra)
const grau = (id) => {
  const g = {};
  for (const [a, b] of LEX.find((w) => w.id === id).g.l ?? []) { g[a] = (g[a] ?? 0) + 1; g[b] = (g[b] ?? 0) + 1; }
  return Object.values(g).filter((n) => n % 2).length;
};
const conexa = (id) => {
  const l = LEX.find((w) => w.id === id).g.l ?? [];
  if (!l.length) return false;
  const v = new Set([l[0][0]]);
  let m = true;
  while (m) { m = false; for (const [a, b] of l) if (v.has(a) !== v.has(b)) { v.add(a); v.add(b); m = true; } }
  return l.every(([a]) => v.has(a));
};
const escreve = pts.filter((w) => conexa(w.id) && grau(w.id) <= 2).map((w) => w.id);
check(escreve.includes(C.palavra) && escreve.length > 1, `num caminho só ela escreveria ${escreve.join(', ')}: sem a moldura, ${escreve.length} palavras (a moldura é necessária)`);
check(grau(C.palavra) === 0, `${C.palavra.toUpperCase()} fecha o caminho: a que vaga volta aonde começou (pode começar em qualquer fixa, nos dois sentidos)`);

// ══ 3 ══
console.log('\n3. O jogo: a que vaga passa de colar em colar');
const LUG = [...C.casas, C.fora.id];
const start = { em: C.fora.id, r: [] };
const key = (s) => `${s.em}|${s.r.join(' ')}`;
const anda = (s, para) => {
  const p = R.passa(s.em, para);
  return { em: para, r: p === null ? [] : [...new Set([...s.r, ...p.map(([a, b]) => R.par(a, b))])].sort() };
};
{
  const D = new Map([[key(start), 0]]);
  const E = [start];
  const ways = new Map([[key(start), 1]]);
  let fim = null;
  let caminhos = 0;
  for (const s of E) {
    const d = D.get(key(s));
    if (fim !== null && d >= fim) break;
    for (const l of LUG) {
      if (l === s.em) continue;
      const n = anda(s, l);
      const k = key(n);
      const w = ways.get(key(s));
      if (!D.has(k)) { D.set(k, d + 1); ways.set(k, w); E.push(n); } else if (D.get(k) === d + 1) ways.set(k, ways.get(k) + w);
      if (R.aceita(n.r) && fim === null) fim = d + 1;
    }
  }
  for (const [k, d] of D) if (d === fim && R.aceita(k.split('|')[1].split(' '))) caminhos += ways.get(k);
  check(fim === 5, `o caminho mais curto: ${fim} trocas (${fim * 2} toques): entrar por uma fixa e passar pelas quatro até voltar a ela; ${caminhos} maneiras (4 começos, 2 sentidos)`);
  check(caminhos === 8, 'nenhuma outra maneira tão curta');
  let s = start;
  for (const l of ['E0', 'E2', 'E6', 'E8', 'E0']) s = anda(s, l);
  check(R.aceita(s.r), 'a solução do PUZZLES.md: fora → 0 → 2 → 6 → 8 → 0');
  check(anda(s, C.fora.id).r.length === 0, 'ninguém fica preso: com ela fora da moldura o céu se apaga, e se começa de novo');
}

// ══ 4 ══
console.log('\n4. As armadilhas');
{
  const seq = (...l) => l.reduce((s, x) => anda(s, x), start);
  check(!R.aceita(seq('E4').r) && !R.aceita(seq('E0').r), '«ela tem de ir para o lugar dela» (um colar certo para o cristal): nenhum colar sozinho diz nada');
  check(!R.aceita(seq('E0', 'E2', 'E8', 'E6', 'E0').r), 'a volta em roda pelas quatro (0, 2, 8, 6, 0) escreve o quadrado de SALA, e a moldura é outra');
  check(!R.aceita(seq('E0', 'E2', 'E6', 'E8').r), 'parar no último canto (0, 2, 6, 8) escreve o Z do DE NOVO: falta voltar');
  check(!R.aceita(seq('E0', 'E8', 'E2', 'E6').r), 'o ✕ da face (0, 8, 2, 6) traz uma linha a mais: ela não atravessa o céu sem riscar');
  check(!R.aceita(seq('E2', 'E0', 'E6', 'E8', 'E2').r) , 'TEMPO deitado (de lado) não vale: a moldura diz para que lado fica o alto');
}

// ══ 5 ══
console.log('\n5. A sorte e o custo');
{
  const c = SALA.custo;
  const passo = 2 * c.toque + c.andar;
  const custo = 5 * passo + c.tentar + c.recusa;
  const T = c.pensar * 60;
  // de olhos fechados: um caminho de 5 trocas ao acaso (a 1ª entra na grade), julgado no fim
  let ok = 0;
  let n = 0;
  const rec = (s, k) => {
    if (k === 0) { n++; if (R.aceita(s.r)) ok++; return; }
    for (const l of C.casas) if (l !== s.em) rec(anda(s, l), k - 1);
  };
  rec(start, 5);
  check(ok / n <= 1 / 1000, `p1 = ${ok} em ${fmt(n)} (1 em ${fmt(n / ok)}): caminhos de cinco trocas ao acaso`);
  check((n / ok) * custo >= 5 * T, `o testador: ~${fmt(((n / ok) * custo) / 3600)} h (${fmt(((n / ok) * custo) / T)} vezes o pensar, ~${c.pensar} min)`);
  // quem só anda entre as quatro fixas
  let ok4 = 0;
  let n4 = 0;
  const rec4 = (s, k) => {
    if (k === 0) { n4++; if (R.aceita(s.r)) ok4++; return; }
    for (const i of C.fixas) if (C.casas[i] !== s.em) rec4(anda(s, C.casas[i]), k - 1);
  };
  rec4(start, 5);
  note(`quem já entendeu que ela anda entre as quatro fixas e chuta o caminho: ${ok4} em ${n4} (1 em ${fmt(n4 / ok4)}), ~${fmt(((n4 / ok4) * custo) / 60)} min (${((n4 / ok4) * custo / T).toFixed(0)} vezes o pensar)`);
  note(`o elo mais fraco: quem entendeu tudo e não olhou a moldura: ${escreve.length} palavras, ~${fmt((escreve.length / 2 * custo) / 60)} min`);
  note(`Ficha: segredo de respiro (constelação; Troca + língua) · I 2 (cai «o cristal tem um lugar certo»: não é onde ela fica, é por onde ela passa) · O 2 · M 1 · Inf 1 · F 3 · nota 9 · T pensar ~${c.pensar} min`);
}
console.log(fail ? '\nFALHOU' : '\nOK: Verde: o furo no lugar da planta; a constelação C10 tem uma palavra só (a moldura e as quatro fixas), escrita pelo caminho da que vaga; ninguém fica preso.');
process.exit(fail ? 1 : 0);
