import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const lang=process.argv[2]??'pt', pula=process.argv[3];
const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=frionospes&titulo=0&intro=0&splash=0&lang='+lang);
await p.waitForFunction(()=>window.__mdd?.boot?.().mode==='play',null,{timeout:60000});
await p.addStyleTag({content:'.clicktoplay{display:none!important}'});
await p.evaluate(async()=>{const m=await import('/src/story/diary.ts');m.diary.addPage('nota');window.__d=m;window.__mdd.diary(true);});
const st=()=>p.evaluate(()=>[+window.__mdd.gemState().book.toFixed(2),window.__mdd.newPage?.()].join(' '));
let n=0;const foto=async()=>{await p.screenshot({path:`/tmp/claude-0/s/744101831698/scratchpad/s6/${lang}${pula??''}_${n++}.png`});};
const t0=Date.now();
await p.waitForFunction(()=>window.__mdd.gemState().book>=0.99,null,{timeout:20000});await p.waitForTimeout(500);await foto();console.log(await st());
if(pula){await p.keyboard.press(' ');await p.waitForTimeout(400);await foto();console.log('pulou',await st());}
else for(let i=0;i<14;i++){await p.waitForTimeout(500);if((await st()).endsWith('nota')===false){await foto();console.log('fim',Date.now()-t0);break;}if(i>1)await foto();}
await p.keyboard.press('ArrowLeft');await p.waitForTimeout(2500);await foto();console.log(await st());
await b.close();
