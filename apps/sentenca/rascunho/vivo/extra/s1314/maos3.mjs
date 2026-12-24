import { createRequire } from 'node:module';import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b=await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
for(const modo of ['controle']){
const c=await b.newContext(modo==='toque'?{viewport:{width:568,height:262},hasTouch:true,isMobile:true}:{viewport:{width:320,height:180}});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERRO',e.message));
if(modo==='controle')await p.addInitScript(()=>{const g={id:'Xbox (STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0})),timestamp:1};window.__g=g;navigator.getGamepads=()=>{g.timestamp=performance.now();return [g,null,null,null]};setTimeout(()=>window.dispatchEvent(Object.assign(new Event('gamepadconnected'),{gamepad:g})),500)});
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=oabismo&titulo=0&intro=0&splash=0&lang=pt',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>window.__mdd?.entao&&window.__mdd.boot().mode==='play',null,{timeout:60000});await p.waitForTimeout(3000);
const i=await p.evaluate(()=>window.__mdd.state().room);
const cdp=await c.newCDPSession(p);
const mao=async(x,y)=>{if(modo==='toque'){if(mao.on)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});mao.on=!!(x||y);if(mao.on){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:90,y:190}]});for(let k=1;k<=6;k++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:90+x*60*k/6,y:190+y*60*k/6}]})}}
else{await p.evaluate(([x,y])=>{const g=window.__g;g.axes[0]=x;g.axes[1]=y},[x,y])}};
const no=(s)=>p.evaluate(([i,s])=>{const o=window.__c5abismo.noS(s);window.__mdd.placeIn(i,o.p.x,o.p.z,o.giro,0,o.p.y)},[i,s]);
if(modo==='controle'){await p.evaluate(()=>{window.__g.buttons[0]={pressed:true,touched:true,value:1}});await p.waitForTimeout(400);await p.evaluate(()=>{window.__g.buttons[0]={pressed:false,touched:false,value:0}})}
await no(2);await p.waitForTimeout(600);await mao(0,-1);
for(let k=0;k<4;k++){await p.waitForTimeout(700);console.log(JSON.stringify(await p.evaluate((i)=>({s:window.__mdd.state().x-window.__mdd.w(i,0,0,0)[0],z:window.__mdd.state().z-window.__mdd.w(i,0,0,0)[2],v:[window.__mdd.state().vx,window.__mdd.state().vz],pes:window.__mdd.feet(),e:window.__c5abismo.indo(),pr:window.__mdd.inv().prompt,q:window.__mdd.quiz?.().on}),i)))}
console.log(modo,'entra na calha:',await p.waitForFunction(()=>window.__c5abismo.indo(),null,{timeout:9000}).then(()=>1,()=>0));
await no(10);for(let k=0;k<1;k++){await p.waitForTimeout(700);console.log(JSON.stringify(await p.evaluate(()=>window.__c5abismo.indo())))}
await mao(0,0);await no(10);await p.waitForTimeout(300);await mao(0,1);await p.waitForTimeout(3000);console.log(modo,'para tras',JSON.stringify(await p.evaluate(()=>window.__c5abismo.indo())));
await mao(0,0);await no(10);await p.waitForTimeout(300);await mao(0.72,0.72);await p.waitForTimeout(2500);console.log(modo,'para tras e direita: na beirada?',JSON.stringify(await p.evaluate((i)=>({i:window.__c5abismo.indo(),x:window.__mdd.state().x-window.__mdd.w(i,0,0,0)[0],pes:window.__mdd.feet()}),i)));
await mao(0,0);await c.close()}
await b.close();
