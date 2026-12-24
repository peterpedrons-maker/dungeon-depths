// conta o que cada sala desenha num ponto de vista: node conta.mjs sala nome:x,z,ax,ay,az,pes ...
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [sala, ...r] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
await p.goto(`http://127.0.0.1:5321/?cap5=1&ir=${sala}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 80000 });
await p.waitForTimeout(8000);
const i = await p.evaluate(() => window.__mdd.state().room);
for (const v of r) { const [n,c]=v.split(':'); const [x,z,ax,ay,az,pes=0]=c.split(',').map(Number);
 await p.evaluate(([i,x,z,a,b,c,f])=>window.__mdd.placeIn(i,x,z,Math.atan2(-(a-x),-(c-z)),Math.atan2(b-1.6-f,Math.hypot(a-x,c-z)),f||undefined),[i,x,z,ax,ay,az,pes]);
 await p.waitForTimeout(4000);
 console.log(n, await p.evaluate(()=>{const T=window.__mdd.three();const pf=window.__mdd.perf();const out={};
  const M=T.camera.projectionMatrix.clone().multiply(T.camera.matrixWorldInverse);
  const V3=T.camera.position.constructor;
  const nome=(o)=>{let q=o;while(q&&!T.rooms.some(r=>r&&r.group===q))q=q.parent;return q?T.rooms.find(r=>r&&r.group===q).name:'fora';};
  const planos=[];const e=M.elements;const pl=(a,b,c,d)=>{const l=Math.hypot(a,b,c);planos.push([a/l,b/l,c/l,d/l])};
  pl(e[3]-e[0],e[7]-e[4],e[11]-e[8],e[15]-e[12]);pl(e[3]+e[0],e[7]+e[4],e[11]+e[8],e[15]+e[12]);pl(e[3]+e[1],e[7]+e[5],e[11]+e[9],e[15]+e[13]);pl(e[3]-e[1],e[7]-e[5],e[11]-e[9],e[15]-e[13]);pl(e[3]-e[2],e[7]-e[6],e[11]-e[10],e[15]-e[14]);
  T.scene.traverseVisible(o=>{if(!(o.isMesh||o.isPoints||o.isSprite)||!o.layers.test(T.camera.layers))return;
   if(o.frustumCulled!==false){let c,rad;if(o.isSprite){c=new V3().setFromMatrixPosition(o.matrixWorld);rad=.7*Math.max(o.scale.x,o.scale.y)}else{if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const s=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);c=s.center;rad=s.radius}
    if(planos.some(q=>q[0]*c.x+q[1]*c.y+q[2]*c.z+q[3]<-rad))return;}
   const g=o.geometry;const tr=o.isMesh?Math.round((g.index?g.index.count:g.attributes.position.count)/3):0;const k=nome(o);const s=out[k]??={d:0,t:0,m:[]};s.d++;s.t+=tr;s.m.push(tr)});
  for(const k in out){out[k].m=out[k].m.sort((a,b)=>b-a).slice(0,7).join(' ')}
  return JSON.stringify({perf:pf,drawn:window.__mdd.drawn(),out},null,0)})); }
await b.close();
