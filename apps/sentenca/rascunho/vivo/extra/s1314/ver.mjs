// uso: node ver.mjs sala saida.png  'js inicial' x,z,ax,ay,az,feet;...   (locais)
import { createRequire } from 'node:module';import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [,, sala, nome, pre, vistas, esp='900', larg='640', alt='360']=process.argv;
const b=await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p=await b.newPage({viewport:{width:+larg,height:+alt}});p.on('pageerror',e=>console.log('ERRO',e.message));p.on('console',m=>m.type()==='error'&&console.log('C',m.text().slice(0,200)));
await p.addInitScript(()=>{const g=Storage.prototype.getItem;const r=JSON.stringify(Object.fromEntries(Array.from({length:40},(_,k)=>[`q${k}`,{tries:1,ok:true,wait:false}])));Storage.prototype.getItem=function(k){return /quiz/.test(k)?r:g.call(this,k)}});
await p.goto(`http://127.0.0.1:5321/?cap5=1&ir=${sala}&titulo=0&intro=0&splash=0&lang=pt`,{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>window.__mdd?.entao&&window.__mdd.boot().mode==='play',null,{timeout:90000});
await p.waitForTimeout(6000);
const i=await p.evaluate(()=>window.__mdd.state().room);console.log('sala',i);
await p.evaluate(()=>{setInterval(()=>{for(const e of document.querySelectorAll('div')){if(e.children.length<6&&/^Clique para jogar/.test(e.textContent.trim()))e.style.display='none'}},100)});
if(pre)console.log(JSON.stringify(await p.evaluate(pre)));
let k=0;for(const v of vistas.split(';')){if(v.startsWith('!')){console.log(JSON.stringify(await p.evaluate(v.slice(1))));continue}
if(v.startsWith('#')){await p.waitForTimeout(+v.slice(1));continue}
if(v.startsWith('_')){await p.keyboard.down(v.slice(1));continue}
if(v.startsWith('^')){await p.keyboard.up(v.slice(1));continue}
if(v==='@'){await p.screenshot({path:`${nome}${k++}.png`});continue}
const [x,z,a,by,c,f]=v.split(',').map(Number);await p.evaluate(([i,x,z,a,b,c,feet])=>window.__mdd.placeIn(i,x,z,Math.atan2(-(a-x),-(c-z)),Math.atan2(b-1.6-(feet??0),Math.hypot(a-x,c-z)),feet),[i,x,z,a,by,c,f]);
await p.waitForTimeout(+esp);await p.screenshot({path:`${nome}${k++}.png`})}
await b.close();
