import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader'],proxy:process.env.HTTPS_PROXY?{server:process.env.HTTPS_PROXY}:undefined});
const q=process.argv[2];
const p=await (await b.newContext({viewport:{width:480,height:270},ignoreHTTPSErrors:false})).newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
try{await p.goto('https://peterpedrons-maker.github.io/dungeon-depths/sentenca/?cap5=1&ir='+q+'&titulo=0&intro=0&splash=0&lang=pt',{timeout:40000});
await p.waitForTimeout(25000);console.log(q,await p.evaluate(()=>JSON.stringify([window.__mdd?.boot?.().mode,window.__mdd?.state?.().room,document.querySelectorAll('canvas').length])),er);
await p.screenshot({path:'/tmp/claude-0/s/744101831698/scratchpad/s3/noar_'+q+'.png'});}catch(e){console.log(q,e.message.slice(0,200))}
await b.close();
