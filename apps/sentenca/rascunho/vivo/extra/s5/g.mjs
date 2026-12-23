import { cai, certa, manda } from '/home/user/dungeon-depths/apps/sentenca/src/scene/torreRegra.js';
import { lerSala, dados } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const { SALA:S } = lerSala('c5ferrovelho'); const CS=S.calhas, BS=S.bolas;
function* perms(a){ if(a.length<2) return yield a; for(let i=0;i<a.length;i++) for(const p of perms([...a.slice(0,i),...a.slice(i+1)])) yield [a[i],...p]; }
const T=[...perms(CS.map(c=>c.id))];
for (const c of CS) for (const v of [0,1,2]) if (v!==c.vao){ const cs=CS.map(x=>x===c?{...x,vao:v}:x); const s=T.filter(o=>certa(cs,o,BS)); console.log(c.id,c.vao,'->',v,s.length,s.slice(0,3).map(o=>o.join('')).join()); }
const combos=[[0,0,0],[1,0,0],[0,2,0],[0,0,1],[1,2,0],[1,0,1],[0,2,1],[1,1,1],[2,2,2]];
for(const [b,d,f] of combos){const m={b,d,f};const cs=CS.map(x=>x.id in m?{...x,vao:m[x.id]}:x);console.log('b,d,f',b,d,f,T.filter(o=>certa(cs,o,BS)).map(o=>o.join('')).join())}
// ladeira no espaço das ordens alcançáveis
const COM=CS.filter(c=>c.n).map(c=>c.id); const F=COM.flatMap(s=>COM.filter(r=>r!==s).flatMap(r=>['acima','abaixo'].map(p=>[s,p,r])));
const D=new Map([[S.comeco.join(''),0]]); let b=[S.comeco];
for(let d=1;d<=4;d++){const n=[];for(const o of b)for(const f of F){const q=manda(o,...f);if(q&&!D.has(q.join(''))){D.set(q.join(''),d);n.push(q)}}b=n}
const boas=o=>BS.filter(x=>cai(CS,o,x).col===x.taca).length; const A=[...D.keys()].map(k=>[...k]);
const nota=new Map(A.map(o=>[o.join(''),boas(o)])); const viz=new Map(A.map(o=>[o.join(''),[...new Set(F.map(f=>manda(o,...f)?.join('')).filter(q=>q&&D.has(q)))]]));
const r=dados(7); const pick=a=>a[Math.floor(r()*a.length)];
for(const paciencia of [10,20,40,1e9]) for (const mem of [0,1]){ const ts=[]; for(let v=0;v<2000;v++){ let at=S.comeco.join(''),n=1,p=0; const vis=new Set([at]); while(nota.get(at)<3&&n<20000){ let c=viz.get(at); if(mem)c=c.filter(q=>!vis.has(q)); if(!c.length||p>paciencia){at=pick([...D.keys()].filter(q=>!mem||!vis.has(q)));vis.add(at);n++;p=0;continue} const q=pick(c); vis.add(q); n++; if(nota.get(q)>=nota.get(at)){p=nota.get(q)>nota.get(at)?0:p+1;at=q}else p++; } ts.push(n)} ts.sort((a,b)=>a-b); console.log('paciencia',paciencia,'memoria',mem,'p5',ts[100],'mediana',ts[1000]); }
console.log('dist hist', [0,1,2,3,4].map(d=>[...D.values()].filter(x=>x===d).length));
