import { readFileSync } from 'node:fs';
const R='/home/user/dungeon-depths/apps/sentenca/';const s=readFileSync(R+'docs/cap7/textos.md','utf8');
const L=new Map(JSON.parse(readFileSync(R+'src/story/lexicon.json','utf8')).map(e=>[e.id,e]));
const id=[...new Set([...s.matchAll(/`([a-z0-9]+(?: [a-z0-9]+)*)`/g)].map(m=>m[1]).flatMap(x=>x.split(' ')))];
console.log('fora do léxico:',id.filter(w=>!L.has(w)).join(' '));
const m=await import('/tmp/claude-0/s/744101831698/scratchpad/c6l6.mjs');const S=m.sabeAte('s15');
console.log('fora da lista de ensinadas:',id.filter(w=>L.has(w)&&!S.has(w)).join(' '));
const nomes=readFileSync(R+'src/story/roomnames.ts','utf8');for(const n of ['Sem Corrimão','No Handrail','Sin Pasamanos','Cadeira Cativa','Best Seat','Asiento Reservado','De Cara para a Parede','Facing the Wall','De Cara a la Pared'])if(nomes.includes(n))console.log('repetido',n);
for(const h of s.split(/\n### /).filter(x=>/^5\.[1-4]/.test(x))){let t=0;for(const l of h.split('\n')){const q=l.match(/^\| (\d+) \| (\d+) \|/);if(q)t+=+q[2]}console.log(h.slice(0,28),t+' s')}
