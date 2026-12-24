import {CANALETAS,calha,fogo,folga,todos} from '/home/user/dungeon-depths/apps/sentenca/src/scene/calhasRegra.js';
const adj=Array.from({length:9},()=>[]);for(const [a,b] of CANALETAS){adj[a].push(b);adj[b].push(a);console.log(a,b,(calha(a,b).m/2.5).toFixed(2),(calha(b,a).m/2.5).toFixed(2));}
const MAX=+process.argv[2]||7;let n=0,al=0;const sol=[];
const go=p=>{if(p.length>1)for(const x of p){n++;const t=fogo(p,x);if(t.every(q=>q<Infinity)){al++;if(folga(t)>-0.6)sol.push([p.join('>'),x,folga(t).toFixed(2),t.map(q=>q.toFixed(1)).join(' ')]);}}if(p.length<MAX)for(const b of adj[p.at(-1)])go([...p,b]);};
for(let i=0;i<9;i++)go([i]);console.log(n,al,sol.length);for(const s of sol.slice(0,40))console.log(s.join('  '));
