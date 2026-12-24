// conta triângulos por malha visível no quadro: intercepta drawElements/drawArrays
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [sala, ...r] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
await p.addInitScript(() => { const G=WebGL2RenderingContext.prototype; window.__d=[]; window.__on=false; let fb=0;
 for (const f of ['drawElements','drawArrays']) { const o=G[f]; G[f]=function(m,a,c){ if(window.__on&&m===4) window.__d.push([f==='drawElements'?a:c, window.__fb]); return o.apply(this,arguments);} }
 const bf=G.bindFramebuffer; let ids=new Map(); G.bindFramebuffer=function(t,x){ if(x&&!ids.has(x))ids.set(x,ids.size+1); window.__fb=x?ids.get(x):0; return bf.apply(this,arguments);} });
await p.goto(`http://127.0.0.1:5321/?cap5=1&ir=${sala}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 60000 });
await p.waitForTimeout(12000);
const i = await p.evaluate(() => window.__mdd.state().room);
for (const v of r) { const [n,c]=v.split(':'); const [x,z,ax,ay,az,pes=0]=c.split(',').map(Number);
 await p.evaluate(([i,x,z,a,b,c,f])=>window.__mdd.placeIn(i,x,z,Math.atan2(-(a-x),-(c-z)),Math.atan2(b-1.6-f,Math.hypot(a-x,c-z)),f||undefined),[i,x,z,ax,ay,az,pes]);
 await p.waitForTimeout(2500);
 const d=await p.evaluate(()=>new Promise(k=>requestAnimationFrame(()=>{window.__d=[];window.__on=true;requestAnimationFrame(()=>requestAnimationFrame(()=>{window.__on=false;k(window.__d)}))})));
 const f=await p.evaluate(()=>window.__mdd.perf());
 console.log(n,f.calls,Math.round(f.tris/1000)+'k', d.map(([q,fb])=>[Math.round(q/3),fb]).sort((a,b)=>b[0]-a[0]).slice(0,16).map(a=>a.join('@')).join(' ')); }
await b.close();
