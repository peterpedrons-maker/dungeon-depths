
import {abre} from './base.mjs';
const o=await abre({flags:['nota5','licenca5dado','licenca5','sofa5']}); const {p,est,vai,ate}=o; 
await vai(-1.5,-9.2,9,-8.5,-.03); console.log('pronto',await ate(e=>e.pronto,20000)); await p.screenshot({path:'t/r1.png'});
await vai(5.2,-8.6,9,-7.6,-.05); await p.waitForTimeout(500); await p.screenshot({path:'t/r2.png'});
await vai(7.1,-9.6,9,-9.6,-.02); await p.evaluate(()=>window.__mdd.tool('chalk')); await p.waitForTimeout(400);
const n=await o.escreve('voce quem'); console.log('riscos',n); const t=Date.now(); let u='';
let ph=0; while(Date.now()-t<26000){const e=await est(); const k=JSON.stringify([e.lidas,e.ocupado,e.naParede,e.pend,+e.z.toFixed(1)]); if(k!==u){u=k; console.log(((Date.now()-t)/1000).toFixed(1),k)} if(!ph&&e.ocupado&&e.z<-6.7){ph=1;await vai(6.2,-8.3,9,-7.2,-.05);await p.screenshot({path:'t/r8.png'})} if(e.naParede&&!e.ocupado)break; await p.waitForTimeout(250)}
await p.screenshot({path:'t/r3.png'}); await vai(5.6,-8,9,-7.3,-.05); await p.waitForTimeout(500); await p.screenshot({path:'t/r4.png'}); await vai(6.3,-5.6,8.6,-5.8,-.25); await p.waitForTimeout(500); await p.screenshot({path:"t/r5.png"}); const p0=Date.now(); await vai(2.6,-8.4,9,-7.4,-.04); console.log("palavra",await ate(e=>e.escreveu&&!e.ocupado,45000)); await p.screenshot({path:"t/r6.png"}); await vai(5.6,-7.4,9,-7,-.02); await p.waitForTimeout(500); await p.screenshot({path:"t/r7.png"}); await o.b.close();
