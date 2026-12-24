import fs from 'fs';
const n=6;
const corre=(f,B,ord,o={})=>{const t=Array(n).fill(-1),pil=Array.from({length:n},()=>[]),est=Array(n).fill(0);
 for(let k=0;k<ord.length;k++){const x=ord[k];if(pil[x].length)return null;t[x]=k;est[x]=2;const y=f[x];if(y>=0){const T=k+.5;if(t[y]>=0&&est[y]===2&&T<t[y]+B[y]&&!pil[y].length)est[y]=1;pil[y].push(x);}}
 return est.map((e,i)=>(o.semMeia&&e===1?2:e)+':'+(o.semPilha?[...pil[i]].sort():pil[i]).join('')).join('|');};
const seqs=[];(function r(a){if(a.length)seqs.push(a);for(let x=0;x<n;x++)if(!a.includes(x))r([...a,x]);})([]);
const best=JSON.parse(fs.readFileSync('best.json'));
const conta=(f,B,s,o,B2=B)=>{const a=corre(f,B,s,o);let c=0;for(const q of seqs)if(corre(f,B2,q,o)===a)c++;return c;};
const out=[];const t0=Date.now();
// canonico: ignora rotulos; amostra
for(const b of best.sort(()=>Math.random()-.5)){
 if(Date.now()-t0>50000)break;
 if(b.cheios!==1&&b.cheios!==0)continue;
 const dois=new Set(b.f.filter((y,i)=>y>=0&&b.f.indexOf(y)!==i)).size;
 if(dois<1)continue;
 const usados=b.f.filter(y=>y>=0).length; if(new Set(b.B).size<2)continue;
 // ciclos e auto
 const a={semMeia:conta(b.f,b.B,b.s,{semMeia:1}),semPilha:conta(b.f,b.B,b.s,{semPilha:1}),B2:conta(b.f,b.B,b.s,{},Array(n).fill(2)),B3:conta(b.f,b.B,b.s,{},Array(n).fill(3))};
 // quantas adjacencias diretas estao "escritas" (meia numa pequena)
 const adj=b.r.split('|').filter((x,i)=>x[0]==='1'&&b.B[i]===2).length;
 out.push({...b,...a,adj,usados,dois});
}
console.log(out.length);
const bons=out.filter(o=>o.semMeia>=6&&o.semPilha>=2&&o.B2!==1&&o.B3!==1&&o.adj<=1);
bons.sort((x,y)=>(y.cheios-x.cheios)||(y.semMeia+3*y.semPilha-x.semMeia-3*x.semPilha));
console.log(bons.length);for(const b of bons.slice(0,25))console.log(JSON.stringify({f:b.f,B:b.B,s:b.s.join(''),r:b.r,ch:b.cheios,td:b.todos,sm:b.semMeia,sp:b.semPilha,B2:b.B2,B3:b.B3,adj:b.adj}));
