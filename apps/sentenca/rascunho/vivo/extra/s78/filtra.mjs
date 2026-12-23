import {passo} from '/home/user/dungeon-depths/apps/sentenca/src/scene/bocaRegra.js';
import fs from 'fs';
const W={A:'antes',D:'depois',P:'porta',_:null};const w=x=>x in W?W[x]:'n'+x;
export function hist(O,T,ini,conta,P=passo){const L=[...O,'antes','depois','porta'];const out={n:0,certas:[],acaso:0,porta:{}};
 const anda=(em,resta,lidas,h,p)=>{const [a,b]=T[em];const v=new Map();for(const x of a?[a]:O)for(const y of b?[b]:L){const r=P(O,resta,em,x,y);if(r.pega&&r.vai&&!lidas.has(r.vai)){const k=r.pega+'>'+r.vai;v.set(k,(v.get(k)??0)+1);}}
 if(!v.size)return void out.n++;let t=0;for(const j of v.values())t+=j;
 for(const [k,j] of v){const [x,y]=k.split('>');const r2=new Set(resta);r2.delete(x);const h2=[...h,[em,x,y,j]];if(y!=='porta'){anda(y,r2,new Set([...lidas,y]),h2,p*j/t);continue;}out.n++;const n=6-r2.size;out.porta[n]=(out.porta[n]??0)+1;if(n===conta){out.certas.push(h2);out.acaso+=p*j/t;}}};
 anda(ini,new Set(O),new Set([ini]),[],1);return out;}
const num=(O,resta,em,a,b)=>{const r=passo(O,resta,em,a,b);if(!r.pega||!['antes','depois'].includes(b))return r;const n='n'+(+em[1]+(b==='antes'?-1:1));return{pega:r.pega,vai:resta.has(n)&&n!==a?n:null};};
const seen=new Set(),res=[];
for(const f of ['d21.txt','d22.txt','d23.txt'])for(const l of fs.readFileSync(f,'utf8').split('\n')){const m=l.match(/ini (\d).*ord (\d+) F (.*?)  SOL/);if(!m||seen.has(m[0].slice(m[0].indexOf('ord'))))continue;seen.add(m[0].slice(m[0].indexOf('ord')));
 const O=[...m[2]].map(x=>'n'+x),T={};for(const q of m[3].trim().split(' ')){const z=q.match(/(\d):(.)>(.)/);T['n'+z[1]]=[w(z[2]),w(z[3])];}
 const ini='n'+m[1];const r=hist(O,T,ini,5);if(r.certas.length!==1)continue;if(hist(O,T,ini,5,num).certas.length)continue;
 // necessidade
 let nec=true;for(const n of O)for(const k of [0,1])if(T[n][k]){const T2={...T,[n]:T[n].map((x,i)=>i===k?null:x)};if(hist(O,T2,ini,5).certas.length<2)nec=false;}if(!nec)continue;
 const s=r.certas[0];const adj=s.filter(([a,,v])=>['antes','depois'].includes(T[a][1])&&v!=='porta');
 const emOrdem=O.filter((x,i)=>i&&Math.abs(+x[1]-+O[i-1][1])===1).length;
 // jeitos de ver: IR a casa com numero vs direcao
 res.push({n:r.n,p:Math.round(1/r.acaso),porta:r.porta,O:O.join(' '),F:m[3],ini,s:s.map(x=>x.join('')).join(' '),emOrdem});}
res.sort((a,b)=>b.n*Math.min(1,b.p/3000)-a.n*Math.min(1,a.p/3000));
console.log(res.length);for(const r of res.slice(0,14))console.log(JSON.stringify(r));
