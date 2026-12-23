import {abre} from './base.mjs';
const o=await abre({w:640,h:360,flags:['nota5','licenca5dado','licenca5','sofa5']}); const {p,i,est,vai,ate}=o;
const fl=()=>p.evaluate(()=>{const f=window.__mdd.flags();return Object.keys(f).filter(k=>/^sofa/.test(k)&&f[k]).join(' ')});
const outra=()=>p.evaluate(i=>window.__mdd.placeIn(i-1,2,-3,0,0),i);
await vai(0,-7,9,-8,0); await p.waitForTimeout(800); await outra(); await p.waitForTimeout(2500); console.log('saiu sem chegar perto: presente',(await est()).presente,'|',await fl());
await vai(6.6,-9.4,9,-9.4,-.05); console.log('perto, pronto',await ate(e=>e.pronto,25000)); await outra(); console.log('saiu depois: foi embora em',await ate(e=>!e.presente,12000),'|',await fl());
await vai(5.5,-8,9,-7.4,-.1); await p.waitForTimeout(1500); await p.screenshot({path:'vazio.png'}); console.log('voltou: presente',(await est()).presente,'|',await fl());
await p.reload(); await p.waitForFunction(()=>window.__mdd&&window.__c5sofa,null,{timeout:50000}); await p.waitForTimeout(4000); console.log('recarregou: presente',(await est()).presente,'|',await fl()); await o.b.close();
