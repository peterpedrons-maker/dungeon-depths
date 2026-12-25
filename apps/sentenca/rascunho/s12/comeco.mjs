import { readFileSync } from 'node:fs';
import { fazSoma } from '../../src/scene/sedaRegra.js';
import { perms } from './conta.mjs';
const so = fazSoma(JSON.parse(readFileSync('src/story/lexicon.json')));
// lugares c: 1e 1f 2f 4e 4f ; n: 2e 3e 3f 5e 5f
const C = perms(['chao', 'chao', 'mesa', 'caminho', 'coisa']), N = perms(['n1', 'n1', 'n2', 'n3', 'n4']);
const dist = (a, b) => { // menor número de trocas (com iguais): força bruta em largura
  let f = new Set([a.join()]), v = new Set(f), d = 0; const B = b.map((x) => x.join()); while (true) { for (const x of f) if (B.includes(x)) return d; const g = new Set(); for (const x of f) { const q = x.split(','); for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) { const r = [...q]; [r[i], r[j]] = [r[j], r[i]]; const k = r.join(); if (!v.has(k)) { v.add(k); g.add(k); } } } f = g; d++; } };
const Cf = C.filter((c) => c[0] === 'chao' && c[1] === 'caminho' && c[2] === 'coisa' && c[3] === 'chao' && c[4] === 'mesa'), Nf = N.filter((n) => n[1] === 'n3' && n[2] === 'n2');
const Cg = C.filter((c) => { const a = so(c[3], c[4]); return a && a === so(c[4], c[3]); }), Ng = N.filter((n) => so(n[1], n[2]) === 'n5' && so(n[2], n[1]) === 'n5' && so(n[3], n[4]) === 'n5' && so(n[4], n[3]) === 'n5');
console.log(Cf.length, Nf.length, Cg.length, Ng.length);
const rc = C.map((c) => ({ c, d: dist(c, Cf), g: dist(c, Cg), e: [so(c[0], c[1]), so(c[3], c[4])], f: [so(c[1], c[0]), so(c[4], c[3])] })).filter((q) => q.d >= 3 && q.g >= 1);
const rn = N.map((n) => ({ n, d: dist(n, Nf), g: dist(n, Ng), f: [so(n[2], n[1]), so(n[4], n[3])] })).filter((q) => q.d >= 2 && q.g >= 2);
for (const q of rc) console.log('c', q.c.join(' '), q.d, q.g, 'f:', q.f.join());
for (const q of rn) console.log('n', q.n.join(' '), q.d, q.g, 'f:', q.f.join());
