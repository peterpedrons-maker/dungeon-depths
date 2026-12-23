import {passo} from '/home/user/dungeon-depths/apps/sentenca/src/scene/bocaRegra.js';
// analisa instâncias: ordem, F, ini
const W={A:'antes',D:'depois',P:'porta',_:null};const w=x=>x in W?W[x]:'n'+x;
export function analisa(ord,F,ini,q=5){
 const o=[...ord].map(x=>'n'+x);const fr={};for(const f of F.split(' ')){const m=f.match(/(\d):(.)>(.)/);fr['n'+m[1]]=[w(m[2]),w(m[3])];}
 const N=o,D=[...o,'antes','depois','porta'];
 let hist=0,ok=0,prob=0;const sol=[];const fins={};
 const anda=(em,resta,p,h)=>{const [a,b]=fr[em];const As=a?[a]:N,Bs=b?[b]:D;
  // legais de quem sabe a regra
  const op=[];for(const x of As)for(const y of Bs){const r=passo(o,resta,em,x,y);if(r.vai&&!h.some(z=>z[0]===r.vai)&&r.vai!==em)op.push([x,y,r.vai]);}
  if(!op.length){hist++;return;}
  const vis=new Set();
  for(const [x,y,v] of op){const pp=p/op.length;const k=x+v;const novo=!vis.has(k);vis.add(k);
    const r2=new Set(resta);r2.delete(x);const h2=[...h,[em,x,y,v]];
    if(v==='porta'){if(novo)hist++;const f=6-r2.size;fins[f]=(fins[f]??0)+1;if(f===q){prob+=pp;if(novo)ok++;sol.push(h2.map(z=>z.join('.')).join(' | '));}}
    else anda(v,r2,pp,h2);}
 };
 anda('n'+ini,new Set(o),1,[]);
 return {hist,ok,prob,sol,fins};
}
for(const [o,F,i] of [['320145','3:0>_ 2:1>_ 0:_>D 1:_>_ 4:_>_ 5:_>4',1],['021354','0:_>4 2:5>_ 1:3>_ 3:_>D 5:_>_ 4:_>_',5],['503421','5:3>_ 0:_>1 3:_>D 4:_>_ 2:4>_ 1:_>_',4],['310425','3:2>_ 1:_>_ 0:5>_ 4:_>A 2:_>_ 5:4>_',2],['143025','1:_>_ 4:3>_ 3:_>D 0:4>_ 2:_>_ 5:1>_',1]]){const r=analisa(o,F,i);console.log(o,F,i,'hist',r.hist,'ok',r.ok,'1/'+Math.round(1/r.prob),r.sol,JSON.stringify(r.fins));}
