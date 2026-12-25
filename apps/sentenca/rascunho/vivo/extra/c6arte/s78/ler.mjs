import { lerPontos, desenhar } from '/home/user/dungeon-depths/apps/sentenca/src/scene/gizPontos.js';
import { readFileSync } from 'node:fs';
const raw=JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/story/lexicon.json','utf8'));const L=raw.words??raw;
for (const w of ['igual','voce','vida']) for (const tr of [0,.004,.009,.012]) { let ok=0; for(let k=0;k<200;k++) ok+= lerPontos(desenhar(L.find(q=>q.id===w).g,.13,.22,tr),.13,.22,L,true).id===w; console.log(w,tr,ok/2+'%'); }
