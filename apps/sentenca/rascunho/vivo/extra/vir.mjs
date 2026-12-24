import { createRequire } from 'node:module';import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b=await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=abismo&titulo=0&intro=0&splash=0&lang=pt');
await p.waitForFunction(()=>window.__mdd?.boot().mode==='play',null,{timeout:70000});
console.log(await p.evaluate(()=>{const s=window.__mdd.state().room;const r=window.__mdd.rooms();return JSON.stringify([s,r[s]?.n])}));
await p.waitForTimeout(15000);await p.screenshot({path:'/tmp/claude-0/s/744101831698/scratchpad/vir.png'});await b.close();
