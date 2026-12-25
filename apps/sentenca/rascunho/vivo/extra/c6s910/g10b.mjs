let s=(+process.argv[2]||1)*104729;const secs=+process.argv[3]||50;
const R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[ri(0,a.length-1)],emb=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
const N=4;
// braços fixos: 1→2, 2→3, 3→4, 4→campo, + um atalho
const EXT=[[0,2],[1,3],[2,-1],[1,-1],[0,3]];
const MAX=6;
function passo(st,g,i,j){const c=[...st];let vaz=0,mov=0;const ev=[];
  for(let k=0;k<Math.max(i,j);k++){if(k<i)ev.push(g.A[k]);if(k<j)ev.push(g.B[k])}
  for(const a of ev){const[f,t]=g.br[a];if(c[f]===0){vaz++;continue}if(t>=0&&c[t]>=MAX)return null;c[f]--;mov++;if(t>=0)c[t]++}
  return{c,vaz,mov}}
const key=c=>c.join('');
function explora(g){
  const ini=g.ini;const dist=new Map([[key(ini),0]]),np=new Map([[key(ini),1]]);const pr=new Map([[key(ini),1]]);
  // ordem topológica por soma ponderada: cada movimento desce; usa DFS memo
  const suc=new Map();const st=[ini];const vis=new Set([key(ini)]);
  while(st.length){const c=st.pop();const out=new Map();let prodeja=0;
    for(let i=0;i<=g.A.length;i++)for(let j=0;j<=g.B.length;j++){if(i+j===0)continue;const r=passo(c,g,i,j);if(!r)return null;if(r.mov===0)continue;prodeja++;const k=key(r.c);if(!out.has(k))out.set(k,[]);out.get(k).push([i,j,r.vaz]);if(!vis.has(k)){vis.add(k);st.push(r.c)}}
    suc.set(key(c),{out,n:prodeja});if(vis.size>6000)return null}
  return{suc,n:vis.size}}
function anal(g){const e=explora(g);if(!e)return null;const pot=k=>[...k].reduce((t,d,i)=>t+ +d*[8,5,3,1][i],0);
  const ks=[...e.suc.keys()].sort((a,b)=>pot(b)-pot(a));const p=new Map([[ks[0],1]]),d=new Map([[ks[0],0]]),np=new Map([[ks[0],1]]),na=new Map([[ks[0],1]]);
  for(const k of ks){const{out,n}=e.suc.get(k);for(const[q,acts]of out){p.set(q,(p.get(q)||0)+p.get(k)*acts.length/n);na.set(q,(na.get(q)||0)+na.get(k)*acts.length);
     const nd=d.get(k)+1;if(!d.has(q)||nd<d.get(q))d.set(q,nd)}}
  return{e,ks,p,d,na}}

function caminhos(g,e,ini,fim,lim=60){ // todos os caminhos até fim
  const chega=new Set([fim]);const pre=new Map();for(const[k,{out}]of e.suc)for(const q of out.keys()){if(!pre.has(q))pre.set(q,[]);pre.get(q).push(k)}
  const st=[fim];while(st.length){for(const p of pre.get(st.pop())||[])if(!chega.has(p)){chega.add(p);st.push(p)}}
  const res=[];const rec=(k,ac)=>{if(res.length>=lim)return;if(k===fim){res.push(ac);return}for(const[q,acts]of e.suc.get(k).out)if(chega.has(q))for(const a of acts)rec(q,[...ac,a])};rec(ini,[]);return{res,bons:chega.size};}
let best=[];const T0=Date.now();let it=0;
while(Date.now()-T0<secs*1000){it++;
  const br=[[0,1],[1,2],[2,3],[3,-1],...emb(EXT).slice(0,2)];const o=emb([0,1,2,3,4,5]);const g={br,A:o.slice(0,3),B:o.slice(3),ini:[ri(2,5),ri(0,4),ri(0,4),ri(0,4)]};
  const r=anal(g);if(!r)continue;const ik=key(g.ini);
  for(const k of r.ks){const d=r.d.get(k);if(d<5||d>8)continue;const na=r.na.get(k);if(na>24)continue;const pr=r.p.get(k);if(pr>2e-4)continue;const c=[...k].map(Number);if(c.reduce((a,b)=>a+b)<4||c.filter(x=>x===0).length>1||Math.max(...c)>5)continue;
    const{res,bons}=caminhos(g,r.e,ik,k);
    // sem golpe em vazio
    if(res.some(p=>p.every(a=>a[2]===0)))continue;
    if(res.some(p=>p.every(a=>a[0]===3||a[1]===3)))continue; // um corte só
    const troca=p=>p.reduce((t,a,i)=>t+(i&&(a[0]!==p[i-1][0]||a[1]!==p[i-1][1])?1:0),0);
    const mt=Math.min(...res.map(troca));const dif=Math.min(...res.map(p=>new Set(p.map(a=>a[0]+','+a[1])).size));
    if(mt<3||dif<4)continue;
    const mults=new Set(res.map(p=>p.map(a=>a[0]+''+a[1]).sort().join(' '))).size;
    best.push({n:mults*10+na+d*2-mt*2,d,na,mults,mt,dif,pr,k,bons,g,est:r.e.n,ex:res.slice(0,3).map(p=>p.map(a=>a.join('')).join(' '))});}
  best.sort((a,b)=>a.n-b.n);best=best.slice(0,14);
}
console.log(it);for(const b of best)console.log(JSON.stringify(b));
