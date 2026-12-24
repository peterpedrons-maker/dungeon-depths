// como s4, com: profundidade a partir da órbita sem riscar (orb), necessidade das leis, e o andarilho
import {LIB,configs,prog,G,name,show} from './m1.mjs';
G.U=w=>(w&2);G.F=w=>w&8;
let sd=+process.argv[2]||1;const r=()=>((sd=(sd*16807)%2147483647)/2147483647);const pick=a=>a[Math.floor(r()*a.length)];
const T0=Date.now(),lim=(+process.argv[3]||50)*1000;let n=0;const best=[];const K=(process.argv[4]||'P').split(',');const MINL=+process.argv[5]||5,MAXL=+process.argv[6]||6;
const TR=[];const IX=new Int16Array(4096);
for(let a=0;a<16;a++)for(let b=a;b<16;b++)for(let c=b;c<16;c++){IX[a*256+b*16+c]=TR.length;TR.push([a,b,c]);}
const id=(a,b,c)=>{let t;if(a>b){t=a;a=b;b=t}if(b>c){t=b;b=c;c=t}if(a>b){t=a;a=b;b=t}return IX[a*256+b*16+c];};
function dist(ps,goal){const N=TR.length;const d=new Int8Array(N).fill(-1),w=new Float64Array(N);const todo=[];
  for(let i=0;i<N;i++)if(TR[i].every(goal)){d[i]=0;w[i]=1;}else todo.push(i);
  let rest=todo;for(let k=1;k<9;k++){const nx=[];for(const i of rest){const [a,b,c]=TR[i];let s=0;for(const p of ps){const j=id(p[a],p[b],p[c]);if(d[j]===k-1)s+=w[j];}if(s){d[i]=k;w[i]=s;}else nx.push(i);}
    if(nx.length===rest.length)break;rest=nx;}
  return{d,w};}
while(Date.now()-T0<lim){n++;
  const k=MINL+Math.floor(r()*(MAXL-MINL+1));const b=[['FE','T']];
  b.push(pick(LIB.filter(l=>l[0][0]==='Q')),pick(LIB.filter(l=>l[0]==='A')));
  while(b.length<k){const l=pick(LIB);if(!b.some(q=>name(q)===name(l)))b.push(l);}
  b.sort(()=>r()-.5);
  const cs=configs(b),ps=cs.map(c=>prog(b,c));
  for(const gn of K){const g=G[gn];const o=dist(ps,g);
    const cand=[];for(let i=0;i<TR.length;i++)if(o.d[i]>=3&&o.w[i]<=2){const [a,x,c]=TR[i];if(a===x||x===c)continue;if([a,x,c].some(w=>(w&1)&&(w&2)))continue;
      // órbita
      let m=o.d[i],cur=i;for(let q=0;q<6;q++){const [e,f,h]=TR[cur];cur=id(ps[0][e],ps[0][f],ps[0][h]);if(o.d[cur]<0)break;m=Math.min(m,o.d[cur]);}
      if(m>=3)cand.push([i,m]);}
    if(!cand.length)continue;
    const nn=dist(ps.filter((_,q)=>!cs[q].some(x=>x[1]==='n')),g).d;
    const sem=b.map((_,j)=>{const bb=b.filter((_,q)=>q!==j);return dist(configs(bb).map(c=>prog(bb,c)),g).d;});
    const ruim=b.map((l,j)=>j).filter(j=>name(b[j])==='FE.T'||b[j][0][0]==='Q');
    let mx=null;
    for(const [i,m] of cand){
      const nec=sem.filter(s=>s[i]<0).length, nr=ruim.filter(j=>sem[j][i]<0).length;
      const sc=m*10+nec*3+nr*8+(o.w[i]===1?4:0)+(nn[i]<0?6:0);
      if(!mx||sc>mx.sc)mx={sc,m,d:o.d[i],w:o.w[i],nr,semn:nn[i],nec:sem.map(s=>Math.max(0,s[i])).join(''),c:cs.length,b:b.map(name).join(' '),gn,s:TR[i].map(show).join(' '),i};}
    let cur=mx.i;const pa=[];while(o.d[cur]>0){const [a,x,c]=TR[cur];for(let q=0;q<ps.length;q++){const j=id(ps[q][a],ps[q][x],ps[q][c]);if(o.d[j]===o.d[cur]-1){pa.push(cs[q].map(z=>(z[0]+1)+z[1]).join('+')||'-');cur=j;break;}}}
    mx.ex=pa.join(' | ');delete mx.i;best.push(mx);
  }}
best.sort((a,b)=>b.sc-a.sc);
console.log(n,best.length);for(const x of best.slice(0,30))console.log(JSON.stringify(x));
