import { createRequire } from 'node:module';import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b=await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto(`http://127.0.0.1:5321/?cap5=1&ir=oabismo&titulo=0&intro=0&splash=0&lang=pt`,{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>window.__mdd?.entao&&window.__mdd.boot().mode==='play',null,{timeout:90000});
await p.waitForTimeout(3000);
await p.evaluate(()=>{setInterval(()=>{for(const e of document.querySelectorAll('div'))if(e.children.length<6&&/^(Clique para jogar|WASD)/.test(e.textContent.trim()))e.style.display='none'},100);window.__c5abismo.acende(true);window.__mdd.setFlag('nota5')});
const i=await p.evaluate(()=>window.__mdd.state().room);
await p.evaluate((i)=>window.__mdd.placeIn(i,8,-0.2,-0.75,0.05,11),i);
let k=0;for(const w of [1800,900,900,900,700]){await p.waitForTimeout(w);await p.screenshot({path:`e${k++}.png`})}
await p.waitForTimeout(6000);
// as palavras do meio da calha, do olho sentado
const de=async(s)=>{await p.evaluate(([i,s])=>{const o=window.__c5abismo.noS(s);window.__mdd.placeIn(i,o.p.x,o.p.z,o.giro,-0.22,o.p.y)},[i,s]);await p.waitForTimeout(500);await p.screenshot({path:`e${k++}.png`});console.log(s,JSON.stringify(await p.evaluate(()=>window.__c5abismo.indo())))};
await de(46.6);
// da beirada
await p.evaluate((i)=>{const o=window.__c5abismo.noS(9);window.__mdd.placeIn(i,o.p.x+o.lat.x*1.3,o.p.z+o.lat.z*1.3,o.giro,-0.45,o.p.y+0.73)},i);await p.waitForTimeout(600);await p.screenshot({path:`e${k++}.png`});
await p.evaluate((i)=>{const o=window.__c5abismo.noS(50.9);const x=-11.75,z=-17.0;window.__mdd.placeIn(i,x,z,1.571,-0.05,o.p.y+0.73)},i);await p.waitForTimeout(700);await p.screenshot({path:`e${k++}.png`});
await b.close();
