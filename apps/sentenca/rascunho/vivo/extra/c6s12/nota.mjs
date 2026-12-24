import fs from 'node:fs';
const NC=3,NX=4,D=4;const P=[];for(let i=0;i<81;i++){let k=i;const p=[];for(let j=0;j<4;j++){p.push(k%3+1);k=k/3|0}P.push(p)}
const ix={M:0,C:1,G:2,E:3,D:4};
const parse=s=>{const c=s.endsWith('!');s=s.replace('!','');const a=+s[0];const r=s.slice(2);if(r.includes('fora'))return{a,t:'f',x:ix[r[0]],c};return{a,t:r[1]==='/'?'s':'c',x:ix[r[0]],y:ix[r[2]],c}};
const pos=(p,d,x)=>x===D?d:p[x];
const lit=(f,p,d,st)=>{let v;if(f.t==='f')v=pos(p,d,f.x)!==f.a;else{const a=pos(p,d,f.x),b=pos(p,d,f.y);v=a!==b||a===0;if(f.t==='c')v=!v}return st?!v:v};
const pcs=n=>{let c=0;while(n){n&=n-1;c++}return c};
const masks=[...Array(512).keys()].sort((a,b)=>pcs(a)-pcs(b));
const seen=new Set(),out=[];
for(const file of process.argv.slice(2))for(const l of fs.readFileSync(file,'utf8').trim().split('\n')){if(!l)continue;const o=JSON.parse(l);if(o.nec!=='9/9'||seen.has(o.f))continue;seen.add(o.f);
 const F=o.f.split(' | ').map(parse);const conf=F.filter(f=>f.c).length;if(conf>5)continue;
 const coms=F.filter(f=>f.t==='c');if(F.some(f=>f.t==='s'&&coms.some(c=>c.x===f.x&&c.y===f.y)))continue;
 const nf=[0,1,2,3].some(x=>F.filter(f=>f.t==='f'&&f.x===x).length===3);if(nf)continue;
 if(F.filter(f=>f.t==='s').length<2||F.filter(f=>f.t==='f').length<2)continue;
 // refutar cada (e,q): o menor conjunto de frases impossivel
 let soma=0,mx=0,n=0,simples=0;const dist=[];
 for(let q=-4;q<9;q++){if(q>=0&&F[q].c)continue;for(let e=-1;e<9;e++){if(e>=0&&(F[e].c||e===q))continue;const d=q>=0?F[q].a:-1-q;
  const falsas=P.map(p=>F.reduce((m,f,i)=>m|(lit(f,p,d,i===q||i===e)?0:1<<i),0));if(falsas.includes(0))continue;
  const core=pcs(masks.find(m=>falsas.every(x=>x&m)));n++;soma+=core;mx=Math.max(mx,core);if(core<=2)simples++;if(q>=0&&e>=0)dist.push(core)}}
 // meia: o dado não é coisa (as frases com DADO valem sempre; riscar uma delas não ajuda)
 const S=o;const media=soma/n;
 out.push({media:+media.toFixed(2),mx,simples:simples/n,conf,semOdado:o.semOdado,nd:o.nd,f:o.f,risca:o.risca,eco:o.eco,p:o.p,d2:(dist.reduce((a,b)=>a+b,0)/dist.length).toFixed(2)})}
const m=+(process.env.M||12);const g=out.filter(o=>o.semOdado>=m).sort((a,b)=>b.d2-a.d2);console.log(out.length,g.length);for(const o of g.slice(0,14))console.log(o.d2,o.media,o.mx,"conf",o.conf,"meia",o.semOdado,"nd",o.nd,"|",o.f,"|| dado",o.risca,"eco",o.eco,o.p);
