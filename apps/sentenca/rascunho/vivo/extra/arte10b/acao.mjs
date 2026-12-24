import {abre} from './base.mjs';
const pre=process.argv[2]; const o=await abre({w:960,h:540}); const {p,est,vai,ate}=o;
const foto=async n=>{await p.screenshot({path:`${pre}_${n}.png`})};
await vai(5.5,-7.2,9,-9,-.05); await p.waitForTimeout(1500); await foto('escreve0');
await vai(6.4,-8.6,9,-8.2,-.05); await ate(e=>e.pronto,60000);
await vai(6.6,-8.6,9,-7.2,-.1); await p.waitForTimeout(9500); for(let k=0;k<4;k++){await foto('gesto'+k); await p.waitForTimeout(600)}
await vai(7.1,-9.6,9,-9.6,-.02); await p.evaluate(()=>window.__mdd.tool('chalk')); await p.waitForTimeout(400); await foto('casa'); await o.escreve('voce escrivao perg');
await vai(5.6,-7.4,9,-7.6,-.06); let n=0; const t=Date.now(); while(Date.now()-t<60000){const e=await est(); if(e.ocupado&&n<4&&Math.abs(e.z+7)<.9){await foto('faz'+n);n++;await p.waitForTimeout(700)} if(e.naParede&&!e.ocupado)break; await p.waitForTimeout(150)}
await p.waitForTimeout(1500); await foto('resp'); await o.b.close();
