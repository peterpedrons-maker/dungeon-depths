import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
export const OUT='/tmp/claude-0/s/744101831698/scratchpad/s5/';
export async function abre(w=960,h=540,ir='ferrugem',ctx={}){
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio']});
 const c=await b.newContext({viewport:{width:w,height:h},...ctx}); const page=await c.newPage(); const erros=[]; page.on('pageerror',e=>erros.push(e.message)); page.on('console',m=>m.type()==='error'&&erros.push(m.text()));
 await page.goto(`http://127.0.0.1:5321/?cap5=1&ir=${ir}&titulo=0&intro=0&splash=0&lang=pt`,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__mdd?.entao&&window.__mdd.boot().mode==='play',null,{timeout:90000});
 await page.waitForTimeout(1500);
 const nome=ir==='ferrugem'?'Ferrugem':'A Beira';
 const i=await page.evaluate(n=>window.__mdd.rooms().findIndex(r=>JSON.stringify(r).includes(n)),nome);
 const ate=(f,a,ms=30000)=>page.waitForFunction(f,a,{timeout:ms,polling:50}).then(()=>true,()=>false);
 const vai=(x,z,a,bb,cc,feet)=>page.evaluate(([i,x,z,a,b,c,feet])=>window.__mdd.placeIn(i,x,z,Math.atan2(-(a-x),-(c-z)),Math.atan2(b-1.6-(feet??0),Math.hypot(a-x,c-z)),feet),[i,x,z,a,bb,cc,feet]);
 return {b,page,i,ate,vai,erros,foto:n=>page.screenshot({path:OUT+n+'.png'})};
}
