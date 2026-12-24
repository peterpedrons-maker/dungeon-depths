import {readFileSync} from 'node:fs';
const L=JSON.parse(readFileSync(process.argv[2]));
const arr=Array.isArray(L)?L:(L.words??L.glyphs??L);
const E=[[4,2],[4,8],[6,4],[5,8],[5,1],[6,7],[7,4],[3,0],[7,8],[3,7],[4,0],[1,0]];
const has=(a,b)=>E.some(e=>e[0]===a&&e[1]===b);
const ent=Object.entries(arr);
console.log(ent.length, JSON.stringify(ent[0]).slice(0,300)); 
const g=ent.find(([k,v])=>k==='seguir'||v.id==='seguir'); console.log(JSON.stringify(g));
const paths=[];const go=(p)=>{if(p.length>1)paths.push(p);for(const [a,b] of E)if(a===p.at(-1))go([...p,b]);};
for(let i=0;i<9;i++)go([i]);console.log('descidas',paths.length);
const key=(s)=>s.map(([a,b])=>a<b?a+'-'+b:b+'-'+a).sort().join(' ');
const m=new Map(paths.map(p=>[key(p.slice(1).map((b,i)=>[p[i],b])),p]));
for(const [k,v] of ent){const ln=v.lines??v.strokes??v.l;if(ln&&ln.length&&ln.every(x=>Array.isArray(x)&&x.length===2)){const q=m.get(key(ln));if(q)console.log(v.id??k,q.join('>'));}}
