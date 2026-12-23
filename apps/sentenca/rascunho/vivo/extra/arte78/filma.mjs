import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdirSync, rmSync } from 'node:fs';
const out='/tmp/claude-0/s/744101831698/scratchpad/arte78/'+(process.argv[2]||'a'); rmSync(out,{recursive:true,force:true}); mkdirSync(out,{recursive:true});
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERRO',e.message)); p.on('console',m=>m.type()==='error'&&!/404|ERR_/.test(m.text())&&console.log('console',m.text().slice(0,200)));
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=comlicenca&titulo=0&intro=0&splash=0&lang=pt');
await p.waitForFunction(()=>window.__mdd&&window.__c5cena8,null,{timeout:60000});
await p.evaluate(c=>{window.__mdd.setFlag('nota5');if(c)window.__mdd.setFlag('licenca5dado')},process.argv[3]==='curta');
await p.waitForTimeout(2500);
const i=await p.evaluate(()=>window.__mdd.state().room);
const est=()=>p.evaluate(()=>window.__c5cena8());
console.log(i,JSON.stringify(await est()));
if(!process.env.HUD){await p.addStyleTag({content:'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}'});await p.evaluate(()=>window.__mdd.noHud?.(true));}const olha=(x,z,ax,az,pi=0)=>p.evaluate(([i,x,z,y,pi])=>window.__mdd.placeIn(i,x,z,y,pi),[i,x,z,Math.atan2(-(ax-x),-(az-z)),pi]);
await olha(1.2,-4.2,4.95,-1,-.02); await p.waitForTimeout(1200);
await olha(4.0,-2.2,4.95,-1,-.02);
let u='',n=0,ult=null; const t0=Date.now();
while(Date.now()-t0<45000){const s=await est(); ult=s;
 const k=s.f+(s.f==='anda'?s.n:s.f==='dado'?Math.floor(s.t/1.6):'');
 if(k!==u){u=k; if(!(s.f==='anda'&&s.n%3)) await p.screenshot({path:`${out}/${String(++n).padStart(2,'0')}_${k}.png`}); console.log(((Date.now()-t0)/1000).toFixed(1),k,'x',s.x.toFixed(2),'z',s.z.toFixed(2),'a',s.a.toFixed(2),'foi',s.foi.toFixed(2),'laje',s.laje.toFixed(2),'al',s.alpha.toFixed(2));}
 if(s.f==='olha'&&s.t<.4){await olha(1.4,-4.6,5.6,-2.2,.02);}
 if(s.f==='anda'&&s.n===6)await olha(1.4,-4.6,6.8,-5,.02);
 if(s.f==='anda'&&s.n===11)await olha(1.4,-6.6,7.4,-7.8,.02);
 if(s.f==='fim')break; await p.waitForTimeout(50);}
await p.screenshot({path:out+'/99_fim.png'}); console.log(JSON.stringify(ult), JSON.stringify(await p.evaluate(()=>window.__mdd.flags())).slice(0,300));
await b.close();
