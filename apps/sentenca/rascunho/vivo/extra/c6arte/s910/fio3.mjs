import { readFileSync } from 'node:fs';
const R='/home/user/dungeon-depths/apps/sentenca/src/'; const { claro } = await import(R+'scene/sombraRegra.js');
const S=JSON.parse(readFileSync(R+'scene/rooms/c6vistacansada.ts','utf8').match(/const SALA = (\{[\s\S]*?\n\}); \/\/ fim/)[1]);
const C=[S.patamar.rect,S.biombos[0].paradas[2],S.biombos[1].paradas[0],S.biombos[2].paradas[0],[-3.57,-8,-3.43,-4]];
for (const e of [0,.005,.008,.01,.012,.015]) { const L={fogos:S.fogos.filter(f=>f.id!=='f1').map(f=>f.p),caixas:C.map(r=>[r[0]-e,r[1]-e,r[2]+e,r[3]+e]),corpo:null};
  const o=[];for(const x of [-7.95,-8.45,-6,-4.5]){let n=0;for(let z=-11.5;z<=-9;z+=.001) n+=claro(L,x,z)?1:0;o.push(x+': '+(n/10).toFixed(1)+'cm');}
  let a=-16;while(!claro(L,-7.95,a))a+=.001; console.log(e,o.join('  '),' começo da luz do sul',a.toFixed(3)); }
