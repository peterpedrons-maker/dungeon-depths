import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const caso=process.argv[2], D='/tmp/claude-0/s/744101831698/scratchpad/l8f/';
const b=await chromium.launch(); const p=await b.newPage({viewport:{width:426,height:240}});
p.on('pageerror',e=>console.log('ERRO',e.message));
await p.goto('http://127.0.0.1:5322/?cap5=1&ir='+(caso==='sem'?'ferrugem':'comlicenca')+'&titulo=0&intro=0&splash=0&lang=pt');
await p.waitForFunction(()=>window.__mdd&&window.__c5cena8,null,{timeout:90000});
await p.evaluate(c=>{if(c==='sem')return;__mdd.setFlag('nota5');if(c==='ido'){__mdd.setFlag('licenca5dado');__mdd.setFlag('licenca5')}else __mdd.setFlag('licenca5dado')},caso);
await p.waitForTimeout(1500);
const i=85, est=()=>p.evaluate(()=>__c5cena8());
const vai=(x,z,ax,az)=>p.evaluate(([i,x,z,y])=>__mdd.placeIn(i,x,z,y,0),[i,x,z,Math.atan2(-(ax-x),-(az-z))]);
const ate=async(f,ms)=>{const t=Date.now();for(;;){const s=await est();if(f(s)||Date.now()-t>ms)return s;await p.waitForTimeout(40)}};
if(caso==='sem'||caso==='ido'){await vai(4,-2.6,4.95,-1);await p.waitForTimeout(2500);console.log(caso,JSON.stringify(await est()));await p.screenshot({path:D+caso+'.png'});}
if(caso==='frente'){await vai(4,-2.2,4.95,-1);await ate(s=>s.f==='anda'&&s.n>=5,25000);await vai(6.4,-6.6,6.4,-3);
 const a=await ate(s=>false,3500);const c=await ate(s=>false,2000);console.log('na frente: parado?',a.z.toFixed(2),c.z.toFixed(2),'n',a.n,c.n,'jogador',JSON.stringify(await p.evaluate(()=>__mdd.state().pos||__mdd.state().player||null)));
 await p.screenshot({path:D+'frente.png'});await vai(2.6,-6.6,6.4,-7);const d=await ate(s=>s.f==='fecha',12000);console.log('segue',d.f,'n',d.n,'a',d.a.toFixed(2));}
if(caso==='sai'){await vai(4,-2.2,4.95,-1);await ate(s=>s.f==='anda'&&s.n>=4,60000);await p.evaluate(i=>__mdd.placeIn(i-2,0,-3,0,0),i);await p.waitForTimeout(3500);await vai(1.4,-4.6,6,-5);await p.waitForTimeout(1500);console.log('saiu',JSON.stringify(await est()),await p.evaluate(()=>[__mdd.flags().licenca5,__mdd.state().room]));}
await b.close();
