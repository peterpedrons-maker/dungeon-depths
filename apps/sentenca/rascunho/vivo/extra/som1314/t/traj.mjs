import { readFileSync, writeFileSync } from 'node:fs';
const A='/home/user/dungeon-depths/apps/sentenca/'; const R=await import(A+'src/scene/escorregaRegra.js'); const C=await import(A+'src/scene/cinzaRegra.js');
const G=JSON.parse(readFileSync('geo.json')); const L=66.3;
const at=s=>{const u=Math.max(0,Math.min(65.99,s)),i=Math.floor(u),f=u-i,a=G[i],b=G[i+1];const d=Math.atan2(Math.sin(b[5]-a[5]),Math.cos(b[5]-a[5]));return{p:[1,2,3].map(k=>a[k]+(b[k]-a[k])*f),curva:a[4]+(b[4]-a[4])*f,giro:a[5]+d*f}};
function corre(q){const e=R.comeca(3.4);const o=[];let t=0,r='vai';while(r==='vai'){r=R.escorrega(e,.03,q(e.s),L,at(e.s).curva,false);t+=.03;const n=at(e.s);const g=at(e.s+.6).giro-at(e.s-.6).giro;const v=Math.atan2(Math.sin(g),Math.cos(g));o.push([+t.toFixed(2),+e.s.toFixed(2),+e.v.toFixed(2),+n.curva.toFixed(2),n.p,+n.giro.toFixed(2),Math.sign(v)])}return o}
const S=JSON.parse(readFileSync(A+'src/scene/rooms/c5cinzafria.ts','utf8').split('\nconst SALA = ')[1].split('; // fim da SALA')[0]);
writeFileSync('traj.json',JSON.stringify({solta:corre(()=>({f:0,s:0})),ev:C.corre(S,S.antes).ev,fim:C.corre(S,S.antes).fim,fog:S.fogueiras,errado:C.corre(S,['n0','n1','n2']).ev}));
console.log(corre(()=>({f:0,s:0})).at(-1), JSON.stringify(C.corre(S,S.antes).ev.map(e=>[e.t,e.faz,e.qual,e.em])));
