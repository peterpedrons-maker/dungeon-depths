// protótipo: todas as linguagens x todos os conjuntos de trechos
import { comeca, le, chegam, todos, metros, PASSO } from '/home/user/dungeon-depths/apps/sentenca/src/scene/casacheiaRegra.js';
const VEL=2.5;
const NOS={L:[0,-8],a:[8,-8],p:[0,-6],q:[4,-16],M:[-4,-8],N:[0,-14],O:[8,-16],R:[4,-8],S:[4,-12],T:[4,-14],U:[-4,-14]};
const FX='Lp LR qO qT ML NL NT Oa Ra SR TS UM UN'.split(' ').map(s=>[s[0],s[1]]);
const P={a:[8.0,-6.8],p:[-0.6,-3.0],q:[5.0,-17.0],y:[5.7,-11.6],c:[0,-19.2],0:[-6.2,-18]};
const adj={};for(const k in NOS)adj[k]=[];for(const[a,b]of FX){const m=Math.abs(NOS[a][0]-NOS[b][0])+Math.abs(NOS[a][1]-NOS[b][1]);adj[a].push([b,m/VEL]);adj[b].push([a,m/VEL]);}
export function percorre(pedras,visita){
  const G={a:'a',p:'p',q:'q',y:'y',c:'c'};
  const clona=(E)=>({onde:{...E.onde},lidas:{...E.lidas},andam:E.andam.slice()});
  const go=(E,ac,pend,novos,log)=>{ // ac: acesos {no:t}; pend: luzes [t,no]; novos: nós que acabaram de acender e ainda vão escolher saídas
    while(novos.length){
      const [v,t]=novos[0]; const op=adj[v].filter(([w,l])=>!(w in ac)&&!novos.some(n=>n[0]===w));
      // (um trecho que chegaria depois de outra luz já a caminho não muda nada: não escolher)
      const ut=op.filter(([w,l])=>!pend.some(q=>q[1]===w&&q[0]<=t+l+1e-9));
      const rest=novos.slice(1);
      if(ut.length){ for(let m=0;m<1<<ut.length;m++){ const pp=pend.slice(); ut.forEach(([w,l],i)=>{if(m>>i&1)pp.push([t+l,w]);}); go(clona(E),{...ac},pp,rest.slice(),log); } return; }
      novos=rest;
    }
    const tl=pend.length?Math.min(...pend.map(q=>q[0])):Infinity, tg=E.andam.length?Math.min(...E.andam.map(v=>v.t)):Infinity;
    const t=Math.min(tl,tg); if(t===Infinity) return visita(E,ac,log);
    pend=pend.slice(); 
    const N2=[]; const acende=(l)=>{ if(l in ac) return; ac[l]=t; N2.push([l,t]); };
    let L2=log;
    if(tg<=t+1e-9){ for(const v of chegam(E,t)){ if(!(v.para in E.lidas)){ le(E,pedras,P,v.para,t); L2=L2+v.para; if(v.para in NOS) acende(v.para);} } }
    if(tl<=t+1e-9){ const q=pend.filter(x=>x[0]<=t+1e-9); pend=pend.filter(x=>x[0]>t+1e-9); for(const [,v] of q){ if(v in ac) continue; if(v in P&&!(v in E.lidas)){ le(E,pedras,P,v,t); L2=L2+v; } acende(v);} }
    go(E,ac,pend,N2,L2);
  };
  go(comeca(G),{L:0},[],[['L',0]],'');
}
const perm=(a)=>a.length<2?[a]:a.flatMap((x,i)=>perm([...a.slice(0,i),...a.slice(i+1)]).map(r=>[x,...r]));
const vs=[...new Set(perm((process.argv[2]??'ir,vir,vir,vir').split(',')).map(x=>x.join()))].map(s=>s.split(','));
const vg=(l)=>l; 
const FR=['a','p','q','y'];
function roda(PP,fala){ Object.assign(P,PP); let r=[],tot=0; 
 for(const n of perm(['p','q','y','c'])) for(const v of vs){ const ped={0:['vir','a'],c:['ir','0']}; FR.forEach((f,i)=>ped[f]=[v[i],n[i]]); let ok=0; const o=new Set();
  percorre(ped,(E,ac,log)=>{tot++; if(todos(E,'0')){ok++;o.add(log+' '+['a','p','q'].map(x=>x+(ac[x]??-1).toFixed(1)));}}); if(ok) r.push([v.join(),n.join(),ok,[...o].slice(0,4)]); }
 return [r,tot]; }
const base={a:[8.0,-6.9],p:[-0.9,-5.0],q:[4.9,-17.0],y:[8,-13],c:[1,-17.6],0:[-6.2,-18]};
console.log(JSON.stringify(roda(base)));
let rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
const u=(a,b)=>+(a+(b-a)*rnd()).toFixed(1); const bons=[]; const T0=Date.now();
while(Date.now()-T0<+(process.argv[3]??60)*1000){
 const an=()=>{const t=rnd()*6.283;return[Math.cos(t)*1.05,Math.sin(t)*1.05]};
 const of=(k)=>{const[dx,dz]=an();return[+(NOS[k][0]+dx).toFixed(1),+(NOS[k][1]+dz).toFixed(1)]};
 const PP={a:of('a'),p:of('p'),q:of('q'),y:[u(6,8.2),u(-14,-10)],c:[u(-2.5,2),u(-20.5,-16.2)],0:[-6.2,-18]};
 const [r]=roda(PP); if(r.length!==1) continue; 
 let nota=0; for(let k=0;k<30;k++){ const Q={}; for(const l in PP) Q[l]=[PP[l][0]+(rnd()-.5)*.8,PP[l][1]+(rnd()-.5)*.8]; const [z]=roda(Q); if(z.length===1&&z[0][2]===r[0][2]) nota++; else break; }
 bons.push([nota,r[0],PP]);
}
bons.sort((a,b)=>b[0]-a[0]); console.log(bons.length); for(const b of bons.slice(0,12)) console.log(JSON.stringify(b));
