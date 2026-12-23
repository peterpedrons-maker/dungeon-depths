import {abre} from './base.mjs';
const o=await abre(); const {p,est,vai,ate}=o; console.log('sala',o.i,JSON.stringify(await est()));
await vai(-7.5,-7,9,-8,-.05); await p.waitForTimeout(700); await p.screenshot({path:'1.png'});
await vai(3,-8.5,9,-9.2,-.08); await p.waitForTimeout(600); await p.screenshot({path:'2.png'});
await vai(6.6,-9.4,9,-9.4,-.05); let u=''; const t=Date.now(); while(Date.now()-t<14000){const e=await est(); const k=JSON.stringify(e).slice(0,260); if(k!==u){u=k; if(process.argv[2])console.log(((Date.now()-t)/1000).toFixed(1),k)} await p.waitForTimeout(400)}
await p.screenshot({path:'3.png'}); await vai(5.6,-9,9,-7.6,-.1); await p.waitForTimeout(500); await p.screenshot({path:'4.png'}); console.log(JSON.stringify(await est())); await o.b.close();
