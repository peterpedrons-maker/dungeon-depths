import { readFileSync } from 'node:fs';
const L = JSON.parse(readFileSync('src/story/lexicon.json','utf8')); const w = Array.isArray(L)?L:L.words;
for (const l of [['voce','acender','casa','boato'],['pena','igual','crime','boato'],['voce','acender','denovo','boato'],['trocar','alguem','voce','boato'],['sentenca','seguir','fogo','boato'],['voce','atravessar','dizer','atravessar','boato'],['voce','condenado']]) console.log(l.join(' '), l.map(i=>{const q=w.find(z=>z.id===i); return q? (Array.isArray(q.g)?q.g.length:1)+(q.parts?'p'+q.parts.length:''):'?'}).join(','));
