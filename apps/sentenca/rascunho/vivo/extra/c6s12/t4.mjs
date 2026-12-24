import { abre, erros } from './lib.mjs';
const { browser, page, vai, foto, i } = await abre('cap6=1&ir=abismo', 'O Abismo', 640, 360);
const est=()=>page.evaluate(()=>{const s=window.__mdd.state();return JSON.stringify([window.__mdd.rooms()[s.room]?.n,s.x,s.y,s.z,window.__mdd.flags().atravessar])});
console.log(i, await est());
await vai(-9.6,-6,-20,1.6,-6,-0.5); await page.waitForTimeout(3500); console.log(await est()); await foto('g0');
await page.keyboard.down('w');
for(let k=0;k<14;k++){await page.waitForTimeout(1000);console.log(k,await est());}
await foto('g1');
await page.keyboard.up('w');
await browser.close();console.log(erros);
