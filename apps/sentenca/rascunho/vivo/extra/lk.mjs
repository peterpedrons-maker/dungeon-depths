import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:640,height:360}});
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=abeira&titulo=0&intro=0&splash=0&lang=pt');
await p.waitForFunction(()=>window.__mdd?.boot?.().mode==='play',null,{timeout:80000});
console.log(await p.evaluate(()=>{const f=window.__mdd.flags(),r=window.__mdd.state().room;return JSON.stringify({r,conto1:f.conto1,conto2:f.conto2,portas:f.portas,deslizar:f.deslizar,sino5:f.sino5,atalho5:f.atalho5})}));await b.close();
