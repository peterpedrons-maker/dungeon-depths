import * as m from '/home/user/dungeon-depths/apps/sentenca/src/scene/parapeitoRegra.js'; import {writeFileSync,readFileSync} from 'node:fs';
import * as c from '/home/user/dungeon-depths/apps/sentenca/src/scene/casacheiaRegra.js';
const R=['acima','abaixo','acima','acima','abaixo','acima','abaixo','abaixo','acima','abaixo','acima']; const S=R.slice(); S[7]='acima';
const am=(w)=>{const tr=m.trilha(m.ABISMO,w); const p=m.descida(tr); const o=[]; for(let t=0;t<=21.5;t+=.03)o.push([+t.toFixed(2),...m.onde(p,t)]); return {partida:tr.partida,ev:p.filter(q=>q[2]).map(q=>[q[0],q[2],q[1],m.ABISMO.calhas.filter(k=>k[0]===q[2]).length>1]),fim:p[p.length-1][0],o}};
const N=m.NOS_ENSAIO, tr=m.trilha(m.ENSAIO,['acima','abaixo']); let t=0; const pe=tr.via.map((id,i)=>{if(i)t+=Math.hypot(...N[id].map((v,k)=>v-N[tr.via[i-1]][k]))/1.7; return [t,id,N[id]]});
writeFileSync('desc.json',JSON.stringify({certa:am(R),pe}));
// a gente andando na volta certa da s11 (com as horas da ficha: o 1 parte aos 0,8; a luz ao 2 aos 11,2, ao 5 aos 16)
const s=readFileSync('/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5quemvemla.ts','utf8'); const Q=JSON.parse(s.slice(s.indexOf('\nconst SALA = {')+14,s.indexOf('\n}; // fim da SALA')+2)); const L=Object.fromEntries(Object.entries(Q.lugares).map(([k,v])=>[k,v.p]));
const d=(a,b)=>Math.hypot(L[a][0]-L[b][0],L[a][1]-L[b][1])/1.25; const V=[]; const t4=.8,t2=11.2,t5=16;
V.push([t4,0,'1','4']); V.push([t2,0,'4','2'],[t2,3,'4','2']); V.push([t5,4,'5','3']); const c3=t5+d('5','3'); V.push([c3,4,'3','0'],[c3,2,'3','0']); const c0=c3+d('3','0'); V.push([c0,0,'2','0'],[c0,1,'2','0'],[c0,3,'2','0']); const fim=c0+d('2','0');
writeFileSync('gente.json',JSON.stringify({V:V.map(([t,q,a,b])=>[t,q,L[a],L[b],d(a,b)]),le:[[t4,'4'],[t2,'2'],[t5,'5'],[c3,'3'],[c0,'0']].map(([t,l])=>[t,Q.lugares[l].pedra]),fim})); console.log('fim gente',fim.toFixed(1),'c3',c3.toFixed(1),'c0',c0.toFixed(1),'pe',JSON.stringify(pe));
