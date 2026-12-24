import {sala,explora,melhor,andarilho} from './m2.mjs';
const R=sala(),N=explora(R),m=melhor(N);
const f=(n,o)=>(/6:(x|n\d|eco)/.test(n)?0:n==='tentar'?(R.p1(o)+(o.b==='p2')+R.scr(o,'W3')>=2?1:0.05):1);
console.log('meio pensador',andarilho(N,f)/3600,'h');
const f2=(n,o)=>(/6:(x|n\d|eco)/.test(n)?0:n==='tentar'?(R.p1(o)&&(o.b==='p2')&&R.scr(o,'W3')?1:(o.b!=='Q2'&&o.b!=='p2'?.5:.02)):1);
console.log('le a porta',andarilho(N,f2)/3600,'h');
let v=new Map([[0,1]]),g=0;for(let k=0;k<m.plano.length;k++){const w=new Map();for(const[i,q]of v){const A=N[i].A;for(const[,,j]of A){const pr=q/A.length;if(j===-1)g+=pr;else w.set(j,(w.get(j)??0)+pr);}}v=w;}console.log('1 em',1/g);
