// Verifica A GEMA 4 DO CAPÍTULO 5, a volta a «O Fogo que Corre» (cap. 1, s20) com o Deslizar (docs/cap5/puzzles.md §17). Usa a MESMA regra da sala
// (src/scene/calhasRegra.js). Prova:
//   1. as medidas são as da sala do capítulo 1, que não mudou; 2. sem a face 5 é impossível; 3. uma ideia só: fogo no 7, e três subidas; 4. cada subida é
//   necessária e as leituras erradas não abrem; 5. o tempo é da sala, não da mão; 6. a sorte e a força bruta; 7. quem não tem a face não vê nada.
// Uso: node tools/verify_c5_gema4.mjs
import { ALTURA, CANALETAS, calha, centro, DZ, fogo, folga, MEIA, parada, QUEIMA, todos, X } from '../src/scene/calhasRegra.js';
import { dados, vocabulario } from './entao_modelo.mjs';
import { readFileSync } from 'node:fs';
let fail = false;
const check = (c, m) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) fail = true; };
const note = (m) => console.log(`  ${m}`);
const src = readFileSync(new URL('../src/scene/rooms/chapter1b.ts', import.meta.url), 'utf8');
const h = (s) => (s < 5400 ? `${Math.round(s / 60)} min` : s < 2 * 86400 ? `${(s / 3600).toFixed(1)} h` : `${Math.round(s / 86400)} dias`);
const NOVE = [...Array(9).keys()];

console.log('1. A sala é a do capítulo 1');
{
  const pega = (n) => { const m = src.match(new RegExp(`const ${n}[^=]*= (\\[.*\\]);`)); return m && JSON.stringify(JSON.parse(m[1])); };
  check(pega('FC_X') === JSON.stringify(X) && pega('FC_DZ') === JSON.stringify(DZ) && pega('FC_HY') === JSON.stringify(ALTURA) && pega('FC_BURN') === JSON.stringify(QUEIMA) && pega('FC_EDGES') === JSON.stringify(CANALETAS) && src.includes(`const FC_PH = ${MEIA};`), 'as nove plataformas, as alturas, as doze canaletas, os tempos e o quanto cada braseiro queima são os do arquivo da sala');
  check(CANALETAS.every(([a, b]) => ALTURA[a] > ALTURA[b]), 'o fogo só desce');
  check(NOVE.every((i) => { const p = parada(i); const c = centro(i); return Math.abs(p.z - c.z) + 0.22 < MEIA && Math.abs(p.z - c.z) - 0.22 > 0.5; }), 'cada parada cabe no tampo, diante do braseiro, sem tocar nele');
  check(CANALETAS.every(([a, b]) => Math.abs(calha(a, b).m - calha(b, a).m) < 1e-9), 'pela canaleta, o dado leva o mesmo tempo para baixo e para cima');
}
const viz = NOVE.map((i) => NOVE.filter((j) => calha(i, j)));
const altos = NOVE.filter((i) => !CANALETAS.some(([, b]) => b === i));

console.log('2. Sem a face 5');
check(altos.join() === '3,5,6', `nenhuma canaleta chega ao ${altos.join(', ao ')}: com um só da mão, o fogo sozinho nunca acende os nove`);
check(NOVE.every((x) => !todos(fogo([], x))), 'as nove ignições, sem rastro: nenhuma');

console.log('3. Uma ideia só');
const sobe = (p) => new Set(p.slice(1).flatMap((b, k) => (ALTURA[p[k]] < ALTURA[b] ? [`${p[k]}>${b}`] : [])));
const N = {};
const sol = [];
let quase = Infinity;
{
  const vai = (p, M) => {
    if (p.length >= 2)
      for (const x of NOVE) {
        const n = (N[p.length] ??= { n: 0, s: 0 });
        n.n++;
        const t = fogo(p, x);
        if (!t.every((q) => q < Infinity)) continue;
        const f = folga(t);
        if (f > 0) { n.s++; sol.push({ p, x, f }); } else quase = Math.min(quase, -f);
      }
    if (p.length < M) for (const b of viz[p.at(-1)]) vai([...p, b], M);
  };
  for (const i of NOVE) vai([i], 9);
  const min = Math.min(...sol.map((s) => s.p.length));
  const curtas = sol.filter((s) => s.p.length === min);
  check(sol.every((s) => s.x === 7), `de ${Object.values(N).reduce((a, b) => a + b.n, 0).toLocaleString('pt-BR')} tentativas (todo rastro de até 9 paradas × as nove ignições), as ${sol.length} que abrem acendem com a mão o MESMO braseiro: o do meio da frente (7)`);
  check(sol.every((s) => { const u = sobe(s.p); return u.has('7>3') && u.has('7>6') && u.has('8>5'); }), 'e em todas o dado subiu as mesmas três canaletas: 7→3, 7→6 e 8→5 (o resto do rastro é só como se ligam as três num traço)');
  check(curtas.length <= 6, `as mais curtas têm ${min} paradas e são ${curtas.length}: ${curtas.map((s) => s.p.join('→')).join(' | ')}`);
}

console.log('4. As leituras erradas');
{
  const nao = (p, x, m) => { const t = fogo(p, x); const f = t.every((q) => q < Infinity) ? `os nove pegam, mas o 1º apaga ${(-folga(t)).toFixed(2)} s antes de o último pegar` : `não pegam: ${NOVE.filter((i) => t[i] === Infinity).join(', ')}`; check(!todos(t), `${m}: não (${f})`); };
  const R = [7, 6, 7, 3, 7, 8, 5];
  for (const x of [4, 6, 3, 5, 8]) nao(R, x, `o rastro certo com o fogo no ${x}`);
  nao([5, 8, 7, 3, 7, 6], 7, 'o traço ao contrário (do 5 para o 8)');
  nao([7, 6, 7, 3], 7, 'sem subir ao 5');
  nao([4, 6, 7, 3, 7, 8, 5], 7, 'subir ao 6 pelo centro');
  nao([3, 7, 8, 5], 6, 'fogo no 6 e o rastro para os outros dois');
}

console.log('5. O tempo é da sala, não da mão');
{
  const f = Math.min(...sol.map((s) => s.f));
  check(f > 0.4, `em toda solução os nove ardem juntos por ${f.toFixed(2)} s`);
  check(quase > 0.1, `e quem chega mais perto sem acertar (até 9 paradas) perde por ${quase.toFixed(2)} s; um quadro lento só atrasa o último a pegar: não vira acerto`);
}

console.log('6. A sorte e a força bruta');
{
  const T = 20 * 60;
  const tenta = 65;
  const L = Object.entries(N);
  const pior = Math.min(...L.filter(([, v]) => v.s).map(([, v]) => v.n / v.s));
  check(pior >= 1000, `ao acaso, no tamanho de rastro mais feliz: 1 em ${Math.round(pior).toLocaleString('pt-BR')}`);
  const junto = (t) => Math.max(...t.filter((e) => e < Infinity).map((e) => t.filter((q, i) => q <= e + 1e-6 && e < q + QUEIMA[i]).length));
  const rnd = dados(2020);
  const um = (a) => a[(rnd() * a.length) | 0];
  const passeia = (p, n) => { while (p.length < n) p.push(um(viz[p.at(-1)])); return p; };
  const muda = ([p, x]) => { if (rnd() < 0.35) return [p, (rnd() * 9) | 0]; const q = rnd() < 0.5 ? [...p].reverse() : [...p]; return [passeia(q.slice(0, 1 + ((rnd() * (q.length - 1)) | 0)), 3 + ((rnd() * 6) | 0)), x]; };
  let melhor = null;
  for (const pac of [15, 40, 120, 300]) {
    const r = Array.from({ length: 300 }, () => {
      for (let n = 0; ; ) {
        let s = [passeia([(rnd() * 9) | 0], 3 + ((rnd() * 6) | 0)), (rnd() * 9) | 0];
        let t = fogo(...s);
        n++;
        if (todos(t)) return n;
        let v = junto(t);
        for (let mal = 0; mal < pac; mal++) {
          const u = muda(s);
          t = fogo(...u);
          n++;
          if (todos(t)) return n;
          const w = junto(t);
          if (w >= v) { if (w > v) mal = 0; s = u; v = w; }
        }
      }
    }).sort((a, b) => a - b);
    const med = r.reduce((a, b) => a + b, 0) / r.length;
    if (!melhor || med < melhor.med) melhor = { med, p5: r[15], pac };
  }
  check(melhor.med * tenta >= 5 * T, `quem compara (muda o rastro ou o braseiro e fica com o que mais acende junto): ${Math.round(melhor.med)} tentativas de ${tenta} s, ${h(melhor.med * tenta)} em média, ${((melhor.med * tenta) / T).toFixed(0)} vezes o tempo de pensar (${h(T)}); os 5% com mais sorte, ${h(melhor.p5 * tenta)}`);
  note('(ponto fraco, dito como é: quem já desenhou o rastro das três subidas e só não sabe onde acender tem nove braseiros a testar, uns 10 min)');
}

console.log('7. Quem não tem a face não vê diferença, e as palavras');
{
  const Voc = vocabulario();
  check(['acender', 'n1', 'todos', 'tempo', 'conf'].every((w) => Voc.get(w)?.fortes), 'ACENDER UM [ENTÃO] ACENDER TODOS TEMPO CONFIRMADO: tudo ensinado (o ENTÃO é o título a giz que já estava lá)');
  check(/const SEG = CAP5 && \(ctx\.flag\('deslizar'\) \|\| IR === 'seguir'\);/.test(src) && /const nicho = SEG \?/.test(src) && /if \(SEG\) \{[\s\S]{0,300}kit\.inscribe/.test(src) && /volta: SEG \?/.test(src), 'a frase, o nicho, as paradas e as calhas só existem com ?cap5=1 e a face 5; e só com a sala já resolvida');
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
