import { lerSala6 } from '/home/user/dungeon-depths/apps/sentenca/tools/nao_modelo.mjs';
import { anda, comeca, dentro, parados } from '/home/user/dungeon-depths/apps/sentenca/src/scene/visitaRegra.js';
const S0 = lerSala6('c6corrente'), DT=.2, A=['L1','L2','L3','L4'];
for (const f of [0,1,2]) { const S={...S0,gente:S0.gente.filter(g=>g.faixa===f)}; const v=new Set(), fim=new Set(); let cur=[comeca(S)];
 const nome=g=>g.map(p=>p.junto?'*'+p.junto:Math.round(p.z*5)+(p.d>0?'s':'n')).join();
 const cp=g=>g.map(p=>({...p}));
 const passo=(g,ab,r)=>{anda(S,g,i=>ab.has(i),DT);for(const i of A)if(r.has(i)||dentro(S,g,i))ab.add(i);else ab.delete(i)};
 const quieto=(g,ab)=>{const r=new Set();for(const i of A)if(!dentro(S,g,i))ab.delete(i);for(let t=0;t<40;t+=DT){passo(g,ab,r);if(parados(g))return g}return null};
 while(cur.length){const g=cur.pop();if(g[0].junto){fim.add(g[0].junto);continue}
  // uma ou duas abertas ao mesmo tempo
  for(const r0 of [['L1'],['L2'],['L3'],['L4'],['L1','L2'],['L2','L4'],['L1','L4'],['L2','L3'],['L1','L3']]){const h=cp(g),r=new Set(r0),ab=new Set(r0);for(let t=0;t<24;t+=DT){if(Math.abs(t%.6)<.1){const q=quieto(cp(h),new Set(ab));if(q){const k=nome(q);if(!v.has(k)){v.add(k);cur.push(q)}}}passo(h,ab,r)}}}
 console.log('faixa',f,[...fim],v.size)}
