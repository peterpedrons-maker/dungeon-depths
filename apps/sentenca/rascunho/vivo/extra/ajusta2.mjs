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

const F3=[['m6','B2'],['m2','B1'],['B5','B4']];
const Q={q1:[[['q1','B3'],['q1','m4']],[4,-7]],q3:[[['q3','m1']],[-6,-7]],q2:[[['q2','B5']],[-6,-5]],q6:[[['q6','m4']],[6,-5]],q8:[[['q8','L'],['q8','m1']],[-4,-11]],q7:[[['q7','N'],['q7','B3x']],[4,-11]]};
for(const [nome,fs,qs,est] of [['tres faixas',F3,[],[]],['+q1',F3,['q1'],['q1']],['+m4 estado',F3,[],['m4']],['+m7 estado',F3,[],['m7']],['+m4,m7',F3,[],['m4','m7']],['+q1,m7',F3,['q1'],['q1','m7']],['+q1+m4',F3,['q1'],['q1','m4']],['+q3',F3,['q3'],['q3']],['+q2',F3,['q2'],['q2']],['+q1+q3',F3,['q1','q3'],['q1','q3']],['m6B2,m2B1 +q1',F3.slice(0,2),['q1'],['q1']],['m6B2 +q1',F3.slice(0,1),['q1'],['q1']]]){
 const B=C(s1);B.faixas.push(...fs);for(const q of qs){B.faixas.push(...Q[q][0]);B.paradas.push({id:q,tipo:'marco',p:Q[q][1]})}for(const e of est)B.paradas.find(p=>p.id===e).tipo='estado';
 const a=mede1(B,9),b=mede1(B,11);console.log(nome,JSON.stringify(a&&{arv:a.arv,ms:a.ms,h9:a.h,h11:b.h,n9:a.n,certo:a.certo}));}
const B=C(s2);B.paradas.find(p=>p.id==='n3').tipo='estado';console.log('s2 n3 K11',JSON.stringify(mede2(B,11)));
