// a volta certa do relógio, com as regras do jogo: [t real, 'chega'|'passa'|'dente'|'cai', x, z, tambor]
import { VEL, acontece, chega, mesmaChegada } from '/home/user/dungeon-depths/apps/sentenca/src/scene/entaoRegra.js';
import { vira, pressa } from '/home/user/dungeon-depths/apps/sentenca/src/scene/relogioRegra.js';
import { readFileSync, writeFileSync } from 'node:fs';
const s=readFileSync('/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5bemencerado.ts','utf8'); const S=JSON.parse(s.slice(s.indexOf('\nconst SALA = {')+14,s.indexOf('\n}; // fim da SALA')+2));
const P=Object.fromEntries(S.paradas.map(q=>[q.id,q])); const n=Object.fromEntries(S.paradas.filter(q=>q.corpo).map(q=>[q.id,q.mostra])); const TB=Object.keys(n);
const ids=S.solucao, ds=ids.slice(1).map((b,k)=>Math.hypot(P[b].p[0]-P[ids[k]].p[0],P[b].p[1]-P[ids[k]].p[1])); const R=[{ids,ds,room:0}];
let pu=acontece(R,'L',0),T=0,t=0,fim=-1; const ev=[[0,'parte',...P.L.p]]; const luz=[];
while(fim<0&&t<60){ t+=1/60; T+=pressa(t)/60;
 for(;;){ let q=-1; pu.forEach((p,i)=>{if(p.t<=T&&(q<0||p.t<pu[q].t-1e-9||(Math.abs(p.t-pu[q].t)<1e-9&&p.k<pu[q].k)))q=i}); if(q<0)break; const [p]=pu.splice(q,1); const id=ids[p.k+1]; pu=pu.filter(o=>!mesmaChegada(o,p,R)); const a=P[id];
  if(id==='L')continue;
  if(a.tipo==='marco'){ev.push([t,'passa',...a.p]);pu.push(...acontece(R,id,p.t));continue}
  ev.push([t,'chega',...a.p]); if(id==='S'){fim=t;break}
  const r=vira(n[id]); n[id]=r.n; ev.push([t,r.bate?'cai':'dente',...a.corpo.slice(0,2),TB.indexOf(id)]); if(r.bate)pu.push(...acontece(R,id,p.t)); }
 const L=pu.map(p=>{const u=Math.min(1,(T-p.t0)*VEL/ds[p.k]);const A=P[ids[p.k]].p,B=P[ids[p.k+1]].p;return[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u]}); if(Math.round(t*60)%12===0&&L.length)luz.push([t,L]); }
console.log('fim',fim.toFixed(2),JSON.stringify(n),'dentes',ev.filter(e=>e[1]==='dente').length,'quedas',ev.filter(e=>e[1]==='cai').length); writeFileSync('relogio.json',JSON.stringify({ev,luz,fim}));
