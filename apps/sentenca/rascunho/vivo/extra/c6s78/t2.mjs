import {leitura,comeca,aceita} from '/home/user/dungeon-depths/apps/sentenca/src/scene/leisRegra.js';
const LE=[['A','abrir','sem'],['Q','quebrar','todos'],['QF','quebrar','com'],['F','fechar','todos'],['C','colocar','sem']].map(([id,faz,diz])=>({id,faz,diz}));
const al=LE.flatMap(l=>l.diz==='sem'?[[l.id,'x'],[l.id,'n']]:[[l.id,'x']]);
const cfg=[[]];al.forEach((a,i)=>{cfg.push([a]);al.slice(i+1).forEach(b=>b[0]!==a[0]&&cfg.push([a,b]));});
const show=m=>m.pocos.map(p=>(p.porta?'o':'c')+(p.cima?'U':'')+(p.placa?'B':'')+(p.fogo?'*':'')).join(' ')+(m.tampa?' |T':' |t');
for(const tapa of [null,'A','Q','QF','F','C'])for(const ab of [false,true]){
 const s0=comeca({pocos:[{cima:1},{fogo:1},{cima:1}],tampa:{aberta:ab}});
 const key=(m,h)=>show(m)+h;let fr=[[s0,0,[],1]];const seen=new Set([key(s0,0)]);let d=0,res=null;
 while(fr.length&&!res){d++;const nx=new Map();let win=0,ex=[];
  for(const [m,h,p,c] of fr)for(const k of cfg){const usa=k.some(a=>a[0]===tapa);if(usa&&!m.tampa&&!(h&&JSON.stringify(k.find(a=>a[0]===tapa))===h))continue;
   const t=leitura(LE,Object.fromEntries(k),m);const h2=usa?JSON.stringify(k.find(a=>a[0]===tapa)):0;const pp=[...p,k.map(a=>a.join('.')).join('+')||'-'];
   if(aceita(t)){win+=c;ex.push(pp.join(' | '));continue;}
   const e=key(t,h2);if(seen.has(e))continue;const q=nx.get(e);if(q)q[3]+=c;else nx.set(e,[t,h2,pp,c]);}
  for(const e of nx.keys())seen.add(e);if(win)res={d,win,ex:ex.slice(0,4),n:seen.size};fr=[...nx.values()];}
 console.log(tapa,ab,JSON.stringify(res),'orb',show(leitura(LE,{},s0)));}
