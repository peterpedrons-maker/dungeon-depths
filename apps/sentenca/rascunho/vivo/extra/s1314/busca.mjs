// n fogueiras; f[x] = onde cai a pedra presa em cima de x (ou -1); B[x] = quantos tempos arde (2 pequena, 3 grande); acende uma por tempo; a corda parte meio tempo depois
const n=6;
export function corre(f,B,ord){const t=Array(n).fill(-1);const pil=Array.from({length:n},()=>[]);const est=Array(n).fill(0);const ev=[];
 for(let k=0;k<ord.length;k++){const x=ord[k]; // antes: pedras caidas ate k-0.5 ja aplicadas
  if(pil[x].length)return null; // ja tapada: a frase morre
  t[x]=k;est[x]=2;
  const y=f[x];if(y>=0){const T=k+.5;if(t[y]<0)est[y]=0;else if(est[y]===2&&T<t[y]+B[y]&&!pil[y].length)est[y]=1;pil[y].push(x);}
 }
 return est.map((e,i)=>e+':'+pil[i].join('')).join('|');}
const seqs=[];(function r(a){if(a.length)seqs.push(a);for(let x=0;x<n;x++)if(!a.includes(x))r([...a,x]);})([]);
let best=[];const rnd=k=>Math.floor(Math.random()*k);const t0=Date.now();let c=0;
const seen=new Set();
while(Date.now()-t0<45000){
 const f=Array.from({length:n},(_,i)=>{let y=rnd(n+1)-1;return y===i?-1:y});const cordas=f.filter(y=>y>=0).length;if(cordas<4)continue;
 const B=Array.from({length:n},()=>2+rnd(2));const key=f+'/'+B;if(seen.has(key))continue;seen.add(key);c++;
 const m=new Map();for(const s of seqs){const r=corre(f,B,s);if(r===null)continue;(m.get(r)??m.set(r,[]).get(r)).push(s);}
 const todos=seqs.filter(s=>s.length===6&&corre(f,B,s)!==null);
 const cheios=todos.filter(s=>corre(f,B,s).split('|').every(x=>x[0]==='2'));
 for(const [r,ss] of m)if(ss.length===1&&ss[0].length===5){
  const nota=(r.match(/1:/g)||[]).length;
  best.push({f,B,s:ss[0],r,todos:todos.length,cheios:cheios.length,meias:nota,cordas});}
}
console.log(c,best.length);
const h={};for(const b of best){const k=`meias${b.meias} todos${b.todos} cheios${b.cheios}`;h[k]=(h[k]||0)+1}
console.log(Object.entries(h).sort((a,b)=>b[1]-a[1]).slice(0,40).join('\n'));
import fs from 'fs';fs.writeFileSync('/tmp/claude-0/s/744101831698/scratchpad/s1314/best.json',JSON.stringify(best));
