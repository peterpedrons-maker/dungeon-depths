import {S,cfgs,claros,nome,LAM,frio} from './an.mjs';
import { simbolos } from '/home/user/dungeon-depths/apps/sentenca/src/scene/sombraRegra.js';
const v=process.argv[2];
if(v==='lam') LAM[0][1]=-13.1; if(v==='fogo') S.fogos[0].p=[-2,-12.9];
if(v!=='antes') S.c12.grupos[1].z=-6.5; if(process.argv[3]) S.c12.grupos[0].z=+process.argv[3];
const ex=7.93,h=1.62*.45,ox=-7.93, NS=7;
console.log('==',v);
S.c12.grupos.forEach((g,i)=>{const A=g.z-h,B=g.z+h; const r={limpo:0,limpoFrio:0,fio:0}, ex1=new Map(), fios=new Map();
 for(const k of cfgs){const c=claros(k,ex,A,B); if(!c.length){r.limpo++; if(k.c)r.limpoFrio++; const w=claros(k,ex,-18,0); const a=Math.max(-18,...w.filter(q=>q[1]<=A).map(q=>q[1])),b=Math.min(0,...w.filter(q=>q[0]>=B).map(q=>q[0])); const s=`${a.toFixed(2)}..${b.toFixed(2)} folgas ${(A-a).toFixed(2)}/${(b-B).toFixed(2)}`; ex1.set(s,[...(ex1.get(s)??[]),nome(k)]);}
  else { for(const q of c) if(q[0]>A+1e-6&&q[1]<B-1e-6&&q[1]-q[0]<0.3){ const s=`${q[0].toFixed(3)}..${q[1].toFixed(3)} ${q[2]} (resto claro ${(c.reduce((t,q)=>t+q[1]-q[0],0)-(q[1]-q[0])).toFixed(2)})`; fios.set(s,[...(fios.get(s)??[]),nome(k)]);} } }
 console.log('G',i+1,JSON.stringify(r)); for(const[s,l]of ex1)console.log('   limpo',s,l.length,l.slice(0,3).join(' ; ')); for(const[s,l]of fios)console.log('   FIO',s,l.length,l[0]);});
// a porta
const F={x:ox,letra:S.faixa.letra,palavras:S.faixa.palavras}, SI=simbolos(F), L2=F.letra/2;
const sol=cfgs.find(k=>k.b.join()==='2,0,0'&&k.c&&k.r.join()==='l0,f0'); 
for(const s of SI){console.log('  porta',s.s,(s.z-L2).toFixed(2),(s.z+L2).toFixed(2),'claro:',claros(sol,ox,s.z-L2,s.z+L2).map(q=>`${q[0].toFixed(2)}..${q[1].toFixed(2)} ${q[2]}`).join('|')||'-');}
console.log('  toda a parede:',claros(sol,ox,-18,0).map(q=>`${q[0].toFixed(2)}..${q[1].toFixed(2)} ${q[2]}`).join(' | '));
const m=new Map(); for(const k of cfgs) for(const s of SI){const c=claros(k,ox,s.z-L2,s.z+L2); if(!c.length)continue; const pts=Array.from({length:NS},(_,i)=>s.z+F.letra*(i/(NS-1)-.5)*.94); if(pts.every(z=>!c.some(q=>z>=q[0]&&z<=q[1]))){const t=`${s.s}: ${c.map(q=>`${q[0].toFixed(3)}..${q[1].toFixed(3)} ${q[2]}`).join('|')}`; m.set(t,[...(m.get(t)??[]),nome(k)]);}}
for(const[t,l]of m)console.log('  a regra diz escuro, mas há luz em',t,l.length,l[0]);
