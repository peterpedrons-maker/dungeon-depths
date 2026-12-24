import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const S='/tmp/claude-0/s/744101831698/scratchpad/c6';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
await Promise.all([['s1','ir=papelempe'],['s2','ir=porumtriz']].map(async([n,q])=>{
 const c=await b.newContext({viewport:{width:960,height:540},serviceWorkers:'block'});const p=await c.newPage();let e=0;p.on('pageerror',x=>{e++;console.log(n,'ERRO',x.message.slice(0,200))});
 await p.goto(`http://127.0.0.1:5321/?cap6=1&${q}&titulo=0&intro=0&splash=0&lang=pt`);await p.waitForTimeout(32000);await p.screenshot({path:`${S}/${n}.png`});console.log(n,'erros',e, await p.evaluate(()=>Object.keys(globalThis.__mdd??{}).join(' ').slice(0,900)));await c.close();}));
await b.close();
