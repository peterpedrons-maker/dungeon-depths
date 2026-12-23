import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const D='/tmp/claude-0/s/744101831698/scratchpad/s6/';
const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=frionospes&titulo=0&intro=0&splash=0&lang='+(process.argv[2]??'pt'));
await p.waitForFunction(()=>window.__mdd?.boot?.().mode==='play',null,{timeout:60000});
await p.addStyleTag({content:'.clicktoplay{display:none!important}'});
console.log(await p.evaluate(async()=>{const {diary,diaryStore}=await import('/src/story/diary.ts');const {ROOM_AUTOS}=await import('/src/story/autos.ts');
 const {CAMINHO}=await import('/src/scene/plan.ts');CAMINHO.flat().slice(0,-2).forEach((n,i)=>i%9!==5&&diary.visitRoom('Sala '+(i+1)+' · '+n));const r=diaryStore.get().rooms;r.forEach((n,i)=>{if(i%7!==3&&ROOM_AUTOS[n.replace(/^Sala \d+ · /,'')])diary.markAutos(n)});
 const L=(await import('/src/book/pages.ts')).layout;const a=L(diaryStore.get());diary.folhaAutos();const d=L(diaryStore.get());
 window.__s=diaryStore;return JSON.stringify([r.length,a.mapAt,a.autosAt,d.mapAt,d.autosAt,d.autosN]);}));
const abre=async(on)=>{await p.evaluate(o=>window.__mdd.diary(o),on);await p.waitForFunction(o=>o?window.__mdd.gemState().book>=0.99:window.__mdd.gemState().book<=0.01,on,{timeout:20000});await p.waitForTimeout(500);};
await abre(true);await p.screenshot({path:D+'a0.png'});console.log('estado',await p.evaluate(()=>window.__s.get().folhaAutos));
for(const n of [1,2]){await p.keyboard.press('ArrowRight');await p.waitForTimeout(2200);await p.screenshot({path:D+`a${n}.png`});}
await p.keyboard.press('Home');await p.waitForTimeout(3500);await p.screenshot({path:D+'a3.png'});
await b.close();
