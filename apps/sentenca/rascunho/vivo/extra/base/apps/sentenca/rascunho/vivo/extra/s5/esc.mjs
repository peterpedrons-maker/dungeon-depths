import fs from 'node:fs';
let src=fs.readFileSync('ded.mjs','utf8').replace(/console\.log\(out\.length[\s\S]*/,'');
fs.writeFileSync('ded2.mjs',src+`
const full=out.filter(o=>o.n===21);
for(const o of full){const l=o.l;const m=l.match(/hops(\\d)(\\d)(\\d) rotas(\\d+),(\\d+),(\\d+) \\S+ e(\\d)(\\d)(\\d) x(\\d)(\\d)(\\d) ordem (.*)/);const h=m.slice(1,4).map(Number),e=m.slice(7,10).map(Number),x=m.slice(10,13).map(Number);
 const c=m[13].split(' ').map(s=>({a:+s[0],b:+s[2],t:'CEL'.indexOf(s[3])}));
 const mn=[9,9,9];let ign=0,dois=0,direto=0;for(const p of P){let ig=0,k=0;for(let s=0;s<3;s++){let z=e[s],hh=0,y=e[s];for(const i of p){const w=F(c[i],s,z);if(w!==z)hh++;z=w;y=F(c[i],2,y)}if(z===x[s]){k++;if(hh<mn[s])mn[s]=hh}if(y===x[s])ig++}if(ig===3)ign++;if(k>=2)dois++}
 const t=[0,1,2].map(k=>c.filter(q=>q.t===k).length);
 o.s={ex:h.reduce((a,b)=>a+b,0)-mn[0]-mn[1]-mn[2],mn,ign,dois,t};}
full.sort((a,b)=>b.s.ex-a.s.ex||b.rounds-a.rounds);
for(const o of full.filter(o=>o.rounds>=4&&Math.min(...o.s.t)>=1&&o.s.t[0]<=4&&Math.max(...o.s.mn)<=2&&o.s.ex>=5).slice(0,40))console.log('ex'+o.s.ex,'min'+o.s.mn.join(''),'ign'+o.s.ign,'dois'+o.s.dois,'t'+o.s.t.join(''),'r'+o.rounds,o.log,o.l.slice(6));
console.log(full.length)`);
