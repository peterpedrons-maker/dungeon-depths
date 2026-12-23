import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const U='http://127.0.0.1:5321/';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const abre=async(q)=>{const p=await b.newPage({viewport:{width:480,height:270}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>m.type()==='error'&&er.push('c:'+m.text().slice(0,160)));
 await p.goto(U+q);await p.waitForFunction(()=>window.__mdd?.boot?.().mode==='play',null,{timeout:80000});await p.waitForTimeout(1500);return {p,er};};
if(process.argv[2]==='volta'){
 const {p,er}=await abre('?cap5=1&ir=abeira&titulo=0&intro=0&splash=0&lang=pt');
 console.log(await p.evaluate(()=>{const {SALA,...r}=window.__c5frio?.()??{};return JSON.stringify({r,sala:window.__mdd.state().room});}));
 const i=await p.evaluate(()=>window.__mdd.rooms().findIndex(r=>JSON.stringify(r).includes('Frio nos Pés')));
 await p.evaluate(i=>window.__mdd.placeIn(i,-1,5.75,Math.PI/2,0),i);await p.waitForTimeout(1500);
 console.log(await p.evaluate(()=>{const {SALA,...r}=window.__c5frio();return JSON.stringify(r)}));
 const onde=()=>p.evaluate(()=>{const c=window.__mdd.three().camera.position;return [window.__mdd.state().room,+c.x.toFixed(2),+c.y.toFixed(2),+c.z.toFixed(2)].join(' ')});
 console.log('sala em', await p.evaluate(()=>JSON.stringify(window.__mdd.rooms().slice(80,82))).then(s=>s.slice(0,500)));
 await p.keyboard.down('w');for(let k=0;k<12;k++){await p.waitForTimeout(1200);console.log(await onde());}await p.keyboard.up('w');
 await p.screenshot({path:'/tmp/claude-0/s/744101831698/scratchpad/s3/volta.png'});console.log('erros',er);
}else{
 const {p,er}=await abre('?ir=osqueficaram&titulo=0&intro=0&splash=0&lang=pt');
 console.log('normal: salas',await p.evaluate(()=>window.__mdd.rooms().length+' cap5? '+window.__mdd.rooms().some(r=>JSON.stringify(r).includes('Frio nos Pés'))),'erros',er);
}
await b.close();
