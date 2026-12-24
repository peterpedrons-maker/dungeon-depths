import {CANALETAS,calha,fogo,folga,todos,QUEIMA} from '/home/user/dungeon-depths/apps/sentenca/src/scene/calhasRegra.js';
const adj=Array.from({length:9},()=>[]);for(const [a,b] of CANALETAS){adj[a].push(b);adj[b].push(a);}
const ok=t=>t.every(q=>q<Infinity)&&folga(t)>0;
for(const M of [7,8,9]){let n=0,s=0,cov=0,covOk=0;const W=[];let near=0;const ix={};
const go=p=>{if(p.length===M){W.push(p);let any=0;for(let x=0;x<9;x++){n++;const t=fogo(p,x);const f=t.every(q=>q<Infinity)?folga(t):-9;if(f>0){s++;any=1;ix[x]=(ix[x]||0)+1}else if(f>-.8)near++;}
 if([3,5,6].every(q=>p.includes(q))){cov++;covOk+=any;}return;}for(const b of adj[p.at(-1)])go([...p,b]);};
for(let i=0;i<9;i++)go([i]);console.log(M,'casos',n,'soluções',s,'1 em',(n/s).toFixed(0),'quase',near,'rastros que tocam 3,5,6:',cov,'com solução',covOk,'ignição',JSON.stringify(ix));}
// quem compara: muda a cauda/uma parada ou a ignição, fica com o maior número aceso junto
const junto=t=>{let m=0;for(const e of t)if(e<Infinity){let k=0;t.forEach((q,i)=>{if(q<=e+1e-6&&e<q+QUEIMA[i])k++});m=Math.max(m,k)}return m};
const R=()=>Math.random();const pick=a=>a[(R()*a.length)|0];
const walk=n=>{const p=[(R()*9)|0];while(p.length<n)p.push(pick(adj[p.at(-1)]));return p};
const mut=([p,x])=>{if(R()<.35)return [p,(R()*9)|0];let q=[...p];if(R()<.5)q.reverse();const c=1+((R()*(q.length-1))|0);q=q.slice(0,c);const L=3+((R()*6)|0);while(q.length<L)q.push(pick(adj[q.at(-1)]));return [q,x]};
for(const pac of [15,40,120]){const r=[];for(let k=0;k<400;k++){let n=0;for(;;){let s=[walk(3+((R()*6)|0)),(R()*9)|0];n++;let v=junto(fogo(...s));let done=ok(fogo(...s));for(let mal=0;mal<pac&&!done;mal++){const u=mut(s);n++;const t=fogo(...u);if(ok(t)){done=1;break}const w=junto(t);if(w>=v){if(w>v)mal=0;s=u;v=w}}if(done)break}r.push(n)}r.sort((a,b)=>a-b);const m=r.reduce((a,b)=>a+b)/r.length;console.log('compara',pac,m.toFixed(0),'tentativas',(m*65/3600).toFixed(1)+'h','5%',r[20]);}
