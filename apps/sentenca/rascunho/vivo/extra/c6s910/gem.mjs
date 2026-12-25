import { lerSala6 } from '/home/user/dungeon-depths/apps/sentenca/tools/nao_modelo.mjs';
import { escuro } from '/home/user/dungeon-depths/apps/sentenca/src/scene/sombraRegra.js';
const S=lerSala6('c6vistacansada');const P=S.patamar.rect,D=S.patamar.degraus,dp=(D.xLow-P[2])/D.n;const FIX=[P,[P[2],P[1],P[2]+2*dp,P[3]]];
const LAM=S.laminas.map(l=>l.eixo==='x'?[l.c-.07,l.de,l.c+.07,l.ate]:[l.de,l.c-.07,l.ate,l.c+.07]);
const alvo=['v1','v2','f1','f2','f3','f4','frio'];const larg=3.3*S.c12.passo;
S.c12.grupos.forEach((g,gi)=>{const out=[];
for(let i=0;i<S.biombos[0].paradas.length;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)for(const c of[false,true]){const rs=[[],...alvo.map(a=>[a]),...alvo.flatMap((a,x)=>alvo.slice(x+1).map(b=>[a,b]))];for(const r of rs){if(!c&&r.includes('frio'))continue;
 const L={fogos:S.fogos.filter(f=>(f.aceso||c)&&!r.includes(f.id)).map(f=>f.p),caixas:[...FIX,...LAM.filter((_,n)=>!r.includes(S.laminas[n].id)),...[i,j,k].map((v,n)=>S.biombos[n].paradas[v])],corpo:null};
 if(escuro(L,7.93,g.z,larg)===1)out.push(`${[i,j,k].map(v=>v+1).join('-')}${c?' frio':''} ${r.join('+')}`)}}
console.log(gi+1,g.w,g.z,out.length,out.join(' | '))});
console.log(JSON.stringify(S.biombos.map(b=>[b.comeca,b.paradas.length])));
