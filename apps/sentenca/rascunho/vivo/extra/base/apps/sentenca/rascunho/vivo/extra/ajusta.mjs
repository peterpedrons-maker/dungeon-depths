import { readFileSync } from 'node:fs';
import { grafo, luz, passeios, aceita, salaDe, arvores } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const D='/tmp/claude-0/s/744101831698/scratchpad/';
const C=x=>JSON.parse(JSON.stringify(x));
const s1=JSON.parse(readFileSync(D+'s1.json'));const s2=JSON.parse(readFileSync(D+'s2.json'));
const key=h=>h.map((x,i)=>x.id+(i+1<h.length&&h[i+1].m-x.m<=0.375?'=':'>')).join('');
const uni=(a,b)=>{const m=new Map();for(const t of [...a,...b])m.set(t[0]+t[1],t);return [...m.values()]};
const mede1=(B,K=11)=>{const S=salaDe(B),G=grafo(S),tp=new Map(S.paradas.map(p=>[p.id,p.tipo]));let a;try{a=arvores(G,x=>tp.get(x),'L',B.acesas,B.ordem,1e-6,3e5)}catch{return null}
 const H=new Set();let ok=0,n=0,certo=null;passeios(G,'L',K,(ids,tr)=>{n++;const h=luz(tr,x=>tp.get(x),'L',B.acesas);H.add(key(h));if(aceita(h,B.ordem)&&(!certo||ids.length<certo.length))certo=ids});return{arv:a.length,ms:a[0]?.ms,h:H.size,n,certo:certo?.join('>')}};
const mede2=(B,K=9)=>{const S=salaDe(B),G=grafo(S),tp=new Map(S.paradas.map(p=>[p.id,p.tipo]));let a;try{a=arvores(G,x=>tp.get(x),'L',[],B.ordem,1e-6,1e6)}catch{return null}
 const N=new Map(),Q=new Map();passeios(G,'L',K,(ids,tr)=>{const h=luz(tr,x=>tp.get(x),'L',[]);(ids[1]==='n1'?N:Q).set(h.map(x=>x.id+x.m).join(),h)},id=>id!=='L');N.set('',[]);Q.set('',[]);
 const H=new Set();for(const x of N.values())for(const y of Q.values())H.add(key([...x,...y].sort((p,q)=>p.m-q.m)));return{arv:a.length,ms:a[0]?.ms,h:H.size}};
console.log('s2 base',mede2(s2));
for(const troca of [['n3'],['n4'],['n3','n4'],['s2'],['s1']]){const B=C(s2);for(const t of troca)B.paradas.find(p=>p.id===t).tipo='estado';console.log('s2 laje em',troca.join('+'),JSON.stringify(mede2(B)))}
for(const e of [[['n2',[-4,-12]],['PEGAR',[-4,-14]]]]){}
console.log('s1 base',mede1(s1));
// s1: faixas novas e braseiros/marcos novos
const novas=[['m6','B2'],['m2','B1'],['B5','B4'],['B1','m5x']].filter(e=>e[1]!=='m5x');
const pts={q1:[4,-7],q2:[-6,-5],q3:[-6,-7],q4:[-6,-3],q5:[0,-5],q6:[6,-5],q7:[4,-11],q8:[-4,-11],q9:[0,-11]};
const ops=[...novas.map(e=>({f:[e]})),{f:[['q1','B3'],['q1','m4']],p:['q1']},{f:[['q2','B5'],['q2','q4'],['q4','B4']],p:['q2','q4']},{f:[['q3','m1'],['q3','q2'],['q2','B5']],p:['q3','q2']},{f:[['q8','L'],['q8','m1']],p:['q8']},{f:[['q7','N'],['q7','q1'],['q1','B3']],p:['q7','q1']}];
const res=[];
for(let s=0;s<1<<ops.length;s++){if([...s.toString(2)].filter(c=>c==='1').length>4)continue;const B=C(s1);const P=new Set();for(let i=0;i<ops.length;i++)if(s&(1<<i)){for(const p of ops[i].p??[])P.add(p);for(const f of ops[i].f)if(!B.faixas.some(g=>g.join()===f.join()))B.faixas.push(f)}
 for(const p of P)B.paradas.push({id:p,tipo:'marco',p:pts[p]});
 for(const est of [[],...[...P].map(p=>[p])]){const E=C(B);for(const e of est)E.paradas.find(p=>p.id===e).tipo='estado';const r=mede1(E,9);if(r&&r.arv===1&&r.certo)res.push({s:s.toString(2),ops:ops.filter((_,i)=>s&(1<<i)).map(o=>o.f.map(f=>f.join('-')).join(' ')).join(' | '),est,...r})}}
res.sort((a,b)=>b.h-a.h);console.log(res.length);for(const r of res.slice(0,14))console.log(JSON.stringify(r));
