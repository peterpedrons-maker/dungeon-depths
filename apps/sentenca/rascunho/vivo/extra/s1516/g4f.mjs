import {CANALETAS,fogo,folga} from '/home/user/dungeon-depths/apps/sentenca/src/scene/calhasRegra.js';
const adj=Array.from({length:9},()=>[]);for(const [a,b] of CANALETAS){adj[a].push(b);adj[b].push(a);}
const seen=new Map();
const go=(p,M)=>{for(let x=0;x<9;x++){const t=fogo(p,x);if(t.every(q=>q<Infinity)&&folga(t)>-.6){const us=[];for(let k=0;k+1<p.length;k++)us.push(p[k]+'>'+p[k+1]);
 const k=x+'|'+t.map(q=>q.toFixed(2)).join(' ');if(!seen.has(k))seen.set(k,[p.join('>'),folga(t).toFixed(2),1,p.length]);else seen.get(k)[2]++;}}if(p.length<M)for(const b of adj[p.at(-1)])go([...p,b],M);};
for(let i=0;i<9;i++)go([i],8);
for(const [k,v] of [...seen].sort((a,b)=>b[1][1]-a[1][1]))console.log(k,v.join('  '));
