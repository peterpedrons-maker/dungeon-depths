import { claro } from '/home/user/dungeon-depths/apps/sentenca/src/scene/sombraRegra.js';
import { readFileSync } from 'node:fs';
const S = JSON.parse(readFileSync('/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c6vistacansada.ts','utf8').match(/const SALA = (\{[\s\S]*?\n\}); \/\/ fim da SALA/)[1]);
const f = (id) => S.fogos.find((q) => q.id === id).p;
const dp = (3.4 + 0.6) / 9;
const fix = [[-3.4,-18,-0.6,-16],[-0.6,-18,-0.6+dp,-16],[-0.6+dp,-18,-0.6+2*dp,-16]];
const lam = S.laminas.map((l) => [l.c-0.07,l.de,l.c+0.07,l.ate]);
for (const id of ['f1','f3']) { const L = { fogos: [f(id)], caixas: [...fix, ...[2,1,0].map((k,i)=>S.biombos[i].paradas[k]), ...lam], corpo: null };
  let s=''; let a=null; for (let z=-14.5; z<-8; z+=0.005) { const c=claro(L,7.93,z); if (c&&a===null) a=z; if(!c&&a!==null){s+=`[${a.toFixed(2)}..${z.toFixed(2)}] `;a=null;} } if(a!==null) s+=`[${a.toFixed(2)}..`; console.log(id,'ilumina',s||'nada'); }
console.log(JSON.stringify(S.c12.grupos)); 
