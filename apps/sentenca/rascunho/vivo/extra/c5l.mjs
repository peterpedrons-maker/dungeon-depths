import { readFileSync, readdirSync } from 'node:fs';
import { vocabulario } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const R='/home/user/dungeon-depths/apps/sentenca/src/';
const LEX=JSON.parse(readFileSync(R+'story/lexicon.json','utf8')); const ids=new Set(Object.values(LEX).map(q=>q.id));
const V=vocabulario(); const sabe=new Set([...V].filter(([,v])=>v.fortes).map(([w])=>w));
console.log('sabe',sabe.size, 'fracas', [...V].filter(([,v])=>!v.fortes).map(([w])=>w).join(' '));
for(const f of readdirSync(R+'scene/rooms').filter(f=>/^c5.*\.ts$/.test(f))){ const s=readFileSync(R+'scene/rooms/'+f,'utf8'); const m=s.match(/const SALA(?:: [^=]+)? = (\{[^]*?\}); \/\/ fim da SALA/); if(!m) continue;
 const w=new Set(); const go=(o)=>typeof o==='string'?ids.has(o)&&w.add(o):o&&typeof o==='object'&&Object.values(o).forEach(go); go(JSON.parse(m[1]));
 console.log(f, '| falta:', [...w].filter(x=>!sabe.has(x)).join(' '), '| tudo:', [...w].join(' ')); }
