import {abre} from './base.mjs';
const o=await abre({w:1280,h:720}); const {p,vai,ate}=o;
await vai(6.4,-8.6,9,-8.2,-.05); console.log('pronto',await ate(e=>e.pronto,40000));
const v=async(n,x,z,ax,ay,az)=>{await p.evaluate(([i,x,z,y,q])=>window.__mdd.placeIn(i,x,z,y,q),[o.i,x,z,Math.atan2(-(ax-x),-(az-z)),Math.atan2(ay-1.6,Math.hypot(ax-x,az-z))]); await p.waitForTimeout(1500); await p.screenshot({path:n+'.png'})};
await v('sofa_1_sentado',6.4,-7.5,8.55,.95,-6.1);
await vai(7.1,-9.6,9,-9.6,-.02); await p.evaluate(()=>window.__mdd.tool('chalk')); await p.waitForTimeout(400); await o.escreve('voce escrivao perg'); await vai(5.6,-7.4,9,-7.4,-.08);
console.log('resp',await ate(e=>e.naParede&&!e.ocupado,60000)); await p.waitForTimeout(1500); await v('sofa_2_resposta',5.7,-7.6,9,1.15,-7.2);
await o.b.close();
