import {abre} from './base.mjs'; const pre=process.argv[2]; const o=await abre({w:1280,h:720}); const {p,vai}=o;
const v=async(n,x,z,ax,ay,az,h=1.6)=>{await p.evaluate(([i,x,z,y,q])=>window.__mdd.placeIn(i,x,z,y,q),[o.i,x,z,Math.atan2(-(ax-x),-(az-z)),Math.atan2(ay-h,Math.hypot(ax-x,az-z))]); await p.waitForTimeout(1500); await p.screenshot({path:`${pre}_${n}.png`})};
await v('ent',-7.6,-7,8.8,1.6,-8.6,2.6); await v('meio',-3,-8,8.8,1.2,-8.6); await v('manta',6.9,-10.4,8.6,.55,-12);
await o.b.close();
