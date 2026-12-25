import { readFileSync } from 'node:fs';
const R='/home/user/dungeon-depths/apps/sentenca/src/'; const { claro, dita } = await import(R+'scene/sombraRegra.js');
const S=JSON.parse(readFileSync(R+'scene/rooms/c6vistacansada.ts','utf8').match(/const SALA = (\{[\s\S]*?\n\}); \/\/ fim/)[1]);
const P=S.patamar, r=P.rect, D=P.degraus; console.log(JSON.stringify(P));
const caixas=(b,ris)=>[[r[0],r[1],9.9,9.9]].slice(1).concat([[r[0],r[1],r[2],r[3]]],[...S.biombos.map((q,i)=>q.paradas[b[i]])],S.laminas.filter(l=>!ris.includes(l.id)).map(l=>[l.c-.07,l.de,l.c+.07,l.ate]));
for (const [nome,b,ris,frio] of [['resposta, sem abrir',[2,0,0],['v1','f1'],true],['aberta, frio apagado',[2,0,0],['v1','f1'],false],['aberta, tudo de volta ao lugar',S.biombos.map(q=>q.comeca),[],false]]) {
  const fogos=S.fogos.filter(f=>!ris.includes(f.id)&&(f.aceso||(frio))).map(f=>f.p); const L={fogos,caixas:caixas(b,ris),corpo:null};
  console.log('\n'+nome);
  for (const x of [-7.95,-8.0,-8.2,-8.45]) { const o=[]; let ini=null; for (let z=-17.9;z<=-0.1;z+=.005){ const c=claro(L,x,z); if(c&&ini===null) ini=z; if(!c&&ini!==null){o.push([ini,z]);ini=null;} } if(ini!==null)o.push([ini,-.1]); console.log(x, o.map(([a,b])=>`${a.toFixed(2)}..${b.toFixed(2)}(${((b-a)*100).toFixed(0)}cm)`).join('  ')); }
}
