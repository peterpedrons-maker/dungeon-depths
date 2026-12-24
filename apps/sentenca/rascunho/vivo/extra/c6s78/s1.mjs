import {LIB,configs,prog,G,bfs,name,show} from './m1.mjs';
let sd=+process.argv[2]||1;const r=()=>((sd=(sd*16807)%2147483647)/2147483647);const pick=a=>a[Math.floor(r()*a.length)];
const T0=Date.now(),lim=(+process.argv[3]||50)*1000;let n=0;const best=[];
while(Date.now()-T0<lim){n++;
  const k=5+Math.floor(r()*2);const b=[['FE','T']];
  b.push(pick(LIB.filter(l=>l[0][0]==='Q')),pick(LIB.filter(l=>l[0]==='A')),pick(LIB.filter(l=>l[0]==='L')));
  while(b.length<k){const l=pick(LIB);if(!b.some(q=>name(q)===name(l)))b.push(l);}
  b.sort(()=>r()-.5);
  const cs=configs(b),ps=cs.map(c=>prog(b,c));
  const gn=pick(Object.keys(G));
  const starts=[];for(let i=0;i<6;i++){const s=[];while(s.length<3){const w=Math.floor(r()*16);if((w&1)&&(w&2))continue;if(!s.includes(w))s.push(w);}starts.push(s);}
  for(const s of starts){const o=bfs(b,s,G[gn],cs,ps);if(!o||o.d<3||o.win>2)continue;
    const semn=bfs(b,s,G[gn],cs.filter(c=>!c.some(q=>q[1]==='n')));
    const atr=b.map((l,i)=>i).filter(i=>['FE','Q','QU','QB'].includes(b[i][0]));
    const soAtr=bfs(b,s,G[gn],cs.filter(c=>c.every(q=>q[1]==='x'&&atr.includes(q[0]))));
    best.push({d:o.d,win:o.win,n:o.n,b:b.map(name).join(' '),gn,s:s.map(show).join(' '),semn:semn?semn.d:0,soAtr:soAtr?soAtr.d:0,ex:o.ex.slice(0,1).map(p=>p.map(q=>o.cs[q].map(x=>x.join('')).join('+')||'-').join(' | '))[0]});
  }}
best.sort((a,b)=>b.d-a.d||a.win-b.win);
console.log(n,best.length);for(const x of best.slice(0,30))console.log(JSON.stringify(x));
