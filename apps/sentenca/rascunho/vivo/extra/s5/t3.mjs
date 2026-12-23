import { abre } from './lib.mjs';
const { b,page,i,ate,erros,foto }=await abre(640,360,'abeira');
console.log(i);
const P=()=>page.evaluate(()=>{const m=window.__mdd;const s=m.state();return {room:s.room,pos:s.pos,yaw:s.yaw,feet:m.feet()}});
await page.evaluate(i=>window.__mdd.placeIn(i,-9.5,-2.25,Math.PI/2,0),i); await page.waitForTimeout(1200);
console.log(JSON.stringify(await P())); await foto('beira0');
await page.keyboard.down('w');
for(let k=0;k<14;k++){await page.waitForTimeout(1200);const p=await P();console.log(JSON.stringify(p));if(p.room===i+1)break}
await page.waitForTimeout(1500);
await page.keyboard.up('w'); await foto('beira1');
console.log(JSON.stringify(await P()),erros.slice(0,3)); await b.close();
