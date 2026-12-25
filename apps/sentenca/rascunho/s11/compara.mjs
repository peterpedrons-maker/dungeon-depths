import { abre, vivos, ordens, trepa, GEO } from '../../tools/cartas_modelo.mjs';
import { andarilho } from '../../tools/nao_modelo.mjs';
import { readFileSync } from 'node:fs';
let sd = 7; const rnd = () => ((sd = (sd * 1664525 + 1013904223) >>> 0) / 4294967296);
for (const a of process.argv.slice(2)) {
  const J = JSON.parse(readFileSync(a, 'utf8').split('\n').find((x) => x.startsWith('{')));
  const meta = (s) => s.startsWith(`f${J.K},`);
  for (const [nome, o] of [['normal', {}], ['fino', { G: { ...GEO, fino: true } }], ['andar', { G: { ...GEO, sempre: 'andar' } }], ['semEco', { semEco: true }], ['fino semEco', { semEco: true, G: { ...GEO, fino: true } }]]) {
    const r = abre(J, `f0,${J.de}`, meta, { max: 200000, ...o });
    const v = vivos(r); const fins = new Set(r.fins.map((n) => r.N[n].o.L.join('')));
    let t = '';
    if (nome === 'fino' && r.fins.length) {
      const A = r.N.map(() => []); r.N.forEach((x, n) => { for (const [p, q] of x.de) A[p].push([q, q.startsWith('risca') ? 10 : 5, n]); });
      const F = new Set(r.fins);
      const N = r.N.map((x, n) => ({ o: x.o, A: F.has(n) ? [['chega', 1, -1]] : [...A[n].map(([a, c, q]) => [a, c, F.has(q) ? -1 : q]), ['tentar', 60, 0]] }));
      t = `acaso ${(andarilho(N) / 3600).toFixed(1)}h trepa ${trepa(r, J, rnd, 300)}`;
    }
    console.log(a.slice(-7, -4), nome.padEnd(12), r.fins.length ? `${Math.min(...r.fins.map((n) => r.N[n].d))} passos, ordens ${ordens(r, v)}, finais ${[...fins]}` : 'NAO DA', `est ${r.N.length} viv ${v.size}`, t);
  }
}
