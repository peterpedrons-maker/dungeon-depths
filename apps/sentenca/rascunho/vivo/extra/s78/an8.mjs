import {empurra,abriu,DIRS} from '/home/user/dungeon-depths/apps/sentenca/src/scene/licencaRegra.js';
const op={L:'O',O:'L',N:'S',S:'N'};
export function monta(s,b,p){const q=i=>[i%7,Math.floor(i/7)];const T={W:7,H:8,porta:[4,0],pilares:[[6,0],[6,1],...p.map(q)]};
 const E=[...s.map((x,i)=>({id:'abcdef'[i],tipo:'leve',c:q(x)[0],r:q(x)[1]})),...b.map((x,i)=>({id:'G'+(i||''),tipo:'grande',c:q(x)[0],r:q(x)[1]})),{id:'P',tipo:'porta',c:4,r:0}];return{T,E};}
export function regiao(T,E,de){const occ=new Set([...T.pilares.map(p=>p.join()),...E.map(p=>p.c+','+p.r)]);const v=new Set();const f=[];const poe=(c,r)=>{const k=c<0||c>=T.W||r>=T.H?'fora':c+','+r;if(r<0||v.has(k)||occ.has(k))return;v.add(k);if(k==='fora'){for(let c=0;c<T.W;c++)poe(c,T.H-1);for(let r=0;r<T.H;r++){poe(0,r);poe(T.W-1,r);}}else f.push([c,r]);};
 poe(...de);while(f.length){const[c,r]=f.pop();for(const[a,b]of Object.values(DIRS))poe(c+a,r+b);}return v;}
const chave=(E,v)=>E.map(p=>p.tipo+p.c+','+p.r).sort().join(';')+'|'+(v.has('fora')?'fora':[...v].sort()[0]);
export function mapa(T,E0,mao=empurra,max=2e5){const nos=[{E:E0,v:regiao(T,E0,[-1,3]),d:0,pai:-1,m:null,s:[]}];const ix=new Map([[chave(E0,nos[0].v),0]]);let fins=0,dep=0;const finais=[];
 for(let h=0;h<nos.length&&nos.length<max;h++){const n=nos[h];n.E.forEach((p,i)=>{if(p.tipo!=='leve')return;for(const d in DIRS){const[a,b]=DIRS[d];const[c,r]=[p.c-a,p.r-b];if(r<0)continue;const k=c<0||c>=T.W||r>=T.H?'fora':c+','+r;if(!n.v.has(k))continue;const E=n.E.slice();const mv=mao(T,E,i,d);if(!mv.length)continue;const v=regiao(T,E,[c,r]);
   const fim=abriu(T,E)&&v.has(T.porta.join());if(fim){n.s.push(-1);if(!dep)dep=n.d+1;if(n.d+1===dep){fins++;finais.push([h,p.id+d,mv]);}continue;}
   const ky=chave(E,v);let j=ix.get(ky);if(j===undefined){j=nos.length;ix.set(ky,j);nos.push({E,v,d:n.d+1,pai:h,m:p.id+d,mv,s:[]});}n.s.push(j);}});}
 return{nos,dep,fins,finais};}
const op1=process.argv[2]&&JSON.parse(process.argv[2]);
if(op1){for(const[s,b,p]of op1){const{T,E}=monta(s,b,p);for(let r=7;r>=0;r--){let l='';for(let c=0;c<7;c++){const e=E.find(q=>q.c===c&&q.r===r);l+=e?(e.id+' ').slice(0,2):T.pilares.some(q=>q[0]===c&&q[1]===r)?'# ':'. ';}console.log(l);}
 const R=mapa(T,E);console.log('dep',R.dep,'fins',R.fins,'estados',R.nos.length);for(const[h,m,mv]of R.finais.slice(0,2)){const c=[m];let z=h;while(z>0){c.unshift(R.nos[z].m);z=R.nos[z].pai;}console.log(c.join(' '));}
 // andarilho: empurra ao acaso; recomeça se não há saída ou depois de 40
 let tot=0,ac=0,s1=12345;const rnd=()=>((s1=(s1*48271)%2147483647)/2147483647);const K=3e6;let em=0,n=0;for(let k=0;k<K;k++){const s=R.nos[em].s;tot++;if(!s.length){em=0;n=0;continue;}const j=s[Math.floor(rnd()*s.length)];n++;if(j===-1){ac++;em=0;n=0;}else if(n>=40){em=0;n=0;}else em=j;}
 console.log('andarilho: um acerto a cada',Math.round(tot/ac),'empurrões;','sem saída',R.nos.filter(n=>!n.s.length).length);
 // vivos: de quantos ainda se resolve
 const viv=new Uint8Array(R.nos.length);const rev=R.nos.map(()=>[]);const f=[];R.nos.forEach((n,i)=>{for(const j of n.s)j<0?(viv[i]||f.push(i),viv[i]=1):rev[j].push(i);});while(f.length){const i=f.pop();for(const j of rev[i])if(!viv[j]){viv[j]=1;f.push(j);}}
 console.log('ainda têm solução',viv.reduce((a,b)=>a+b,0));}}
