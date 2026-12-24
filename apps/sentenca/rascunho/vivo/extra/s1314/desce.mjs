import { createRequire } from 'node:module';import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b=await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>console.log('ERRO',e.message));p.on('console',m=>m.type()==='error'&&console.log('C',m.text().slice(0,200)));
await p.goto(`http://127.0.0.1:5321/?cap5=1&ir=oabismo&titulo=0&intro=0&splash=0&lang=pt`,{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>window.__mdd?.entao&&window.__mdd.boot().mode==='play',null,{timeout:90000});
await p.waitForTimeout(3000);
await p.evaluate(()=>{setInterval(()=>{for(const e of document.querySelectorAll('div'))if(e.children.length<6&&/^(Clique para jogar|WASD)/.test(e.textContent.trim()))e.style.display='none'},100);window.__c5abismo.acende(true);window.__mdd.setFlag('nota5')});
const i=await p.evaluate(()=>window.__mdd.state().room);console.log('sala',i);
const est=()=>p.evaluate((i)=>{const s=window.__mdd.state();const o=window.__mdd.w(i,0,0,0);return {s:window.__c5abismo.indo(),x:+(s.x-o[0]).toFixed(2),z:+(s.z-o[2]).toFixed(2),pes:window.__mdd.feet(),yaw:s.yaw,cena:window.__c5abismo.cena(),sala:s.room}},i);
await p.evaluate((i)=>window.__mdd.placeIn(i,8,-0.2,-0.6,-0.15,11),i);
await p.waitForTimeout(1500);await p.screenshot({path:'d0.png'});await p.waitForTimeout(1400);await p.screenshot({path:'d1.png'});
console.log(JSON.stringify(await est()));
await p.keyboard.down('w');await p.waitForFunction(()=>window.__c5abismo.indo(),null,{timeout:15000,polling:30});await p.keyboard.up('w');
let k=2;const quer=[4.5,7.5,9,10.5,16,31,33,46.6,48.5];for(const q of quer){const ok=await p.waitForFunction((q)=>!window.__c5abismo.indo()||window.__c5abismo.indo().s>=q,q,{timeout:30000,polling:30}).then(()=>1,()=>0);await p.screenshot({path:`d${k++}.png`});console.log(q,ok,JSON.stringify(await est()))}
await p.waitForFunction(()=>!window.__c5abismo.indo(),null,{timeout:30000,polling:30});await p.waitForTimeout(800);await p.screenshot({path:`d${k++}.png`});console.log(JSON.stringify(await est()));
await b.close();
