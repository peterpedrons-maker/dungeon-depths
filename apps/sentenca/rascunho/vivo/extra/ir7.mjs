import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync } from 'node:fs';
const A='/home/user/dungeon-depths/apps/sentenca/'; const { desenhar } = await import(A+'src/scene/gizPontos.js');
const L=JSON.parse(readFileSync(A+'src/story/lexicon.json')); const g=(L.words||L).find(w=>w.id==='n2').g;
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:640,height:360}});
p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto('http://127.0.0.1:5330/?cap5=1&ir=bocaseca&titulo=0&intro=0&splash=0&lang=pt');
await p.waitForFunction(()=>window.__mdd&&window.__c5boca,null,{timeout:50000}); await p.waitForTimeout(2000);
const i=await p.evaluate(()=>window.__mdd.state().room); const c=await p.evaluate(()=>window.__c5boca().casas.ir); const S=await p.evaluate(()=>window.__c5boca().SALA);
const x=c.c[0]+c.n[0]*1.5,z=c.c[2]+c.n[2]*1.5;
await p.evaluate(([i,x,z,y])=>{window.__mdd.placeIn(i,x,z,y,0);window.__mdd.tool('chalk');window.__n=0;const f=()=>{window.__n++;requestAnimationFrame(f)};f()},[i,x,z,Math.atan2(-(c.c[0]-x),-(c.c[2]-z))]);
await p.waitForTimeout(500);
await p.evaluate(([i,c,pts])=>{for(const [u,v] of pts){const q=window.__mdd.w(i,c.c[0]+c.r[0]*u,c.c[1]+v,c.c[2]+c.r[2]*u);window.__mdd.stroke([window.__mdd.ndc(...q)]);}},[i,c,desenhar(g,c.S,c.F)]);
const t0=Date.now(); let u='';
while(Date.now()-t0<30000){const e=await p.evaluate(()=>({...window.__c5boca().ir,n:window.__n})); const k=JSON.stringify([e.palavra,+e.z.toFixed(1),+e.k.toFixed(1),e.usou>0]); if(k!==u){u=k;console.log(((Date.now()-t0)/1000).toFixed(1),k,'quadros',e.n);} await p.waitForTimeout(100);}
await b.close();
