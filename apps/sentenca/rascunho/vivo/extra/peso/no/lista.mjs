// as poses da prova de imagem: por sala, as 2 de mais desenhos (sem corte), a de mais triângulos, a que o corte mais aliviou, e as dos erros do pintor
import { readFileSync, writeFileSync } from 'node:fs';
const D = JSON.parse(readFileSync(process.argv[2])), so = process.argv[4] ? new RegExp(process.argv[4]) : /./, L = [], v = new Set();
const nome = (s) => s.split('· ')[1].split('|')[0];
for (const ch in D) { if (!so.test(ch) || !ch.endsWith('aberta')) continue; const { o, i } = D[ch]; const n = nome(ch); const pick = [];
  const t = (f, k) => pick.push(...[...o].sort((a, b) => f(b) - f(a)).slice(0, k)); t((q) => q[5], 1); t((q) => q[6], 1); t((q) => q[5] - q[7], 2); t((q) => q[9], 3); pick.push(o[(o.length * 0.37) | 0]);
  for (const q of pick) { if (q === pick.find((w) => w === q) && !v.has(n + q.slice(0, 4))) { v.add(n + q.slice(0, 4)); const mundo = Math.abs(q[0]) > 30 || Math.abs(q[1]) > 30 || q[2] < -30 ? 1 : 0; L.push([n, q[0], q[1], q[2], q[3], -0.02, 1, mundo]); } } }
writeFileSync(process.argv[3], JSON.stringify(L)); console.log(L.length, L.filter((l) => l[7]).length); console.log(L.slice(0, 9).map(String).join('\n'));
