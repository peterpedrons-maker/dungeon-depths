import fs from 'fs';
const src=fs.readFileSync('src/story/autos.ts','utf8');
const L=JSON.parse(fs.readFileSync('src/story/lexicon.json','utf8'));
const W=L.words||L.palavras||L;const arr=Array.isArray(W)?W:Object.values(W);
const used=new Set([...src.matchAll(/:\s*'([a-z0-9]+)'\s*,/g)].map(m=>m[1]));
for(const x of ['esperar','alguem','vir','pousar','pequeno','dentro'])used.add(x);
console.log(Object.keys(L), arr.length);
console.log('USADOS',[...used].join(' '));
console.log('LIVRES',arr.filter(w=>w.id&&!used.has(w.id)).map(w=>`${w.id}(${w.cap??w.ch??w.chapter}${w.parts||w.comp?'='+(w.parts||w.comp).join('+'):''})`).join(' '));
