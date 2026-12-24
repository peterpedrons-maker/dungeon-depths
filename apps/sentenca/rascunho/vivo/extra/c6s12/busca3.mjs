// busca da s3: NC celas, 4 coisas, frases só de SEM e FORA; o dado também é coisa
const NC=+process.argv[2]||3, POR=+process.argv[3]||3, SEG=+process.argv[4]||50, X=['M','C','G','E'];
let s=+process.argv[5]||1;const R=()=>((s=(s*1103515245+12345)&0x7fffffff)/0x7fffffff);
const P=[];for(let i=0;i<NC**4;i++){let k=i;const p=[];for(let j=0;j<4;j++){p.push(k%NC+1);k=k/NC|0}P.push(p)}
// frase: {a, t:'sem'|'fora', x, y} x,y 0..3, 4=dado
const pos=(p,d,x)=>x===4?d:p[x];
const lit=(f,p,d,st)=>{let v;if(f.t==='sem'){const a=pos(p,d,f.x),b=pos(p,d,f.y);v=a!==b||a===0}else v=pos(p,d,f.x)!==f.a;return st?!v:v};
export function sols(F,{dadoConta=true,max=1e9}={}){const out=[];const n=F.length;
 for(let e=-1;e<n;e++)for(let q=-1-NC;q<n;q++){ if(q>=0&&q===e)continue; const d=q>=0?F[q].a:(-1-q); // -1 mao, -2..: no chao da cela
  for(const p of P){let ok=true;for(let i=0;i<n&&ok;i++){const f=F[i];if(!dadoConta&&(f.x===4||f.y===4)){if(i===q||i===e)ok=false;continue}ok=lit(f,p,d,i===q||i===e)}if(ok){out.push([e,q,p]);if(out.length>=max)return out}}}
 return out}
const rf=a=>{const r=R();if(r<.5)return{a,t:'fora',x:R()*5|0};let x=R()*4|0,y;do{y=R()*5|0}while(y===x);if(y<x)[x,y]=[y,x];return{a,t:'sem',x,y}};
const key=f=>f.t==='sem'?`s${f.x}${f.y}`:`f${f.x}${f.a}`;
const nm=x=>[...X,'D'][x];export const str=f=>`${f.a}:${nm(f.x)}${f.t==='sem'?' sem '+nm(f.y):' fora'}`;
const t0=Date.now();const best=[];
const novo=()=>{const F=[],k=new Set();for(let a=1;a<=NC;a++)for(let j=0;j<POR;j++){let f;do f=rf(a);while(k.has(key(f)));k.add(key(f));F.push(f)}return F};
let F=novo(),c=sols(F,{max:400}).length||500,parado=0,achou=0;
while(Date.now()-t0<SEG*1000){const G=F.map(f=>({...f}));const i=R()*G.length|0;G[i]=rf(G[i].a);if(new Set(G.map(key)).size<G.length)continue;const m=sols(G,{max:c+1}).length;const cc=m||500;
 if(cc<=c||R()<.01){if(cc<c)parado=0;F=G;c=cc}parado++;
 if(c===1){const S=sols(F)[0];
  const nec=F.every((_,i)=>sols(F.filter((__,j)=>j!==i),{max:2}).length>1);
  const semd=sols(F,{dadoConta:false});
  if(nec){achou++;console.log(JSON.stringify({f:F.map(str),dado:S[1]>=0?str(F[S[1]]):S[1],eco:S[0]>=0?str(F[S[0]]):null,p:S[2].join(''),metade:semd.length,certaNaMetade:semd.some(z=>z[0]===S[0]&&z[1]===S[1]&&z[2].join()===S[2].join()),nd:F.filter(f=>f.x===4||f.y===4).length}))}
  F=novo();c=500;parado=0}
 if(parado>1500){F=novo();c=sols(F,{max:400}).length||500;parado=0}}
console.error('achou',achou);
