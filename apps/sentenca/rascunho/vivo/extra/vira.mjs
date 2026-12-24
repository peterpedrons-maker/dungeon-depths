import { readFileSync } from 'node:fs';
const L=JSON.parse(readFileSync('src/story/lexicon.json'));const W=Array.isArray(L)?L:Object.values(L);
const by=new Map(W.map(w=>[w.id,w]));
const flat=w=>w.c?w.c.flatMap(x=>flat(by.get(x))):[w];
const f=i=>i<3?i+6:i>5?i-6:i;
const FR={L:'?'};
const n=(g,v)=>JSON.stringify({F:g.F??null,s:g.s??null,p:(g.p??[]).map(v).sort(),big:(g.big??[]).map(v).sort(),ring:(g.ring??[]).map(v).sort(),l:(g.l??[]).map(([a,b])=>[v(a),v(b)].sort().join('-')).sort()});
const id=x=>x;const k=(w,v)=>flat(w).map(x=>n(x.g,v)).join('|');
const M=new Map(W.map(w=>[k(w,id),w.id]));
const same=[],pair=[];
for(const w of W){const o=M.get(k(w,f));if(o===w.id)same.push(w.id);else if(o)pair.push(w.id+'->'+o)}
console.log('iguais',same.join(' '));console.log('pares',pair.join(' '));
for(const q of ['espelho','perg','voce','condenado','boato','mem','ver','acima','dizer','verdade','abrir','seguir'])console.log(q,by.get(q).cap,JSON.stringify(by.get(q).g??by.get(q).c),'->',M.get(k(by.get(q),f))??'nada');
const autos=readFileSync('src/story/autos.ts','utf8');const us=new Set([...autos.matchAll(/^\s+(?:'[^']+'|\S+): '(\w+)',/gm)].map(m=>m[1]));
console.log('livres',W.filter(w=>!us.has(w.id)).map(w=>w.id+w.cap).join(' '));
