// protótipo: todas as linguagens x todos os conjuntos de trechos
import { comeca, le, chegam, todos, metros, PASSO } from '/home/user/dungeon-depths/apps/sentenca/src/scene/casacheiaRegra.js';
const VEL=2.5;
const NOS={L:[-2,-8],a:[4,-8],b:[6,-4],d:[-2,-4],M:[-4,-10],N:[0,-10],O:[4,-4],p:[6,-12],Q:[-4,-8],R:[0,-8],S:[0,-12]};
const FX='Ld LR aO dO MN MQ NR Ob pb QL Ra SN Sp'.split(' ').map(s=>[s[0],s[1]]);
const P={a:[3.4,-9.0],b:[5.4,-2.9],c:[8.0,-11.9],d:[-3.2,-3.5],e:[-1.8,-20.2],0:[-6.2,-18]};
const adj={};for(const k in NOS)adj[k]=[];for(const[a,b]of FX){const m=Math.abs(NOS[a][0]-NOS[b][0])+Math.abs(NOS[a][1]-NOS[b][1]);adj[a].push([b,m/VEL]);adj[b].push([a,m/VEL]);}
export function percorre(pedras,visita){
  const G={a:'a',b:'b',c:'c',d:'d',e:'e'};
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
const vs=[...new Set(perm(['ir','ir','vir','vir']).map(x=>x.join()))].map(s=>s.split(','));
let tot=0; const fim={}; const dist=new Set(); let t0=Date.now();
for(const n of perm(['b','c','e','0'])) for(const v of vs){
  const ped={0:['vir','a'],c:['ir','d'],a:[v[0],n[0]],b:[v[1],n[1]],d:[v[2],n[2]],e:[v[3],n[3]]};
  let k=0,ok=0; const hs=new Set(), oks=new Set();
  percorre(ped,(E,ac,log)=>{k++; const h=log+'|'+Object.values(E.onde).join(); hs.add(h); const np=Object.values(E.onde).filter(x=>x==='0').length; fim[np]=(fim[np]??0)+1; if(todos(E,'0')){ok++;oks.add(log+' '+Object.entries(ac).map(([a,t])=>a+t.toFixed(1)).join(' '));}});
  tot+=k; for(const h of hs) dist.add(v+n+h);
  if(ok) console.log('OK',JSON.stringify(ped),ok,'de',k,[...oks]);
}
console.log('historias',tot,'distintas',dist.size,'gente na porta',fim,(Date.now()-t0)/1000,'s');
