import { vira } from '/home/user/dungeon-depths/apps/sentenca/src/scene/relogioRegra.js';
import fs from 'node:fs';
// procura do segredo: N ligado a cada peça; em cada chegada a N, os quatro iguais? qualquer algarismo; até T 90
let src = fs.readFileSync('an.mjs', 'utf8').split('if (process.argv[2])')[0];
src = src.replace("if (N && s.zero === undefined && tb.every((i) => s.d[i] === 0)) s.zero = t;", "if (N && tb.every((i) => s.d[i] === s.d[tb[0]])) { const q = s.d[tb[0]]; if (!s.zero?.[q]) s.zero = { ...s.zero, [q]: t }; }").replace("if (S) return fim('fecho');", "if (S || t > 90) return fim('fecho');");
fs.writeFileSync('an2.mjs', src);
const { enumera } = await import('./an2.mjs');
const nos = { L: { t: 'L' }, S: { t: 'S' }, A: { t: 'R', n0: 5 }, B: { t: 'R', n0: 3 }, C: { t: 'R', n0: 4 }, D: { t: 'R', n0: 3 }, a: { t: 'm' }, b: { t: 'm' }, N: { t: 'N' } };
const lanes = [['L', 'a', 1], ['a', 'A', 1], ['a', 'b', 2], ['A', 'B', 2], ['B', 'b', 1], ['B', 'C', 1], ['b', 'D', 1], ['D', 'C', 1], ['C', 'S', 2]];
for (const [x, l] of [['A', 2], ['A', 1], ['A', 3], ['B', 1], ['B', 2], ['B', 3], ['a', 1], ['D', 1]]) {
  const c = {};
  const nb = enumera({ nos, lanes: [...lanes, [x, 'N', l]] }, (r) => { for (const q in r.n ?? {}) { (c[q] ??= []).push([r.n[q], Object.entries(r.out).map(([k, v]) => k + '>' + v.map((x) => x[0]).join('')).join(' ')]); } });
  console.log(x, l, nb, Object.entries(c).map(([q, v]) => q + ':' + v.length + ' minT ' + v.sort((a, b) => a[0] - b[0])[0].join(' ')).join(' | '));
}
