import { abre, desenha, vivos } from '../../tools/cartas_modelo.mjs';
import { passagens, regiao } from '../../src/scene/cartasRegra.js';
import { readFileSync } from 'node:fs';
const J = JSON.parse(readFileSync(process.argv[2], 'utf8').split('\n').find((x) => x.startsWith('{')));
const r = abre(J, `f0,${J.de}`, (s) => s.startsWith(`f${J.K},`)); const f = (o) => [o.D, o.E, o.W].filter(Boolean);
const casa = new Set(); r.N.forEach((x, n) => { const R = regiao(passagens(J, x.o.L, f(x.o)), x.o.s); if (R.has('f0,' + J.de) || R.has('f1,3') || R.has('f0,3')) casa.add(n); });
const q = [...casa]; while (q.length) for (const [p] of r.N[q.pop()].de) if (!casa.has(p)) (casa.add(p), q.push(p));
const F = new Set(r.fins); const pres = r.N.map((_, n) => n).filter((n) => !casa.has(n) && !F.has(n));
console.log('situações sem volta ao vão da entrada:', pres.length, 'de', r.N.length);
const v = vivos(r); const prim = new Map(); r.N.forEach((x, n) => { for (const [p, a] of x.de) if (p === 0) prim.set(a, v.has(n)); }); console.log('1º gesto', [...prim]);
for (const n of pres.slice(0, 2)) { const { o } = r.N[n]; console.log(f(o), o.s, [...regiao(passagens(J, o.L, f(o)), o.s)].join(' ')); console.log(desenha(J, o.L)); }
