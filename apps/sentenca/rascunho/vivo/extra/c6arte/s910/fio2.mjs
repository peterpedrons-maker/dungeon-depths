import { readFileSync } from 'node:fs';
const R='/home/user/dungeon-depths/apps/sentenca/src/'; const { claro, tapa } = await import(R+'scene/sombraRegra.js');
const S=JSON.parse(readFileSync(R+'scene/rooms/c6vistacansada.ts','utf8').match(/const SALA = (\{[\s\S]*?\n\}); \/\/ fim/)[1]);
const C={pat:S.patamar.rect,b1:S.biombos[0].paradas[2],b2:S.biombos[1].paradas[0],b3:S.biombos[2].paradas[0],v2:[-3.57,-8,-3.43,-4]};
for (const f of S.fogos) { if (f.id==='f1') continue; for (const z of [-10.75,-10.7,-10.65,-10.6,-10.55]) console.log(f.id,z,Object.entries(C).filter(([,r])=>tapa(r,f.p[0],f.p[1],-8,z)).map(([k])=>k).join()||'CLARO'); }
