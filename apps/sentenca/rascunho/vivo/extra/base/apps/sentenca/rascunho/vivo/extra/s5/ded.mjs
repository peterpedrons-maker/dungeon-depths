import fs from 'node:fs';
const F=(c,s,x)=>s<c.t?x:c.a<c.b?(x>=c.a&&x<c.b?c.b:x):(x<=c.a&&x>c.b?c.b:x);
const P=[];(function r(p,k){if(k===7){P.push([...p]);return}for(let i=k;i<7;i++){[p[k],p[i]]=[p[i],p[k]];r(p,k+1);[p[k],p[i]]=[p[i],p[k]]}})([0,1,2,3,4,5,6],0);
const POS=P.map(p=>{const q=[];p.forEach((c,i)=>q[c]=i);return q});
const out=[];
for(const f of process.argv.slice(2))for(const l of fs.readFileSync(f,'utf8').split('\n')){
 if(!l.includes('toc7'))continue;const m=l.match(/hops(\d)(\d)(\d) rotas(\d+),(\d+),(\d+) \S+ e(\d)(\d)(\d) x(\d)(\d)(\d) ordem (.*)/);const h=m.slice(1,4).map(Number),ro=m.slice(4,7).map(Number),e=m.slice(7,10).map(Number),x=m.slice(10,13).map(Number);
 if(Math.min(...h)<2||Math.min(...ro)<3||Math.max(...ro)>30)continue;
 const c=m[13].split(' ').map(s=>({a:+s[0],b:+s[2],t:'CEL'.indexOf(s[3])}));
 const ok=[0,1,2].map(s=>P.map(p=>{let z=e[s];for(const i of p)z=F(c[i],s,z);return z===x[s]}));
 const rel=Array.from({length:7},()=>Array(7).fill(false));let n=0,rounds=0,first=0,log=[];
 while(n<21){let novo=0;const add=[];for(let s=0;s<3;s++){const cnt=Array.from({length:7},()=>Array(7).fill(0));let tot=0;
   for(let q=0;q<P.length;q++){if(!ok[s][q])continue;const o=POS[q];let g=true;for(let i=0;i<7&&g;i++)for(let j=0;j<7;j++)if(rel[i][j]&&o[i]>o[j]){g=false;break}if(!g)continue;tot++;for(let i=0;i<7;i++)for(let j=0;j<7;j++)if(o[i]<o[j])cnt[i][j]++}
   for(let i=0;i<7;i++)for(let j=0;j<7;j++)if(i!==j&&cnt[i][j]===tot&&!rel[i][j])add.push([i,j,s])}
  for(const[i,j]of add)if(!rel[i][j]){rel[i][j]=true;novo++;n++}
  // fecho
  for(let k=0;k<7;k++)for(let i=0;i<7;i++)for(let j=0;j<7;j++)if(rel[i][k]&&rel[k][j]&&!rel[i][j]){rel[i][j]=true;n++}
  rounds++;if(rounds===1)first=n;log.push(n);if(!novo)break}
 out.push({n,rounds,first,log:log.join('>'),l})}
const full=out.filter(o=>o.n===21);console.log(out.length,full.length);
full.sort((a,b)=>b.rounds-a.rounds||a.first-b.first);for(const o of full.slice(0,30))console.log(o.rounds,o.log,o.l.slice(6));
