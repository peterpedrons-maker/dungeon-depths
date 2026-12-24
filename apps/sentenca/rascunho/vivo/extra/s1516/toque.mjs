import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium, devices } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const F='/tmp/claude-0/s/744101831698/scratchpad/s1516/f/';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const abre=async(ir)=>{ const c=await b.newContext({viewport:{width:740,height:360},hasTouch:true,isMobile:true}); const page=await c.newPage(); page.on('pageerror',e=>console.log('ERRO',e.message));
await page.goto(`http://127.0.0.1:5321/?cap5=1&ir=${ir}&titulo=0&intro=0&splash=0&lang=pt`,{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>window.__mdd?.entao&&window.__mdd.boot().mode==='play',null,{timeout:90000}); await page.waitForTimeout(8000); return page;};
{ const page=await abre('quasesemsom'); const i=await page.evaluate(()=>window.__mdd.rooms().findIndex(r=>r.n.includes('Quase Sem')));
const ate=(f,a,ms=15000)=>page.waitForFunction(f,a,{timeout:ms,polling:50}).then(()=>true,()=>false);
await page.evaluate(([i])=>{window.__mdd.face(4);window.__mdd.placeIn(i,5,-12,-Math.PI/2,-0.3,0)},[i]);
console.log('prompt',await ate(()=>window.__mdd.inv().prompt==='Tocar a parede'));
await page.touchscreen.tap(692,322);
console.log('painel',await ate(()=>window.__mdd.painel().on&&window.__mdd.painel().k>=1));
const alv=await page.evaluate(()=>Array.from({length:14},(_,k)=>window.__mdd.painel().tela(k))); console.log(JSON.stringify(alv));
await page.screenshot({path:F+'t15.png'});
let c=0; for(const [k,nome] of [[0,'0'],[6,'y'],[13,'y']]){ if(!alv[k])continue; await ate(()=>window.__mdd.quiz().why.dieState==='hand'); await page.touchscreen.tap(...alv[k]); const ok=await ate(n=>window.__mdd.troca().marca?.casa===n,nome,9000); console.log(k,nome,ok,JSON.stringify(await page.evaluate(()=>window.__mdd.troca().marca))); if(ok){await ate(()=>window.__mdd.quiz().why.dieState==='hand');await page.touchscreen.tap(...alv[k]);await ate(()=>!window.__mdd.troca().marca,null,9000);} }
await page.context().close(); }
{ const page=await abre('cincolinhas'); const i=await page.evaluate(()=>window.__mdd.rooms().findIndex(r=>r.n.includes('Cinco L')));
await page.evaluate(([i])=>window.__mdd.placeIn(i,0.4,-4.1,Math.atan2(-1.2,9.9),-0.02,-4),[i]); await page.waitForTimeout(1500); await page.screenshot({path:F+'t16.png'});
await page.evaluate(([i])=>window.__mdd.placeIn(i,-3,-6.7,0,-0.88,-4),[i]); await page.waitForTimeout(1500); console.log('rotulos',(await page.evaluate(()=>document.body.innerText)).slice(-200).replace(/\n/g,' | ')); await page.touchscreen.tap(692,258);
console.log('posicionar', await page.waitForFunction(()=>window.__c5cinco().placas[0]!=='_',null,{timeout:12000}).then(()=>true,()=>false), await page.evaluate(()=>window.__c5cinco().placas)); await page.waitForTimeout(500); await page.screenshot({path:F+'t16b.png'}); }
await b.close();
