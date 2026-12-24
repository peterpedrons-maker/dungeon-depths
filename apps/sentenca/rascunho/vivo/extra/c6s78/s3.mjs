import {LIB,configs,prog,G,bfs,name,show} from './m1.mjs';
G.U=w=>w&2;G.F=w=>w&8;delete G.UF;
let sd=+process.argv[2]||1;const r=()=>((sd=(sd*16807)%2147483647)/2147483647);const pick=a=>a[Math.floor(r()*a.length)];
const T0=Date.now(),lim=(+process.argv[3]||50)*1000;let n=0;const best=[];
const NW=+process.argv[4]||3;
while(Date.now()-T0<lim){n++;
  const k=5+Math.floor(r()*2);const b=[['FE','T']];
  b.push(pick(LIB.filter(l=>l[0][0]==='Q')),pick(LIB.filter(l=>l[0]==='A')),pick(LIB.filter(l=>l[0]==='L')));
  while(b.length<k){const l=pick(LIB);if(!b.some(q=>name(q)===name(l)))b.push(l);}
  b.sort(()=>r()-.5);
  const cs=configs(b),ps=cs.map(c=>prog(b,c));
  const iF=b.findIndex(l=>name(l)==='FE.T');
  for(const gn of ['P','U','F','PF']){
  for(let i=0;i<3;i++){const s=[];while(s.length<NW){const w=Math.floor(r()*16);if((w&1)&&(w&2))continue;if(!s.includes(w))s.push(w);}
    const o=bfs(b,s,G[gn],cs,ps);if(!o||o.d<3||o.win>2)continue;
    const sem=j=>{const bb=b.filter((_,q)=>q!==j);const q=bfs(bb,s,G[gn]);return q?q.d:0;};
    const nec=b.map((_,j)=>sem(j));
    const qs=b.map((l,j)=>j).filter(j=>b[j][0][0]==='Q');
    const fl=(nec[iF]?0:1)+(qs.some(j=>!nec[j])?2:0);if(!fl)continue;
    const semn=bfs(b,s,G[gn],cs.filter(c=>!c.some(q=>q[1]==='n')));
    best.push({d:o.d,win:o.win,n:o.n,c:cs.length,b:b.map(name).join(' '),gn,s:s.map(show).join(' '),semn:semn?semn.d:0,fl,nec:nec.join(''),ex:o.ex.slice(0,2).map(p=>p.map(q=>o.cs[q].map(x=>x.join('')).join('+')||'-').join(' | ')).join(' // ')});
  }}}
best.sort((a,b)=>b.fl-a.fl||b.d-a.d||a.win-b.win);
console.log(n,best.length);for(const x of best.slice(0,+process.argv[5]||25))console.log(JSON.stringify(x));
