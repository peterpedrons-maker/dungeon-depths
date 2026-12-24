import {explora,melhor,andarilho} from './m2.mjs';
// celas: E1 (entrada) E2 SM SW NM(porta) NW ; laminas: A: E1-NM,E1-SM,E2-SM ; B: SM-NM, SW-NW ; C: SM-SW ; D: NM-NW ; F: E1-E2
const LIG=[['A','E1','NM'],['A','E1','SM'],['A','E2','SM'],['B','SM','NM'],['B','SW','NW'],['C','SM','SW'],['D','NM','NW'],['F','E1','E2']];
export function sala1({peso=()=>1,espera=true}={}){
 const S0={p:'E1',d:'-',e:'-',o:''}; // o = lamina que espera (o jogador dentro): p='A:E1:NM'
 const key=o=>[o.p,o.d,o.e].join();
 const neg=o=>o.d==='eco'&&o.e!=='-';const scr=(o,x)=>o.d===x||(!neg(o)&&o.e===x);
 const aberta=(o,l)=>scr(o,l);
 const viz=c=>LIG.filter(l=>l[1]===c||l[2]===c);
 const vis=o=>{ // o que se ve (1o toque) da cela, com as laminas abertas deixando ver
  const out=new Set();const f=[];const vai=(c)=>{if(f.includes(c))return;f.push(c);for(const[l,a,b]of viz(c)){if(aberta(o,l)||(o.p.includes(':')&&o.p.startsWith(l)))vai(a===c?b:a);else out.add(l);}if(c==='SW')out.add('W');if(c==='NM')out.add('door');};
  const cs=o.p.includes(':')?o.p.split(':').slice(1):[o.p];cs.forEach(vai);return[...out];};
 const acoes=o=>{const A=[];const p=(n,c,q)=>A.push([n,c,{...o,...q}]);
  if(o.d==='-'){for(const x of vis(o))p('6:'+x,5,{d:x});p('6:lisa/chao',5,{d:'void'});if(o.e!=='-')p('6:eco',5,{d:'eco'});p('peso no chao',5,{d:'P'});}
  else{p('recolhe',2,{d:'-'});p('recolhe+eco',4,{d:'-',e:o.d==='eco'?'void':o.d});}
  if(o.p.includes(':')){const[l,a,b]=o.p.split(':');p('sai '+a,2,{p:a});p('sai '+b,2,{p:b});}
  else{for(const[l,a,b]of viz(o.p))if(aberta(o,l))p('entra '+l,2,{p:espera?`${l}:${a}:${b}`:(a===o.p?b:a)});}
  if(o.p==='NM')A.push(['tentar',10,null]);return A;};
 return{S0,key,acoes,ganha:o=>o.p==='NM'&&scr(o,'W')&&!scr(o,'door')};
}
if(process.argv[1].endsWith('m1.mjs')){
const R=sala1(),N=explora(R),m=melhor(N);console.log(N.length,m,'andarilho min',andarilho(N)/60);
const G=N.filter(x=>R.ganha(x.o)).map(x=>x.o.d+'/'+x.o.e);console.log(new Set(G).size,G.join(' '));
// sem eco
const N2=N.map(n=>({...n,A:n.A.filter(a=>a[0]!=='recolhe+eco')}));console.log('sem eco',melhor(N2));
const R3=sala1({espera:false});console.log('sem espera',melhor(explora(R3)));
// plano ao acaso do mesmo tamanho
let v=new Map([[0,1]]),ganhou=0;for(let k=0;k<m.plano.length;k++){const w=new Map();for(const[i,q]of v){const A=N[i].A;for(const[,,j]of A){const pr=q/A.length;if(j===-1)ganhou+=pr;else w.set(j,(w.get(j)??0)+pr);}}v=w;}console.log('plano ao acaso 1 em',1/ganhou);
}
