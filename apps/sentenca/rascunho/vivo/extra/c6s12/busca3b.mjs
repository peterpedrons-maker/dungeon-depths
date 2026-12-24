// de trás para a frente: escolhe a solução e troca frases verdadeiras nela até sobrar só ela
const NC=+process.argv[2]||3, POR=+process.argv[3]||3, SEG=+process.argv[4]||50, NX=+process.argv[6]||4,CONF=+process.argv[7]||0;
let s=+process.argv[5]||1;const R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const NP=NC**NX,W=Math.ceil(NP/32),P=[];for(let i=0;i<NP;i++){let k=i;const p=[];for(let j=0;j<NX;j++){p.push(k%NC+1);k=k/NC|0}P.push(p)}
const D=NX;const pos=(p,d,x)=>x===D?d:p[x];
const lit=(f,p,d,st)=>{let v;if(f.t==='s'){const a=pos(p,d,f.x),b=pos(p,d,f.y);v=a!==b||a===0}else v=pos(p,d,f.x)!==f.a;return st?!v:v};
const memo=new Map();const mask=(f,d,st)=>{const k=(f.t+f.x+(f.y??'')+(f.t==='f'?f.a:''))+d+st;let m=memo.get(k);if(!m){m=new Int32Array(W);P.forEach((p,i)=>{if(lit(f,p,d,st))m[i>>5]|=1<<(i&31)});memo.set(k,m)}return m};
const pc=v=>{v=v-(v>>>1&0x55555555);v=(v&0x33333333)+(v>>>2&0x33333333);return Math.imul(v+(v>>>4)&0x0f0f0f0f,0x01010101)>>>24};
const acc=new Int32Array(W);
function conta(F,{max=1e9,lista=null,meia=false}={}){let c=0;const n=F.length;
 for(let e=-1;e<(process.env.SEMECO?0:n);e++){if(e>=0&&F[e].c)continue;for(let q=-1-NC;q<n;q++){if(q>=0&&(q===e||F[q].c))continue;const d=q>=0?F[q].a:-1-q;acc.fill(-1);
  for(let i=0;i<n;i++){const f=F[i],st=i===q||i===e;if(meia&&(f.x===D||f.y===D)){if(st)acc.fill(0);continue}const m=mask(f,d,st);for(let w=0;w<W;w++)acc[w]&=m[w]}
  if(NP%32)acc[W-1]&=(1<<(NP%32))-1;
  for(let w=0;w<W;w++)if(acc[w]){c+=pc(acc[w]);if(lista)for(let b=0;b<32;b++)if(acc[w]>>>b&1)lista.push([e,q,P[w*32+b].join('')])}
  if(c>max)return c}}return c}
const nm=x=>x===D?'D':'MCGEL'[x];const str=f=>`${f.a}:${nm(f.x)}${f.t==='s'?'/'+nm(f.y):' fora'}${f.c?'!':''}`;
const rf=a=>{if(R()<.5)return{a,t:'f',x:R()*(NX+1)|0,c:R()<CONF};let x=R()*(NX+1)|0,y;do y=R()*(NX+1)|0;while(y===x);if(y<x)[x,y]=[y,x];return{a,t:'s',x,y,c:R()<CONF}};
const key=f=>f.t+f.x+(f.y??'')+(f.t==='f'?f.a:'');
const t0=Date.now();let achou=0;const N=NC*POR;
while(Date.now()-t0<SEG*1000){const sp=P[R()*NP|0],qi=R()*N|0,sd=1+(qi/POR|0);
 const val=i=>{const a=1+(i/POR|0);for(let z=0;z<200;z++){const f=rf(a);if(i===qi)f.c=false;if(lit(f,sp,sd,i===qi))return f}return null};
 if(new Set(sp).size<2)continue;let F,tt=0;do F=Array.from({length:N},(_,i)=>val(i));while(++tt<200&&(F.includes(null)||new Set(F.map(key)).size<N));if(tt>=200)continue;
 let c=conta(F);for(let it=0;it<1200&&c>1;it++){const i=R()*N|0,o=F[i];F[i]=val(i);if(!F[i]||new Set(F.map(key)).size<N){F[i]=o;continue}const m=conta(F,{max:c+2});if(m<=c||R()<Math.exp((c-m)*2)*.3)c=m;else F[i]=o}
 (globalThis.H??={})[c]=(globalThis.H[c]||0)+1; if(c!==1)continue;
 const nec=F.filter((_,i)=>conta(F.filter((__,j)=>j!==i),{max:1})>1).length;
 const l=[];conta(F,{meia:true,lista:l});
 achou++;console.log(JSON.stringify({f:F.map(str).join(' | '),risca:str(F[qi]),p:sp.join(''),nec:nec+'/'+N,meia:l.length,nd:F.filter(f=>f.x===D||f.y===D).length}))}
console.error("achou",achou,JSON.stringify(globalThis.H));
