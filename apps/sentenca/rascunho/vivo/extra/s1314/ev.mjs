import fs from 'node:fs';import { createRequire } from 'node:module';import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b=await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p=await b.newPage({viewport:{width:320,height:180}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto(`http://127.0.0.1:5321/?cap5=1&ir=${process.argv[2]}&titulo=0&intro=0&splash=0&lang=pt`,{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>window.__mdd?.entao&&window.__mdd.boot().mode==='play',null,{timeout:90000});
console.log(await p.evaluate(fs.readFileSync(process.argv[3],'utf8')));await b.close();
