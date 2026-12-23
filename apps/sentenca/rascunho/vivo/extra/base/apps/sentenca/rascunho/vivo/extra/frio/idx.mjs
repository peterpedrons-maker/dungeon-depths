import { abre } from './base.mjs';
const { b, page } = await abre('cap5=1&ir=frionospes',320,180);
console.log(await page.evaluate(() => window.__mdd.rooms().findIndex((r) => r.n === 'Frio nos Pés')+1)); await b.close();
