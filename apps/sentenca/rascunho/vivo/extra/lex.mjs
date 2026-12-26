import { readFileSync } from 'node:fs';
import { assinatura } from '/home/user/dungeon-depths/apps/sentenca/src/scene/gizPontos.js';
const raw = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/story/lexicon.json','utf8')); const L = Array.isArray(raw)?raw:raw.words;
const sig = new Map(); for (const w of L) if (w.g) { const s = assinatura(w.g, true); sig.set(s, [...(sig.get(s)??[]), w.id]); }
console.log('mesma forma', [...sig].filter(([,v])=>v.length>1));
for (const s of ['|0,3,5|3,5','|2,3,5|3,5','|3,5|3,5','|0,2,3,5|3,5','|3,4,5|3,5']) console.log(s, sig.get(s));
console.log('contêm a forma da pergunta (0 e 2 soltos, linha 3-5):', L.filter(w=>w.g&&assinatura(w.g,true).split('|')[2].split(' ').includes('3,5')&&w.g.p.includes(0)&&w.g.p.includes(2)&&!(w.g.l||[]).flat().some(x=>x===0||x===2)).map(w=>[w.id,assinatura(w.g,true)]));
console.log('com anel/pequenas', L.filter(w=>w.g&&(w.g.ring?.length||w.g.s)).map(w=>w.id).join(' '));
console.log('compostas com perg', L.filter(w=>w.c?.includes('perg')).map(w=>w.id+':'+w.c));
console.log('compostas com ir|dado|sala|muitos', L.filter(w=>w.c?.some(x=>['ir','dado','sala','muitos'].includes(x))).map(w=>w.id+':'+w.c));
for (const i of ['sala','muitos','condenar','resultado','lugar']) console.log(JSON.stringify(L.find(w=>w.id===i)));
