import {S,cfgs,claros,nome} from './an.mjs';
const ex=7.93; const m=new Map();
for(const k of cfgs){ if(k.c) continue; const c=claros(k,ex,-18,0); let z=-18; for(const q of [...c,[0,0]]){ if(q[0]-z>1.45){const s=`${z.toFixed(3)}..${q[0].toFixed(3)} larg ${(q[0]-z).toFixed(2)} centro ${((q[0]+z)/2).toFixed(2)}`; m.set(s,[...(m.get(s)??[]),nome(k)]);} z=Math.max(z,q[1]); } }
for(const [s,l] of [...m].sort((a,b)=>parseFloat(a[0])-parseFloat(b[0]))) console.log(s,l.length,l.slice(0,6).join(' ; '));
