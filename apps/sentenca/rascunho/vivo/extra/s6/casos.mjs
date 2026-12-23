import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>console.log('ERRO',e.message));
const T0=Date.now();const lg=(...a)=>console.log(process.argv[2],((Date.now()-T0)/1000).toFixed(0)+'s',...a);
await p.goto('http://127.0.0.1:5322/?cap5=1&ir=aguaparada&titulo=0&intro=0&splash=0&lang=pt');
await p.waitForFunction(()=>window.__mdd?.boot?.().mode==='play',null,{timeout:60000});
const est=()=>p.evaluate(()=>{const e=window.__c5agua();return JSON.stringify({f:e.f,pensa:e.pensa,k:+e.doorK.toFixed(2),a:+e.alpha.toFixed(2),papel:e.papel.map(v=>+v.toFixed(1)),dlg:document.querySelectorAll('.dlg-tile').length})});
const i=await p.evaluate(()=>window.__mdd.rooms().findIndex(r=>JSON.stringify(r).includes('Água Parada')));
const vai=async(f,to=40000)=>{await p.waitForFunction(f=>window.__c5agua().f===f,f,{timeout:to}).catch(()=>lg('NAO CHEGOU',f));lg(f,await est());};
const poe=(x,z)=>p.evaluate(([i,x,z])=>window.__mdd.placeIn(i,x,z,-Math.PI*0.68,0.05,1),[i,x,z]);
const segura=async()=>{await p.keyboard.down('Space');await p.waitForTimeout(2500);await p.keyboard.up('Space');};
if(process.argv[2]==='pula'){
 await poe(0.2,-15.2);await vai('solta');await segura();await vai('chao',8000);
 await p.waitForFunction(()=>window.__mdd.inv().prompt);await p.keyboard.press('e');await vai('le');await p.waitForTimeout(1500);await p.keyboard.press('Space');await p.waitForFunction(()=>window.__mdd.newPage()===null,null,{timeout:20000});await p.keyboard.press('j');
 await vai('pergunta');await p.waitForTimeout(1200);await segura();await vai('letra',8000);await vai('fim');await p.waitForFunction(()=>window.__c5agua().doorK>=1);lg(await est());
}else{
 // caiu, e o jogo fechou: a folha está na margem
 await p.evaluate(()=>{window.__mdd.setFlag('nota5caiu',true);window.__c5agua().recarrega();});await vai('chao',8000);
 // pegou, e o jogo fechou antes da pergunta: volta na pergunta; anda para longe antes: ele espera
 await p.evaluate(async()=>{const {diary}=await import('/src/story/diary.ts');diary.addPage('nota');diary.readPage();window.__c5agua().recarrega();});
 await p.evaluate(i=>window.__mdd.placeIn(i,-8.5,-3,0,0,3),i);await vai('volta',8000);await p.waitForTimeout(4000);lg('longe, espera:',await est());
 await poe(0.2,-15.2);await vai('pergunta');
 // acabou, e voltou
 await p.evaluate(()=>{window.__mdd.setFlag('nota5',true);window.__c5agua().recarrega();});await vai('fim',8000);await p.waitForFunction(()=>window.__c5agua().doorK>=1);lg('tudo feito:',await est());
}
await b.close();
