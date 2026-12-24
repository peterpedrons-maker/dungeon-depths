import { createRequire } from 'node:module';import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b=await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const c=await b.newContext({viewport:{width:320,height:180}});const p=await c.newPage();p.on('pageerror',e=>console.log('ERRO',e.message));
const PLAY=process.argv[2];
await p.addInitScript((PLAY)=>{ if(sessionStorage.getItem('feito'))return;sessionStorage.setItem('feito','1');sessionStorage.setItem(PLAY,'1');
localStorage.setItem('mdd-slot1-progress',JSON.stringify({flags:{intro:true,caiu:true,dado:true,caderno:true,giz:true,fogo:true,dois:true,passagem1:true,passagem2:true,passagem3:true,nota5:true,abismo5:true,eco:true},burned:{}}));
localStorage.setItem('mdd-slot1-meta',JSON.stringify({room:90,roomName:'O Abismo',x:-0.94,z:-24.5,feet:6.02,yaw:1.57,solvedHere:true,bonus:[],gems:0,time:100,chapter:4,duro:true,done:[],metade:1,fora:[],face:3,at:Date.now()}));},PLAY);
await p.goto('http://127.0.0.1:5321/?cap5=1&splash=0&titulo=0&lang=pt',{waitUntil:'domcontentloaded'});
const est=()=>p.evaluate(()=>({modo:window.__mdd?.boot().mode,s:window.__c5abismo?.indo?.(),sala:window.__mdd?.state().room,pes:window.__mdd?.feet?.(),meta:JSON.parse(localStorage.getItem('mdd-slot1-meta')||'null')}));
await p.waitForFunction(()=>window.__mdd&&window.__mdd.boot().mode==='play',null,{timeout:20000}).catch(()=>p.evaluate(()=>console.log(1)).then(()=>p.screenshot({path:'salvo.png'})));
await p.mouse.click(160,90);await p.keyboard.press('Enter');await p.waitForTimeout(2000);
for(let i=0;i<7;i++){const e=await est();delete e.meta?.thumb;console.log(JSON.stringify(e).slice(0,420));await p.waitForTimeout(3500)}
await b.close();
