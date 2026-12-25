import { readFileSync } from 'node:fs';
import { fazSoma } from '../../src/scene/sedaRegra.js';
import { confere } from '../../tools/c6_lingua.mjs';
const LEX = JSON.parse(readFileSync('src/story/lexicon.json'));
let t = readFileSync('tools/c6_lingua.mjs', 'utf8').replace('return CAP6.map', 'globalThis.SABE = sabe; return CAP6.map').replaceAll("'../src", "'../../src").replaceAll("'./", "'../../tools/");
import { writeFileSync } from 'node:fs'; writeFileSync('tools/_l.mjs', t.replaceAll('../../tools/','./').replaceAll('../../src','../src')); (await import('../../tools/_l.mjs')).confere();
const K = globalThis.SABE; console.log([...K].join(' '));
const so = fazSoma(LEX); const g = LEX.filter((w) => w.g && !w.c);
for (const a of g) for (const b of g) { const r = so(a.id, b.id); if (!r || r === b.id && r === a.id) continue; if (K.has(r) && K.has(b.id) && r !== b.id) console.log(`${r} = ${a.id}${K.has(a.id) ? '' : '(?)'} + atrás ${b.id}  [${LEX.find((w) => w.id === r).fam}]  ao contrário: ${so(b.id, a.id)}`); }
