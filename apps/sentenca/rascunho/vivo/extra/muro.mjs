import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const S='/tmp/claude-0/s/744101831698/scratchpad';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:960,height:540}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=osqueficaram&titulo=0&intro=0&splash=0&lang=pt');
await p.waitForFunction(()=>window.__mdd?.boot?.().mode==='play',null,{timeout:90000});
await p.addStyleTag({content:'.clicktoplay{display:none!important}'});
const i=await p.evaluate(()=>{for(const f of ['portas','deslizar','conto1','conto2','conto3','cap4','fim4','sino5'])window.__mdd.setFlag(f);return window.__mdd.state().room});
for(const [k,d,z,y,pi] of [['longe',5.5,-50.5,-Math.PI/2,0.18],['perto',3,-53.2,-Math.PI/2,0.18]]){await p.evaluate(([i,d,z,y,pi])=>window.__mdd.placeIn(i,9.5-d,z,y,pi),[i,d,z,y,pi]);await p.waitForTimeout(1500);await p.screenshot({path:`${S}/m_${k}.png`});}
await b.close();
