import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:480,height:270}});p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=aguaparada&titulo=0&intro=0&splash=0&lang=pt');
await p.waitForFunction(()=>window.__mdd?.boot?.().mode==='play',null,{timeout:90000});
await p.addStyleTag({content:'.clicktoplay{display:none!important}'});
const st=()=>p.evaluate(()=>{const s=window.__mdd.state();return [s.room,+(s.x+9.45).toFixed(2),s.y,+(s.z+109.95).toFixed(2)]});
await p.evaluate(()=>window.__mdd.placeIn(82,6.8,-4,-Math.PI/2,0));
let n=0;
for(const [yaw] of [[-Math.PI/2],[Math.PI],[Math.PI/2],[Math.PI],[Math.PI/2]]){
 if(n){const s=await st();await p.evaluate(([x,z,y])=>window.__mdd.placeIn(82,x,z,y,0),[s[1]-28,s[3]-94,yaw]);}
 await p.waitForTimeout(500);await p.screenshot({path:`/tmp/claude-0/s/744101831698/scratchpad/s6/a_${n}.png`});
 await p.keyboard.down('w');let u='';for(let k=0;k<30;k++){await p.waitForTimeout(500);const s=await st();if(s[0]===83)break;if(k>2&&String(s)===u)break;u=String(s);}
 await p.keyboard.up('w');const s=await st();console.log(n++,JSON.stringify(s));if(s[0]===83)break;
}
await p.waitForTimeout(400);await p.screenshot({path:'/tmp/claude-0/s/744101831698/scratchpad/s6/a_9.png'});
await b.close();
