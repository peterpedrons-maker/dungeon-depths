// args: NC POR SEG semente NX conf(prob) ncom modo(e=eco obrigatorio, 1=um dado só)
const [NC,POR,SEG,S0,NX,CONF,NCOM]=process.argv.slice(2,9).map(Number);const MODO=process.argv[9]||'1';
let s=S0;const R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const NP=NC**NX,W=Math.ceil(NP/32),P=[];for(let i=0;i<NP;i++){let k=i;const p=[];for(let j=0;j<NX;j++){p.push(k%NC+1);k=k/NC|0}P.push(p)}
const D=NX;const pos=(p,d,x)=>x===D?d:p[x];
const lit=(f,p,d,st)=>{let v;if(f.t==='f')v=pos(p,d,f.x)!==f.a;else{const a=pos(p,d,f.x),b=pos(p,d,f.y);v=a!==b||a===0;if(f.t==='c')v=!v}return st?!v:v};
const memo=new Map();const kk=f=>(f.t==='f'?0:f.t==='s'?1:2)*1000+f.x*100+(f.t==='f'?f.a:f.y)*10;
const mask=(f,d,st)=>{const k=kk(f)*2+d*2+st;let m=memo.get(k);if(!m){m=new Int32Array(W);P.forEach((p,i)=>{if(lit(f,p,d,!!st))m[i>>5]|=1<<(i&31)});memo.set(k,m)}return m};
const pc=v=>{v=v-(v>>>1&0x55555555);v=(v&0x33333333)+(v>>>2&0x33333333);return Math.imul(v+(v>>>4)&0x0f0f0f0f,0x01010101)>>>24};
const acc=new Int32Array(W);
function conta(F,{max=1e9,lista=null}={}){let c=0;const n=F.length;
 for(let q=-1-NC;q<n;q++){if(q>=0&&F[q].c)continue;const d=q>=0?F[q].a:-1-q;const M0=F.map(f=>mask(f,d,0)),M1=F.map(f=>mask(f,d,1));
  for(let e=-1;e<n;e++){if(e>=0&&(F[e].c||e===q))continue;acc.fill(-1);
  for(let i=0;i<n;i++){const m=i===q||i===e?M1[i]:M0[i];for(let w=0;w<W;w++)acc[w]&=m[w]}
  if(NP%32)acc[W-1]&=(1<<(NP%32))-1;
  for(let w=0;w<W;w++)if(acc[w]){c+=pc(acc[w]);if(lista)for(let b=0;b<32;b++)if(acc[w]>>>b&1)lista.push([e,q,P[w*32+b].join('')])}
  if(c>max)return c}}return c}
const nm=x=>x===D?'D':'MCGEL'[x];const str=f=>`${f.a}:${nm(f.x)}${f.t==='s'?'/'+nm(f.y):f.t==='c'?'+'+nm(f.y):' fora'}${f.c?'!':''}`;
const rf=(a,com)=>{if(!com&&R()<.5)return{a,t:'f',x:R()*(NX+1)|0,c:R()<CONF};let x=R()*(NX+1)|0,y;do y=R()*(NX+1)|0;while(y===x);if(y<x)[x,y]=[y,x];return{a,t:com?'c':'s',x,y,c:com||R()<CONF}};
const t0=Date.now();let achou=0;const H={};const N=NC*POR;
const emb=a=>{for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
while(Date.now()-t0<SEG*1000){const sp=P[R()*NP|0],ord=emb([...Array(N).keys()]),qi=ord[0],ei=MODO==='e'?ord[1]:-1,coms=new Set(ord.slice(2,2+NCOM)),sd=1+(qi/POR|0);if(new Set(sp).size<2)continue;
 const val=i=>{const a=1+(i/POR|0);for(let z=0;z<300;z++){const f=rf(a,coms.has(i));if(i===qi||i===ei)f.c=false;if(lit(f,sp,sd,i===qi||i===ei))return f}return null};
 let F,tt=0;do F=Array.from({length:N},(_,i)=>val(i));while(++tt<100&&(F.includes(null)||new Set(F.map(kk)).size<N));if(tt>=100)continue;
 let c=conta(F);for(let it=0;it<1500&&c>1;it++){const i=R()*N|0,o=F[i];F[i]=val(i);if(!F[i]||new Set(F.map(kk)).size<N){F[i]=o;continue}const m=conta(F,{max:c+2});if(m<=c||R()<Math.exp((c-m)*2)*.3)c=m;else F[i]=o}
 H[c]=(H[c]||0)+1;if(c!==1)continue;
 const nec=F.filter((_,i)=>conta(F.filter((__,j)=>j!==i),{max:1})>1).length;
 const G=F.filter(f=>f.x!==D&&f.y!==D);const meia=conta(G);
 achou++;console.log(JSON.stringify({f:F.map(str).join(' | '),risca:str(F[qi]),eco:ei<0?null:str(F[ei]),p:sp.join(''),nec:nec+'/'+N,semOdado:meia,nd:N-G.length}))}
console.error('achou',achou,JSON.stringify(H));
