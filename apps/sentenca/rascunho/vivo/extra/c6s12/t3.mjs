import { abre, erros } from './lib.mjs';
const { browser, page, vai, foto } = await abre('cap6=1&ir=papelempe', 'Papel em Pé', 480, 270);
const est=()=>page.evaluate(()=>JSON.stringify([window.__mdd.nao().dado,window.__mdd.nao().quica,window.__mdd.state().die,window.__mdd.state().dieState]));
await page.keyboard.press('6');
for (const [x,z,a,b,c] of [[-4.7,-6.4,-4.7,4.9,-0.95],[-4.7,-7.5,-4.7,5.2,-0.95],[-4.7,-8.5,-4.7,5.2,-0.95],[-3.4,-7,-4.7,5,-0.95]]) {
  await page.waitForFunction(()=>window.__mdd.quiz().why.dieState==='hand',null,{timeout:20000});
  await vai(x,z,a,b,c); await page.waitForTimeout(700); await foto('p'+z);
  await page.evaluate(()=>window.__mdd.act());
  for(let k=0;k<6;k++){await page.waitForTimeout(350);console.log(k,await est());}
  await page.evaluate(()=>window.__mdd.act()); 
}
await browser.close();console.log(erros);
