const X=[-5,0,5],DZ=[4.2,9.2,14.2],HY=[.25,.55,.25,1.85,1,1,1.85,1.4,.25],PH=1.2;
const E=[[4,2,3],[4,8,2],[6,4,2],[5,8,1],[5,1,1],[6,7,3],[7,4,3],[3,0,2],[7,8,1],[3,7,3],[4,0,2],[1,0,1]];
const BURN=[6.5,6.5,6.5,6.5,5.75,6.5,6.5,6.5,6.5];
const c=i=>({x:X[i%3],z:DZ[i/3|0],y:HY[i]});
const len=(a,b,d)=>{const A=c(a),B=c(b),dx=B.x-A.x,dz=B.z-A.z,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,s0=PH*(Math.abs(ux)>.5&&Math.abs(uz)>.5?1.35:1)-.25;
 const raw=[[0,0]];if(d===2)raw.push([.5,.7]);if(d===3)raw.push([.2,.75],[.4,-.75],[.6,.75],[.8,-.75]);raw.push([1,0]);
 const p=raw.map(([u,w])=>[A.x+ux*s0+(dx-2*ux*s0)*u-uz*w,A.z+uz*s0+(dz-2*uz*s0)*u+ux*w]);
 let m=0;for(let k=1;k<p.length;k++)m+=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);return {calha:m,tot:m+2*s0};};
const adj=Array.from({length:9},()=>[]);
for(const [a,b,d] of E){const l=len(a,b,d);console.log(a+'>'+b,d,l.calha.toFixed(2),l.tot.toFixed(2),(l.tot/2.5).toFixed(2));adj[a].push([b,l.tot]);adj[b].push([a,l.tot]);}
const V=2.5;
// simula: rastro ids, ignicao x. devolve t0
export function sim(ids,x){const t0=Array(9).fill(Infinity);const ev=[[0,x]];
 while(ev.length){ev.sort((a,b)=>a[0]-b[0]);const [t,i]=ev.shift();if(t0[i]<=t)continue;t0[i]=t;
  for(const [a,b,d] of E)if(a===i&&t0[b]===Infinity)ev.push([t+d,b]);
  for(let k=0;k+1<ids.length;k++)if(ids[k]===i&&t0[ids[k+1]]===Infinity)ev.push([t+adj[i].find(q=>q[0]===ids[k+1])[1]/V,ids[k+1]]);}
 return t0;}
const MAX=+process.argv[2]||9;
let n=0,todos=0;const sol=[];
const go=(p)=>{if(p.length>=2){for(const x of new Set([...p])){n++;const t=sim(p,x);const mx=Math.max(...t);if(mx<Infinity){todos++;const mn=Math.min(...t.map((q,i)=>q+BURN[i]));if(mx<mn)sol.push([p.join('>'),x,mx.toFixed(2),mn.toFixed(2)]);}}}
 if(p.length<MAX)for(const [b] of adj[p.at(-1)])go([...p,b]);};
for(let i=0;i<9;i++)go([i]);
console.log('casos',n,'acendem todos (em algum momento)',todos,'ao mesmo tempo',sol.length);
const byLen={};for(const s of sol){const l=s[0].split('>').length;(byLen[l]??=[]).push(s);}
for(const l in byLen)console.log(l,byLen[l].length,byLen[l].slice(0,30).map(s=>s.join(' ')).join(' | '));
