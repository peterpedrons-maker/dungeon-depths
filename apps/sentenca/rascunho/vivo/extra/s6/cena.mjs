import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const D='/tmp/claude-0/s/744101831698/scratchpad/s6/c_';
const p=await b.newPage({viewport:{width:960,height:540}});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERRO',e.message)});p.on('console',m=>m.type()==='error'&&console.log('CON',m.text().slice(0,300)));
const T0=Date.now();const lg=(...a)=>console.log(((Date.now()-T0)/1000).toFixed(0)+'s',...a);
await p.goto('http://127.0.0.1:5322/?cap5=1&ir=aguaparada&titulo=0&intro=0&splash=0&lang=pt&'+(process.argv[3]??''));
await p.waitForFunction(()=>window.__mdd?.boot?.().mode==='play',null,{timeout:60000});
await p.addStyleTag({content:'.clicktoplay{display:none!important}'});
const est=()=>p.evaluate(()=>{const e=window.__c5agua();return JSON.stringify({f:e.f,t:+e.t.toFixed(1),pensa:e.pensa,k:+e.doorK.toFixed(2),x:+e.x.toFixed(1),a:+e.alpha.toFixed(2),papel:e.papel.map(v=>+v.toFixed(1))})});
const i=await p.evaluate(()=>window.__mdd.rooms().findIndex(r=>JSON.stringify(r).includes('Água Parada')));lg('sala',i,await est());
const foto=async n=>{await p.screenshot({path:D+n+'.png'});};
await p.waitForTimeout(1500);await foto('0');
const modo=process.argv[2]??'vistas';
if(modo==='vistas'){const vs=[[-8,-4,-Math.PI*0.6,-0.12,3],[-7.2,-1,-Math.PI/2,-0.1,3],[1.4,-14.6,-Math.PI*0.72,0.05,1],[-6,-16,-Math.PI*0.62,0.02,1],[2,-14,0,0.05,1]];let n=1;
 for(const v of vs){await p.evaluate(([i,v])=>window.__mdd.placeIn(i,...v),[i,v]);await p.waitForTimeout(900);await foto(n++);}}
else{await p.evaluate(i=>window.__mdd.placeIn(i,-1.5,-15.4,-Math.PI*0.68,0.05,1),i);
 const vai=async(f,to=45000)=>{await p.waitForFunction(f=>window.__c5agua().f===f,f,{timeout:to});lg(f,await est());};
 await vai('tenta');
 await vai('solta');for(const t of [4]){await p.waitForFunction(t=>window.__c5agua().t>t||window.__c5agua().f!=='solta',t);await foto('2_'+t);}
 await vai('chao');await p.waitForTimeout(500);await foto('3');await p.evaluate(i=>window.__mdd.placeIn(i,0.2,-15.2,-Math.PI*0.68,0.05,1),i);
 await p.waitForFunction(()=>window.__mdd.inv().prompt,null,{timeout:15000}).catch(()=>{});lg('aviso',await p.evaluate(()=>JSON.stringify(window.__mdd.inv().prompt)));
 await p.keyboard.press('e');await vai('le');await p.waitForFunction(()=>window.__mdd.newPage()===null,null,{timeout:40000});await foto('4');
 await p.keyboard.press('j');await vai('pergunta');await p.waitForFunction(()=>document.querySelectorAll('.dlg-tile').length===3,null,{timeout:20000});await p.waitForTimeout(700);await foto('5');
 await vai('cala');await vai('vai');await p.waitForFunction(()=>window.__c5agua().t>2||window.__c5agua().f!=='vai');await foto('6');
 await vai('letra');for(const n of [1,2]){await p.waitForFunction(n=>window.__c5agua().pensa>=n,n,{timeout:30000});lg('pensou',n);}
 await p.waitForFunction(()=>window.__c5agua().doorK>=1,null,{timeout:30000});lg('porta',await est(),await p.evaluate(()=>JSON.stringify([window.__mdd.flags().nota5,window.__mdd.flags().nota5caiu])));await foto('7');}
await b.close();
