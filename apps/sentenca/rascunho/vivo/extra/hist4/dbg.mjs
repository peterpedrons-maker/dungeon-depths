import {F} from './praca.mjs';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio']});
const p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>console.log('ERRO',e.message));p.on('console',m=>/error/.test(m.type())&&console.log(m.text().slice(0,200)));
await p.goto('http://127.0.0.1:5388/?cap6=1&ir=osqueficaram&titulo=0&splash=0&lang=pt');
for(let i=0;i<20;i++){await p.waitForTimeout(5000);console.log(i,await p.evaluate(()=>[window.__mdd?.boot?.(),window.__mdd?.state?.()?.room,window.__mdd?.rooms?.()[window.__mdd?.state?.()?.room]?.n].map(x=>JSON.stringify(x)).join(' ').slice(0,200)).catch(e=>e.message.slice(0,80)));if(i==2)await p.screenshot({path:'jogo/dbg.png'})}
await b.close();
