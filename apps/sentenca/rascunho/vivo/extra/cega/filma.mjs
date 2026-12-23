import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const out='/tmp/claude-0/s/744101831698/scratchpad/cega/novo';
import { mkdirSync } from 'node:fs'; mkdirSync(out,{recursive:true});
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:960,height:540}});
p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=aguaparada&titulo=0&intro=0&splash=0&lang=pt');
await p.waitForFunction(()=>window.__mdd&&window.__c5agua,null,{timeout:60000});
const i=await p.evaluate(()=>window.__mdd.state().room);
await p.waitForTimeout(1500);
await p.evaluate(i=>window.__mdd.placeIn(i,.2,-15.2,Math.atan2(-(-8.9-.2)*-1,0),0,0),i).catch(()=>{});
let u='',n=0;const t0=Date.now();
while(Date.now()-t0<75000&&n<24){const s=await p.evaluate(()=>{const s=window.__c5agua();return [s.f,s.t]});
 const k=s[0]+(s[0]==='tenta'||s[0]==='solta'?Math.floor(s[1]/.55):'');
 if(k!==u){u=k;await p.screenshot({path:`${out}/${String(n++).padStart(2,'0')}_${s[0]}_${s[1].toFixed(1)}.png`});}
 if(s[0]==='chao'&&s[1]>1.2){await p.screenshot({path:`${out}/${String(n++).padStart(2,'0')}_chao.png`});break;}
 await p.waitForTimeout(60);}
await b.close();console.log(n);
