import { abre } from './base.mjs';
const { b, page, erros } = await abre('cap5=1&ir=frionospes');
console.log(await page.evaluate(() => JSON.stringify(window.__mdd.rooms()).slice(-600)));
await page.screenshot({ path: new URL('t1.png', import.meta.url).pathname });
console.log('erros', erros); await b.close();
