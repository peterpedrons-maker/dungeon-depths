// protótipo da s2
export function sala(op={}){
 const {esperaCoisa=true,esperaGente=true,vêDeT=[],dec=2,rotulos=true,ltBloq=false}=op;
 const S0={s:'Q1',b:'Q2',p:'S',d:'-',e:'-',L:0,Q2:0};
 const key=o=>`${o.s},${o.b},${o.p},${o.d},${o.e},${o.L},${o.Q2}`;
 const negado=o=>o.d==='6:eco'&&o.e!=='-';
 const scr=(o,x)=>o.d==='6:'+x||(!negado(o)&&o.e==='6:'+x);
 const p1=o=>(o.d==='2:p1'||(!negado(o)&&o.e==='2:p1'))&&!scr(o,'n1');
 const assenta=o=>{o={...o};
  for(let i=0;i<9;i++){const a=key(o);
   const oc=(esperaCoisa&&(o.s==='gap'||o.b==='gap'))||(esperaGente&&o.p==='T');
   o.L=scr(o,'L')||(o.L&&oc)?1:0;
   const q1=scr(o,'Q1'); 
   const dir=p1(o)?'Lt':'p2';
   if(o.b==='Q2'&&scr(o,'Q2')) o.b=o.s==='Q1'?'sQ':'Q1';
   if(q1){ if(o.s==='Q1'){o.s=dir; if(o.b==='sQ')o.b=dir;} else if(o.b==='Q1') o.b=dir; }
   if(o.L){ if(o.s==='Lt')o.s='gap'; if(o.b==='Lt')o.b='gap'; }
   if(key(o)===a)break;}
  return o;};
 const alvos6S=['L','Q1','Q2','W3','x',...(rotulos?['n1','n2','n3']:[])];
 const T={L:5,Q1:6,Q2:6,W3:6,x:6,n1:6,n2:6,n3:6,eco:6};
 function acoes(o){const A=[];const p=(n,c,q)=>A.push([n,c,assenta({...o,...q})]);
  if(o.d==='-'){
   const v=o.p==='S'?alvos6S:o.p==='N'?['L','x']:vêDeT;
   for(const x of v){ if(x==='x'){for(let i=0;i<dec;i++)p('6:x',T.x,{d:'6:x'});continue;} if(x==='p1')continue; if(x==='L'&&o.L)continue; p('6:'+x,T[x],{d:'6:'+x});}
   if((o.p==='S'||vêDeT.includes('p1')&&o.p==='T'))p('2:p1',6,{d:'2:p1'});
   if(o.e!=='-'&&(o.e==='2:p1'?o.p==='S':o.e==='6:x'||o.e==='6:L'||o.p==='S'))p('6:eco',6,{d:'6:eco'});
  } else { p('recolhe',2,{d:'-'}); p('recolhe+eco',4,{d:'-',e:o.d==='6:eco'?'6:void':o.d}); }
  if(o.L){ if(o.p==='S')p('entra T',2,{p:'T'}); if(o.p==='N')p('entra T',2,{p:'T'}); }
  if(o.p==='T'){p('T>S',2,{p:'S'});p('T>N',2,{p:'N'});}
  if(o.p==='N')A.push(['tentar',12,null]);
  return A;}
 const ganha=o=>o.p==='N'&&p1(o)&&o.b==='p2'&&!scr(o,'n2')&&scr(o,'W3')&&!scr(o,'n3');
 return {S0:assenta(S0),key,acoes,ganha,p1,scr};
}
export function explora(R){const {S0,key,acoes,ganha}=R;const M=new Map([[key(S0),{o:S0,g:0,de:null}]]);const fila=[S0];
 // Dijkstra simples
 const N=[];const idx=new Map();const q=[[key(S0),S0]];idx.set(key(S0),0);N.push({o:S0,A:null});
 for(let i=0;i<N.length;i++){N[i].A=acoes(N[i].o).map(([n,c,p])=>{if(!p)return[n,c,ganha(N[i].o)?-1:0];const k=key(p);if(!idx.has(k)){idx.set(k,N.length);N.push({o:p});}return[n,c,idx.get(k)];});}
 return N;}
export function melhor(N){const D=N.map(()=>Infinity),P=[];D[0]=0;const s=new Set([0]);let fim=null;while(s.size){let u=-1;for(const x of s)if(u<0||D[x]<D[u])u=x;s.delete(u);for(const[n,c,v]of N[u].A){if(v===-1){if(!fim||D[u]+c<fim.c)fim={c:D[u]+c,u};continue;}if(D[u]+c<D[v]-1e-9){D[v]=D[u]+c;P[v]=[u,n];s.add(v);}}}
 if(!fim)return null;const pl=['tentar'];for(let u=fim.u;u;u=P[u][0])pl.unshift(P[u][1]);return{t:fim.c,plano:pl};}
export function andarilho(N,peso=()=>1){// custo esperado por Gauss-Seidel
 const E=new Float64Array(N.length);for(let it=0;it<200000;it++){let d=0;for(let i=N.length-1;i>=0;i--){let W=0,x=0,self=0;for(const[n,c,v]of N[i].A){const w=peso(n,N[i].o);if(!w)continue;W+=w;x+=w*c;if(v===i)self+=w;else if(v>=0)x+=w*E[v];}
  const y=x/(W-self);d=Math.max(d,Math.abs(y-E[i])/(1+y));E[i]=y;}if(d<1e-7)break;}return E[0];}
if(process.argv[1].endsWith('m2.mjs')){
 for(const [n,o] of [['base',{}],['sem espera de coisa',{esperaCoisa:false}],['T vê W3',{vêDeT:['W3']}],['T vê p1',{vêDeT:['p1']}],['sem espera de gente',{esperaGente:false}]]){
  const R=sala(o),N=explora(R),m=melhor(N);console.log(n,N.length,'estados;',m?`${m.t}s ${m.plano.length} passos: ${m.plano.join(' | ')}`:'SEM SOLUÇÃO');
  const g=N.filter(x=>R.ganha(x.o)).map(x=>JSON.stringify(x.o));console.log('  finais',new Set(g).size,g.slice(0,6).join('\n   '));
  if(m)console.log('  andarilho',(andarilho(N)/60).toFixed(1),'min');
 }
}
