// procura o começo e as alturas: distância mínima em trocas
import {LUGARES,troca} from '/home/user/dungeon-depths/apps/sentenca/src/scene/espelhoRegra.js';
// estado → chave; BFS a partir do alvo (as trocas são involuções)
export function dist(alvo){
 const L=LUGARES, pares=[];for(let i=0;i<7;i++)for(let j=i+1;j<7;j++)if(!(i===5&&j===6))pares.push([i,j]);
 // vetor: 7 em cima (y=-1), 7 embaixo (x=-1)
 const v0=[...L.map(l=>alvo.cima[l]??9),...L.map(l=>alvo.baixo[l]??9)];
 const D=new Map([[v0.join(''),0]]);let F=[v0];let d=0;
 while(F.length){d++;const G=[];for(const v of F)for(const [i,j] of pares){const w=v.slice();for(const o of [0,7])if(w[o+i]!==9&&w[o+j]!==9){const t=w[o+i];w[o+i]=w[o+j];w[o+j]=t;}
  const k=w.join('');if(!D.has(k)){D.set(k,d);G.push(w);}}F=G;}
 return D;}
if(process.argv[1].endsWith('bfs15.mjs')){
 const A=[4,1,5,2,0],B=[0,5,3,1,4];
 const mk=(a,x,b,y)=>({cima:{...a,x,y:null},baixo:{...b,x:null,y}});
 const D=dist(mk(A,3,B,2));const h={};for(const d of D.values())h[d]=(h[d]??0)+1;console.log(D.size,h);
 // começos: as duas linhas iguais, menos num lugar: em cima 3, embaixo 2; x=2 em cima; y=3 embaixo
 const perms=(a)=>a.length?a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p])):[[]];
 const out=[];for(const p of perms([0,1,3,4,5])){const q=p.map(n=>n===3?2:n);out.push([D.get([...p,2,9,...q,9,3].join('')),p.join('')]);}
 out.sort((a,b)=>b[0]-a[0]);console.log(out.filter(x=>x[0]===7).slice(0,40).map(x=>x.join(':')).join(' '));
}
