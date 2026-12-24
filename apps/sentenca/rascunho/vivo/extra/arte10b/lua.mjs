import {abre} from './base.mjs'; const o=await abre({w:960,h:540}); const {p,vai,est}=o;
await vai(5.6,-9.4,9,-8.6,-.03); const t=Date.now(); while(Date.now()-t<25000){const e=await est(); if(e.z>-6&&Math.abs(e.z-e.zAlvo)<.04)break; await p.waitForTimeout(100)}
await p.screenshot({path:'lua0.png'}); await p.waitForTimeout(3000); await p.screenshot({path:'lua1.png'});
await vai(6.6,-9.3,9,-9.3,-.03); await p.waitForTimeout(800); await p.screenshot({path:'lua2.png'});
await p.evaluate(()=>window.__mdd.tool&&window.__mdd.tool('chalk')); await p.waitForTimeout(600); await p.screenshot({path:'lua3.png'});
await o.b.close();
