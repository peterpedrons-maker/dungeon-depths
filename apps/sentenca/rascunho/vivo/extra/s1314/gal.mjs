import { createRequire } from 'node:module';import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const D='/tmp/claude-0/s/744101831698/scratchpad/s1314/f/';
const b=await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=parapeito&titulo=0&intro=0&splash=0&lang=pt',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>window.__mdd?.entao&&window.__mdd.boot().mode==='play',null,{timeout:60000});await p.waitForTimeout(2500);
const i=await p.evaluate(()=>window.__mdd.state().room);
const S=await p.evaluate(()=>window.__c5parapeito().SALA);const [AX,AY,AZ]=S.do_abismo;const PY=S.pulpito.y+AY;console.log('PY',PY);
await p.addStyleTag({content:'body *:not(:has(canvas)):not(canvas){visibility:hidden!important}'});
const vai=(i,x,z,a,b,c,pes)=>p.evaluate(([i,x,z,a,b,c,pes])=>window.__mdd.placeIn(i,x,z,Math.atan2(-(a-x),-(c-z)),Math.atan2(b-1.6-pes,Math.hypot(a-x,c-z)),pes),[i,x,z,a,b,c,pes]);
await p.evaluate(()=>window.__mdd.setFlag('nota5'));
const fotos=async(n)=>{await vai(i,8+AX-1.5,3.2+AZ,8+AX,1.6,AZ,0);await p.waitForTimeout(3500);await p.screenshot({path:D+`gal_${n}.png`});
 await vai(i,0.2+AX,1.75+AZ,8+AX,1.2,0.6+AZ,PY);await p.waitForTimeout(3000);await p.screenshot({path:D+`pul_${n}.png`});};
console.log(JSON.stringify(S.pulpito),JSON.stringify(S.do_abismo));
if(process.argv[2]!=='corre'){await fotos('fechada');await p.evaluate((i)=>window.__mdd.skipRoom(i),i);await p.waitForTimeout(3000);await fotos('aberta');}
else{await p.evaluate((i)=>window.__mdd.skipRoom(i),i);await p.waitForTimeout(2500);
await vai(i,8+AX,1.6+AZ,8+AX,1.6,-4+AZ,0);await p.waitForTimeout(500);
await p.evaluate(()=>{window.__r=[];const f=()=>{const d=window.__c5abismo?.indo(),c=window.__c5abismo?.cena();if(d&&c.f!=='nada')window.__r.push([c.f,+(c.s-d.s).toFixed(2),+d.s.toFixed(1)]);requestAnimationFrame(f)};f()});
await p.keyboard.down('Shift');await p.keyboard.down('w');await p.waitForFunction((i)=>window.__mdd.state().room===i+1,i,{timeout:15000});await p.evaluate((i)=>{const g=()=>{if(window.__c5abismo.indo())return;const o=window.__mdd.w(i+1,0,0,0),s=window.__mdd.state(),q=window.__c5abismo.noS(4.2).p;window.__mdd.look(Math.atan2(-(q.x-s.x+o[0]),-(q.z-s.z+o[2])),-0.2);requestAnimationFrame(g)};g()},i);await p.waitForFunction(()=>window.__c5abismo.indo(),null,{timeout:12000});console.log('escorrega',JSON.stringify(await p.evaluate(()=>window.__c5abismo.cena())));await p.keyboard.up('w');await p.waitForTimeout(900);await p.screenshot({path:D+'corre.png'});await p.waitForTimeout(22000);
console.log(JSON.stringify(await p.evaluate(()=>({n:window.__r.length,min:Math.min(...window.__r.filter(r=>r[0]!=='fim').map(r=>r[1])),r:window.__r.filter((_,k)=>k%25===0).slice(0,16)}))));}
await b.close();
