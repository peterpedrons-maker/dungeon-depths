
import {abre} from './base.mjs';
const o=await abre({flags:['nota5','licenca5dado','licenca5','sofa5']}); const {p,est,vai,ate}=o; 
await vai(-1.5,-9.2,9,-8.5,-.03); console.log('pronto',await ate(e=>e.pronto,20000)); await p.screenshot({path:'1.png'});
await vai(5.2,-8.6,9,-7.6,-.05); await p.waitForTimeout(500); await p.screenshot({path:'2.png'});
await vai(7.1,-9.6,9,-9.6,-.02); await p.evaluate(()=>window.__mdd.tool('chalk')); await p.waitForTimeout(400);
const n=await o.escreve('voce quem'); console.log('riscos',n); const t=Date.now(); let u='';
while(Date.now()-t<26000){const e=await est(); const k=JSON.stringify([e.lidas,e.ocupado,e.naParede,e.pend,+e.z.toFixed(1)]); if(k!==u){u=k; console.log(((Date.now()-t)/1000).toFixed(1),k)} if(e.naParede&&!e.ocupado)break; await p.waitForTimeout(250)}
await p.screenshot({path:'3.png'}); await vai(5.6,-8,9,-7.3,-.05); await p.waitForTimeout(500); await p.screenshot({path:'4.png'}); await o.b.close();
