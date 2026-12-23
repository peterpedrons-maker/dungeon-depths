import { createRequire } from 'node:module';
const R='/home/user/dungeon-depths/apps/sentenca/';const req=createRequire(R+'package.json');
const { createServer } = await import(req.resolve('vite').replace(/index\.cjs$/,'dist/node/index.js'));
// canvas de mentira
const ctx2d=(c)=>new Proxy({},{get:(o,k)=>k in o?o[k]:k==='canvas'?c:k==='getImageData'||k==='createImageData'?(x,y,w,h)=>{const[W,H]=k==='createImageData'?[x,y]:[w,h];return{data:new Uint8ClampedArray(Math.max(4,W*H*4)),width:W,height:H}}:k==='measureText'?()=>({width:10}):/^create/.test(String(k))?()=>({addColorStop(){}}):()=>{},set:(o,k,v)=>(o[k]=v,true)});
const el=()=>{const c={width:1,height:1,style:{},dataset:{},addEventListener(){},removeEventListener(){},setAttribute(){},appendChild(){},toDataURL:()=>''};c.getContext=()=>ctx2d(c);return c};
globalThis.document={createElement:el,createElementNS:el,addEventListener(){},removeEventListener(){},documentElement:el(),body:el(),querySelector:()=>null,getElementById:()=>null};
globalThis.window=globalThis;globalThis.location={search:'?cap5=1&cap4=1&cap3=1&cap2=1',href:'http://x/',pathname:'/',hash:''};globalThis.matchMedia=()=>({matches:false,addEventListener(){}});globalThis.addEventListener??=()=>{};globalThis.removeEventListener??=()=>{};
const st=new Map();globalThis.localStorage={getItem:k=>st.get(k)??null,setItem:(k,v)=>st.set(k,v),removeItem:k=>st.delete(k)};
globalThis.requestAnimationFrame??=()=>0;globalThis.Image??=class{set src(v){}};globalThis.HTMLCanvasElement??=class{};
const fs=await import('node:fs');
globalThis.self=globalThis;globalThis.ImageData??=class{constructor(d,w,h){this.data=d;this.width=w;this.height=h}};globalThis.ProgressEvent??=class{};
const RQ=globalThis.Request,F0=globalThis.fetch;globalThis.Request=class{constructor(u,o){this.url=u}};
globalThis.fetch=async(r)=>{const u=typeof r==='string'?r:r.url;if(u.startsWith('/')){const f=R+'public'+u.split('?')[0];if(!fs.existsSync(f))return new Response(null,{status:404});return new Response(fs.readFileSync(f))}return F0(u)};
globalThis.createImageBitmap=async()=>({width:4,height:4,close(){}});
const srv=await createServer({root:R,configFile:R+'vite.config.ts',server:{middlewareMode:true,hmr:false,ws:false},appType:'custom',logLevel:'error',optimizeDeps:{noDiscovery:true}});
const load=(f)=>srv.ssrLoadModule(f);
const THREE=await load('/node_modules/three/build/three.module.js').catch(()=>import(req.resolve('three')));
const regra=await import(R+'src/scene/entaoRegra.js');
let bad=0;const ck=(c,m)=>{console.log((c?'ok ':'MAU ')+m);if(!c)bad++};
for(const [arq,fn,trocas] of [['c5pedramolhada','buildC5PedraMolhada',{curta:[['L','N','B3','X','m3','B5','m1','B1']],reparte:[['L','N','B3','m2','m6','m5','m3','B5','m3','B1']],perto:[['L','B1']]}],['c5escorregao','buildC5Escorregao',{curtos:[['L','a1','a2','PEGAR','E'],['L','b1','b2','b3','PEDRA','b4','ABRIR','PORTA']],soE:[['L','a1','a2','PEGAR','a5','a6','E'],['L','b1','b2','b3','PEDRA','b4','ABRIR','PORTA']],umBraco:[['L','b1','b2','b3','PEDRA','b4','b5','b6','ABRIR','PORTA']]}]]){
 console.log('== '+arq);
 const mod=await load(`/src/scene/rooms/${arq}.ts`);
 let olhar=null,recusas=0,room;const V3=(room0)=>0;
 const base={aim:()=>olhar,dark:()=>0,here:()=>true,recusa(){recusas++;room.recomecar()},eco:{here:false,face:0,pos:null,clear(){}},entao:{rastro:null,rastroEco:null,disparos:0,aconteceu(){},limpar(){}},die:{state:'hand',face:5,thrown:false,pos:{distanceTo:()=>99},vel:{},R:0.22},paused:()=>false,flag:()=>false};
 const ctx=new Proxy(base,{get:(o,k)=>k in o?o[k]:()=>0});
 room=mod[fn](ctx);
 const SALA=globalThis[arq==='c5pedramolhada'?'__c5molhada':'__c5escorregao']().SALA;
 const ps=room.paradas();const P=ps.map(p=>({id:p.id,x:p.ponto.x,y:p.ponto.y,z:p.ponto.z,tipo:p.tipo}));
 const solid=()=>room.boxes.map(b=>[b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z]);
 // 1. o grafo com TODAS as caixas de verdade da sala
 const mapa=()=>{const s=new Set();for(const a of P)for(const b of P){if(a===b)continue;const e=regra.empurrao(P,room.polido,solid(),a.id,b.id,0.22);if(e)s.add([a.id,e.id].sort().join('-'))}return s};
 const g=mapa();ck(g.size===SALA.faixas.length&&SALA.faixas.every(f=>g.has([...f].sort().join('-'))),`com as ${room.boxes.length} caixas da sala montada, os empurrões são as ${SALA.faixas.length} faixas (${g.size})`);
 // 2. a cadeia do jogo tocada na sala de verdade
 const passo=1/60;const joga=(ras)=>{const pos=new Map(P.map(p=>[p.id,p]));const vivos=[0,1].map(i=>ras[i]?{room:0,ids:ras[i],ds:ras[i].slice(1).map((id,k)=>Math.hypot(pos.get(id).x-pos.get(ras[i][k]).x,pos.get(id).z-pos.get(ras[i][k]).z))}:null);
  const at=(id)=>ps.find(p=>p.id===id);let T=0,pul=[];const lev=room.interactables[0];lev.use();pul.push(...regra.acontece(vivos,'L',0));
  for(;T<16;T+=passo){room.update(passo,T);for(;;){let q=null;for(const p of pul)if(p.t<=T&&(!q||p.t<q.t-1e-9))q=p;if(!q)break;pul=pul.filter(o=>o!==q&&!regra.mesmaChegada(o,q,vivos));const id=vivos[q.r].ids[q.k+1],p=at(id),c=regra.chega(p.tipo,p.ativa?.()??false);if(c==='para')continue;p.disparar?.();pul.push(...regra.acontece(vivos,id,q.t))}}};
 const e0=JSON.stringify(room.estado());
 const pj=room.interactables[1];const [dx,dz]=arq==='c5pedramolhada'?[0,1]:[1,0];olhar={o:{},d:{x:dx,y:0,z:dz}};ck(pj.enabled(),'«Tentar abrir» aparece olhando para a porta');olhar={o:{},d:{x:-dx,y:0,z:-dz}};ck(!pj.enabled(),'e não de costas');
 for(const [n,r] of Object.entries({nada:[],...trocas})){recusas=0;joga(r);const h=room.estado().historia.join(' ');if(arq==='c5escorregao')console.log('   verga:',room.inscriptions.filter(i=>i.panels[0].mesh.visible&&i.normal.x<0).map(i=>i.words[0]+'@'+(i.panels[0].mesh.position.z-i.panels[0].mesh.geometry.parameters.width/2).toFixed(2)).join('  '));pj.use();ck(recusas===1&&!room.isSolved()&&JSON.stringify(room.estado())===e0,`erro «${n}» [${h}]: recusa, e o estado volta ao do começo`)}
 // 3. o chão do jogador com os retângulos de verdade
 const PR=0.3;const anda=(rects)=>{const n=0.1;const{X0,X1,Z0,Z1}=SALA.caixa;const key=(i,j)=>i+','+j;const s=room.start;const h0=s.y;const vis=new Map();const q=[[Math.round((s.x-X0)/n),Math.round((s.z-Z0)/n),h0]];vis.set(key(q[0][0],q[0][1]),h0);
  while(q.length){const[i,j,f]=q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=X0+(i+a)*n,z=Z0+(j+b)*n;const gy=room.groundY(x,z,f);if(gy-f>0.45)continue;const k=key(i+a,j+b);if(vis.has(k)&&vis.get(k)>=gy)continue;if(x<X0-1.2||x>X1+1.2||z<Z0-1.2||z>Z1+1.2)continue;
   if(rects.some(r=>{if(r[4]!==undefined&&f>=r[4]-0.3)return false;if(r[5]!==undefined&&f<r[5]-0.5)return false;return Math.hypot(Math.max(r[0]-x,0,x-r[2]),Math.max(r[1]-z,0,z-r[3]))<PR-0.02}))continue;vis.set(k,gy);q.push([i+a,j+b,gy])}}
  return(x,z)=>vis.has(key(Math.round((x-X0)/n),Math.round((z-Z0)/n)))};
 const X1=SALA.caixa.X1,sz=SALA.mundo.saida.z;let A=anda(room.rects(0));
 const alvos=arq==='c5pedramolhada'?[['a alavanca',-2.2,-11],['o portão',-5.6,-9.6]]:[['a alavanca',0.3,-9],['a frente da pedra',4.9,-14],...SALA.paradas.map(p=>[p.id,...p.p])];
 const falta=alvos.filter(([,x,z])=>!A(x,z)).map(a=>a[0]);ck(!falta.length,`do começo se anda até: ${alvos.length} lugares${falta.length?' FALTAM '+falta:''}`);
 ck(!A(X1-0.4,sz)&&!A(X1+0.6,sz),'a saída não se alcança antes');if(arq==='c5pedramolhada')ck(!A(0,-7.5),'nem o outro lado da grade');
 // 4. a solução
 recusas=0;joga(SALA.solucao);pj.use();ck(room.isSolved()&&!recusas,`a solução [${room.estado().historia.join(' ')}] é aceita`);for(let i=0;i<400;i++)room.update(1/60,20+i/60);
 A=anda(room.rects(0));ck(A(X1-0.4,sz),'a porta se alcança');ck(A(X1+0.6,sz),'e se atravessa');
 const g2=mapa();ck([...g].every(e=>g2.has(e)),'os empurrões continuam os mesmos depois de aberta');
 room.reset();ck(true,'reset corre');room.skip();ck(room.isSolved(),'skip resolve');
 // desenhos dentro da sala: escritas
 for(const ins of room.inscriptions){const b=new THREE.Box3();room.group.updateMatrixWorld(true);for(const p of ins.panels)b.expandByObject(p.mesh);if(ins.words.length>1||arq==='c5escorregao')console.log('  escrita',ins.words.join(' '),b.min.toArray().map(v=>+v.toFixed(2)).join(','),'→',b.max.toArray().map(v=>+v.toFixed(2)).join(','))}
}
console.log(bad?`${bad} MAUS`:'TUDO OK');await srv.close();process.exit(0);
