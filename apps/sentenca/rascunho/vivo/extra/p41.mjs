import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const S='/tmp/claude-0/s/744101831698/scratchpad';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=ferrugem&titulo=0&intro=0&splash=0&lang=pt');
await p.waitForFunction(()=>window.__mdd?.boot?.().mode==='play'&&window.__c5ferro,null,{timeout:90000});
const i=await p.evaluate(()=>window.__mdd.state().room);
const SOL=await p.evaluate(()=>window.__c5ferro().SALA.solucao);
for(const [s,pr,r] of SOL){await p.evaluate(([s,pr,r])=>{const c=window.__c5ferro(),n=id=>c.SALA.calhas.find(x=>x.id===id).n;for(const k of [n(s),pr,n(r),'manivela'])c.toca(k)},[s,pr,r]);await p.waitForTimeout(300);await p.waitForFunction(()=>!window.__c5ferro().movendo,null,{timeout:20000});}
await p.waitForFunction(()=>window.__c5ferro().portinhola>.99,null,{timeout:20000});
const x=await p.evaluate(()=>window.__c5ferro().SALA.portinhola.x);
for(const [z,pi] of [[-2.2,-.5],[-1.5,-.7],[-1.0,-.85],[-0.6,-1.05]]){await p.evaluate(([i,x,z,pi])=>window.__mdd.placeIn(i,x,z,Math.PI,pi),[i,x,z,pi]);await p.waitForTimeout(1200);console.log(z,await p.evaluate(()=>window.__mdd.inv().prompt));}
await p.keyboard.press('e');await p.waitForTimeout(1500);
console.log(await p.evaluate(async()=>(await import('/src/story/diary.ts')).diaryStore.get().pages));
await b.close();
