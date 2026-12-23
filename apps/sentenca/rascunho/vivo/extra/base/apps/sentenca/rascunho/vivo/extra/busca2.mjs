import { arvores, dados } from '/home/user/dungeon-depths/apps/sentenca/tools/entao_modelo.mjs';
const seed0=+process.argv[2]||1,T=+process.argv[3]||50,fim=Date.now()+T*1000;
const cols=[-4,-2,0,2,4]; const nome=(x,z)=>`${x},${z}`; let best=[],tent=0,ok=0;
const PAD={N3:[[0,2,4],[1,3]],a:[[0,3,4],[1,2]],b:[[0,1,4],[2,3]],c:[[1,3],[0,2,4]],d:[[0,2],[1,3,4]],e:[[0,3],[1,2,4]]};
for(let seed=seed0*1e6;Date.now()<fim;seed++){const r=dados(seed);tent++;
 const G=new Map([['L',[]]]),pos=new Map([['L',[0,-9]]]);let bom=true;const arms=[];
 const lig=(a,b)=>{const m=Math.hypot(pos.get(a)[0]-pos.get(b)[0],pos.get(a)[1]-pos.get(b)[1]);G.get(a).push({id:b,m});G.get(b).push({id:a,m});};
 for(const rows of [[-12,-14,-16],[-6,-4,-2]]){const keep=[];for(const x of cols)for(const z of rows)if(r()<0.72||(x===0&&z===rows[0]))keep.push([x,z]);
  const has=new Set(keep.map(k=>nome(...k)));for(const k of keep){G.set(nome(...k),[]);pos.set(nome(...k),k);}
  for(const z of rows){const xs=cols.filter(x=>has.has(nome(x,z)));for(let i=0;i+1<xs.length;i++)if(r()<0.6)lig(nome(xs[i],z),nome(xs[i+1],z));}
  for(const x of cols){const zs=rows.filter(z=>has.has(nome(x,z)));for(let i=0;i+1<zs.length;i++)if(r()<0.6)lig(nome(x,zs[i]),nome(x,zs[i+1]));}
  lig('L',nome(0,rows[0]));
  const vis=new Set([nome(0,rows[0])]),q=[...vis];while(q.length)for(const x of G.get(q.pop()))if(x.id!=='L'&&!vis.has(x.id)){vis.add(x.id);q.push(x.id);}
  for(const k of has)if(!vis.has(k)){G.delete(k);}
  const nos=[...vis];const f1=nos.filter(k=>G.get(k).length===1);if(nos.length<7||nos.length>10||f1.length>3){bom=false;break;}
  arms.push({nos,f1,x0:nome(0,rows[0])});}
 if(!bom)continue;
 const pads=Object.values(PAD);const [pa,pb]=pads[Math.floor(r()*pads.length)];
 const W=Array(5),extra=[];
 const poe=(arm,idx)=>{const cand=[...arm.f1,...arm.nos.filter(k=>!arm.f1.includes(k)).sort(()=>r()-.5)].filter(k=>k!==arm.x0||arm.f1.includes(k)); const need=idx.length+1; if(arm.f1.length>need)return false; const c=cand.slice(0,need).sort(()=>r()-.5); idx.forEach((i,j)=>W[i]=c[j]);extra.push(c[need-1]);return true;};
 if(!poe(arms[0],pa)||!poe(arms[1],pb))continue;
 const S=new Set([...W,...extra]);const tipo=k=>k==='L'||S.has(k)?'estado':'marco';
 let A;try{A=arvores(G,tipo,'L',[],W,1e-6,3e5);}catch{continue;}
 if(A.length!==1)continue;ok++;
 const out=new Map();let bi=true;for(const t of A[0].trechos){const[a,b]=t.split('>');if(!out.has(a))out.set(a,[]);out.get(a).push(b);}
 for(const[a,b]of out)if(b.length>(a==='L'?2:1))bi=false; if(!bi||out.get('L').length!==2)continue;
 const cam=out.get('L').map(f=>{const c=['L',f];while(out.has(c.at(-1)))c.push(out.get(c.at(-1))[0]);return c;});
 const gaps=A[0].ms.map((m,i)=>i?m-A[0].ms[i-1]:m);
 // o ingênuo: em cada braço, o caminho mais curto de uma palavra à seguinte, sem acender as outras
 const bfs=(from,to,bad)=>{const d=new Map([[from,0]]),p=new Map(),Q=[from];while(Q.length){Q.sort((a,b)=>d.get(a)-d.get(b));const u=Q.shift();if(u===to)break;for(const x of G.get(u)){if(bad.has(x.id))continue;const nd=d.get(u)+x.m;if(!d.has(x.id)||nd<d.get(x.id)){d.set(x.id,nd);p.set(x.id,u);Q.push(x.id);}}}if(!d.has(to))return null;const c=[to];while(c[0]!==from)c.unshift(p.get(c[0]));return{c,m:d.get(to)};};
 const ing=[pa,pb].map(idx=>{let c=['L'],m=0,tt=[];for(const i of idx){const b=new Set(['L',...[...S].filter(k=>k!==W[i])]);const s=bfs(c.at(-1),W[i],b);if(!s)return null;c=c.concat(s.c.slice(1));m+=s.m;tt.push([i,m]);}return{c,tt};});
 if(ing.some(x=>!x))continue;
 const ord=ing.flatMap(x=>x.tt).sort((a,b)=>a[1]-b[1]);
 const difN=ing.filter((x,i)=>!cam.some(c=>c.join()===x.c.join())).length;
 const n=cam[0].length+cam[1].length-2;
 const nota=difN*5+(ord.map(x=>x[0]).join('')!=='01234'?4:0)-Math.max(0,n-13)*1.5+(G.size>=17?1:0);
 best.push({nota,n,difN,len:A[0].ms,cam,ing:ing.map(x=>x.c),ingOrd:ord,W,extra,E:[...G].flatMap(([a,xs])=>xs.filter(x=>a<x.id).map(x=>a+' '+x.id)).join('; ')});
}
best.sort((a,b)=>b.nota-a.nota);console.log(tent,ok,best.length);for(const b of best.slice(0,5))console.log(JSON.stringify(b));
