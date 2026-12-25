// o melhor começo sem CHÃO: { sala, mesa, livro, dado, pedra } nos lugares 1e 1f 2f 4e 4f
import { readFileSync } from 'node:fs';
import { fazSoma } from '../../src/scene/sedaRegra.js';
const so = fazSoma(JSON.parse(readFileSync('src/story/lexicon.json')));
const perms = (a) => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
const dist = (a, B) => { const T = new Set(B.map((x) => x.join())); let f = new Set([a.join()]), v = new Set(f), d = 0; for (;;) { for (const x of f) if (T.has(x)) return d; const g = new Set(); for (const x of f) { const q = x.split(','); for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) { const r = [...q]; [r[i], r[j]] = [r[j], r[i]]; const k = r.join(); if (!v.has(k)) { v.add(k); g.add(k); } } } f = g; d++; } };
const C = perms(['sala', 'mesa', 'livro', 'dado', 'pedra']);
const Cf = [['sala', 'mesa', 'pedra', 'livro', 'dado']];
const Cg = C.filter((c) => { const a = so(c[3], c[4]); return a && a === so(c[4], c[3]); });
console.log('gema: meio', [...new Set(Cg.map((c) => c[3] + '|' + c[4] + '=' + so(c[3], c[4])))].join(' '));
for (const c of C) { const d = dist(c, Cf), g = dist(c, Cg); if (d >= 3 && g >= 1) console.log(d, g, c.join(' '), ' f:', so(c[1], c[0]), so(c[4], c[3]), c[0] === 'sala' || c[3] === 'livro' ? '(já no lugar)' : ''); }
