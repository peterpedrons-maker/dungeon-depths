import { grafo, arvores, dados, salaDe } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const seed0 = +process.argv[2] || 1, T = +process.argv[3] || 50;
const cols=[-4,-2,0,2,4], rows=[-7,-5,-3];
const fim = Date.now()+T*1000; let best=[]; let tent=0, ok1=0;
const nome=(x,z)=>`${x},${z}`;
for (let seed=seed0*1e6; Date.now()<fim; seed++) {
  const r=dados(seed); tent++;
  const keep=new Map(); for (const x of cols) for (const z of rows) if (r()<0.87) keep.set(nome(x,z),[x,z]);
  // arestas: vizinhos (na linha/coluna, o próximo presente)
  const E=[];
  for (const z of rows){ const xs=cols.filter(x=>keep.has(nome(x,z))); for(let i=0;i+1<xs.length;i++) if(r()<0.62) E.push([nome(xs[i],z),nome(xs[i+1],z)]); }
  for (const x of cols){ const zs=rows.filter(z=>keep.has(nome(x,z))); for(let i=0;i+1<zs.length;i++) if(r()<0.62) E.push([nome(x,zs[i]),nome(x,zs[i+1])]); }
  const Lx=-2, Nx=[0,2,4][Math.floor(r()*3)];
  if(!keep.has(nome(Lx,-7))||!keep.has(nome(Nx,-7))) continue;
  const G=new Map([['L',[]],['N',[]],...[...keep.keys()].map(k=>[k,[]])]);
  const pos=new Map([['L',[Lx,-11]],['N',[Nx,-11]],...keep]);
  const lig=(a,b)=>{const m=Math.hypot(pos.get(a)[0]-pos.get(b)[0],pos.get(a)[1]-pos.get(b)[1]);G.get(a).push({id:b,m});G.get(b).push({id:a,m});};
  E.forEach(([a,b])=>lig(a,b)); lig('L','N'); lig('L',nome(Lx,-7)); lig('N',nome(Nx,-7)); 
  // conexo, sem nós de grau 0 (tira)
  const vis=new Set(['L']); const q=['L']; while(q.length){for(const x of G.get(q.pop())) if(!vis.has(x.id)){vis.add(x.id);q.push(x.id);}}
  for(const k of [...G.keys()]) if(!vis.has(k)) {G.delete(k);}
  const nos=[...G.keys()].filter(k=>k!=='L'&&k!=='N');
  if(nos.length<11) continue;
  // tipos: 1 aceso perto do meio, 5 apagados, resto marcos. grau 1 nunca marco
  const meio=['0,-5','0,-3','2,-5','-2,-5'].filter(k=>vis.has(k)&&G.get(k).length>=3); if(!meio.length) continue;
  const X=meio[Math.floor(r()*meio.length)];
  const resto=nos.filter(k=>k!==X); const f1=resto.filter(k=>G.get(k).length===1); if(f1.length>3) continue;
  const op=resto.filter(k=>G.get(k).length>1).sort(()=>r()-0.5);
  const br=[...f1,...op].slice(0,5); const S=new Set(br);
  const tipo=(k)=>k===X||S.has(k)||k==='L'?'estado':'marco';
  for(let i=0;i<5;i++)for(let j=0;j<5;j++)for(let k=0;k<5;k++){ if(i===j||j===k||i===k)continue;
    const ord=[br[i],br[j],br[k]];
    const A=arvores(G,tipo,'L',[X],ord,0.375,2e5);
    if(A.length!==1) continue; ok1++;
    const tr=A[0].trechos; const out=new Map(); let cad=true; for(const t of tr){const[a]=t.split('>'); if(out.has(a))cad=false; out.set(a,t.split('>')[1]);}
    if(!cad) continue;
    const cam=['L']; while(out.has(cam.at(-1))) cam.push(out.get(cam.at(-1)));
    // caminhada curta que visita na ordem evitando errados e aceso, marcos podem repetir
    const bfs=(from,to,bad)=>{const d=new Map([[from,0]]),p=new Map();const Q=[from];while(Q.length){Q.sort((a,b)=>d.get(a)-d.get(b));const u=Q.shift();if(u===to)break;for(const x of G.get(u)){if(bad.has(x.id))continue;const nd=d.get(u)+x.m;if(!d.has(x.id)||nd<d.get(x.id)){d.set(x.id,nd);p.set(x.id,u);Q.push(x.id);}}}
      if(!d.has(to))return null;const c=[to];while(c[0]!==from)c.unshift(p.get(c[0]));return c;};
    const junta=(badf)=>{let c=['L'];for(let i=0;i<3;i++){const s=bfs(c.at(-1),ord[i],badf(i));if(!s)return null;c=c.concat(s.slice(1));}return c;};
    const ing=junta(()=>new Set()); // sem pensar nos outros
    const mei=junta((i)=>new Set([X,'L',...br.filter(b=>b!==ord[i]&&!(ord.indexOf(b)<i&&false))])); // evita errados e aceso
    const len=(c)=>c?c.slice(1).reduce((s,k,i)=>s+Math.hypot(pos.get(k)[0]-pos.get(c[i])[0],pos.get(k)[1]-pos.get(c[i])[1]),0):0;
    const t1=ing&&ing.join()!==cam.join(); const passaX=ing&&ing.includes(X); const t2=mei&&mei.join()!==cam.join();
    const n=cam.length-1;
    if(!(ord[2]==='-2,-7')||n>10||!t2) continue; let nota=(t2?6:0)+(passaX?4:0)+(n>=7?2:0)+(n>=9?1:0)-(n>11?3:0)+(cam.includes('N')?1:0)+(ing&&ing.some(b=>S.has(b)&&!ord.includes(b))?1:0);
    best.push({nota,n,len:len(cam),cam,ing,mei,ord,br,X,E:[...G].flatMap(([a,xs])=>xs.filter(x=>a<x.id).map(x=>a+' '+x.id)),Nx});
  }
  if(best.length>3000){best.sort((a,b)=>b.nota-a.nota);best=best.slice(0,20);}
}
best.sort((a,b)=>b.nota-a.nota);
console.log(tent,ok1,best.length);
for(const b of best.slice(0,6)) console.log(JSON.stringify(b));
