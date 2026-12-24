import {configs,prog,G,bfs,show} from './m1.mjs';
G.U=w=>w&2;
const L=s=>s.split(' ').map(x=>x.split('.'));const D=1,U=2,B=4,F=8;
const val=t=>{let v=0;for(const c of t)v|={o:1,c:0,U:2,B:4,'*':8}[c];return v;};
const casos=[
 ['A.SF Q.T Q.CF FE.T C.SF','P',['c o c*','cU cU c*','cU c c*','cU o c*','cU cU o*','c c c*']],
 ['FE.T C.SF QB.T Q.CF A.SF','P',['c o o*','o oB c*','o o c*']],
 ['A.SP A.SF C.SF QB.T FE.T A.CP','U',['c o o*']],
 ['A.SF Q.T FE.SF FE.T QB.T C.SF','P',['c o c*','cU cU c*']],
 ['C.SF Q.T QU.T A.SF Q.SF FE.T','P',['c o c*','cU cU c*']],
];
for(const [bs,g,ss] of casos){const b=L(bs);const cs=configs(b),ps=cs.map(c=>prog(b,c));console.log('\n'+bs,g,cs.length);
 for(const s of ss){const s0=s.split(' ').map(val);const o=bfs(b,s0,G[g],cs,ps);
  let e=s0,orb=[];for(let i=0;i<4;i++){e=e.map(w=>ps[0][w]);orb.push(e.map(show).join(','));}
  // alcance e andarilho
  const enc=x=>x.join();const vis=new Map([[enc(s0),0]]);const fila=[s0];const T=[];const ok=x=>x.every(G[g]);
  while(fila.length){const q=fila.shift();if(ok(q)){T.push(null);continue;}const r=ps.map(p=>{const t=q.map(w=>p[w]);const k=enc(t);if(!vis.has(k)){vis.set(k,vis.size);fila.push(t);}return vis.get(k);});T.push(r);}
  // esperado
  let v=new Float64Array(T.length);for(let it=0;it<60000;it++){let mx=0;for(let i=0;i<T.length;i++)if(T[i]){let a=0;for(const j of T[i])a+=v[j];const nv=1+a/T[i].length;mx=Math.max(mx,Math.abs(nv-v[i]));v[i]=nv;}if(mx<1e-5)break;}
  let p=new Float64Array(T.length);p[0]=1;let hit=[];for(let k=0;k<8;k++){const q=new Float64Array(T.length);for(let i=0;i<T.length;i++){if(!p[i])continue;if(!T[i]){q[i]+=p[i];continue;}for(const j of T[i])q[j]+=p[i]/T[i].length;}p=q;let h=0;T.forEach((t,i)=>{if(!t)h+=p[i];});hit.push(h.toExponential(1));}
  console.log(s,'d',o?.d,'win',o?.win,'estados',vis.size,'metas',T.filter(x=>!x).length,'E[andarilho]',v[0].toFixed(0),'orb',orb.join(' '),'| P(k)',hit.join(' '));
  if(o)for(const x of o.ex.slice(0,4))console.log('   ',x.map(q=>cs[q].map(z=>(z[0]+1)+z[1]).join('+')||'-').join(' | '));
 }}
