import {readFileSync} from 'node:fs';
const L=Object.values(JSON.parse(readFileSync('src/story/lexicon.json')));
const E=[[4,2],[4,8],[6,4],[5,8],[5,1],[6,7],[7,4],[3,0],[7,8],[3,7],[4,0],[1,0]];
const paths=[];const go=p=>{if(p.length>1)paths.push(p);for(const [a,b] of E)if(a===p.at(-1))go([...p,b]);};for(let i=0;i<9;i++)go([i]);
const k=(a,b)=>a<b?a+'-'+b:b+'-'+a;
const es=p=>p.slice(1).map((b,i)=>k(p[i],b));
const all=new Set(E.map(e=>k(...e)));
// linhas do léxico quebradas em passos (0-2 = 0-1,1-2; 0-8=0-4,4-8...)
const mid=(a,b)=>{const m=(a+b)/2;return Number.isInteger(m)&&Math.abs((a%3)-(b%3))%2===0&&Math.abs((a/3|0)-(b/3|0))%2===0?m:null};
for(const w of L){const ln=w.g?.l??[];if(!ln.length)continue;const s=new Set();for(const [a,b] of ln){const m=mid(a,b);if(m!==null){s.add(k(a,m));s.add(k(m,b))}else s.add(k(a,b))}
 const inn=[...s].every(x=>all.has(x));
 if(!inn)continue;const ok=paths.filter(p=>es(p).every(x=>s.has(x)));let n=0,ex='';for(let i=0;i<ok.length;i++)for(let j=i;j<ok.length;j++){const u=new Set([...es(ok[i]),...es(ok[j])]);if(u.size===s.size){n++;ex+=' '+ok[i].join('>')+'+'+ok[j].join('>')}}
 console.log(w.id,w.cap,w.fam,JSON.stringify(w.g),'pares',n,ex.slice(0,200));}
