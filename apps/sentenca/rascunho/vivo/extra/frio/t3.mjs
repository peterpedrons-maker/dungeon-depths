import { abre } from './base.mjs';
const D='/tmp/claude-0/s/744101831698/scratchpad/frio/fotos/';
const { b, page, erros } = await abre('cap5=1&ir=frionospes');
const i = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Frio nos Pés')));
const vai = (x, z, a, bb, c) => page.evaluate(([i,x,z,a,b,c]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a-x), -(c-z)), Math.atan2(b-1.6, Math.hypot(a-x, c-z))), [i,x,z,a,bb,c]);
const E = () => page.evaluate(() => { const { SALA, ...r } = window.__c5frio(); return JSON.stringify({...r, die: window.__mdd.state?.().die, why: window.__mdd.quiz().why.dieState, inv: window.__mdd.inv().prompt}); });
await page.evaluate(() => setInterval(() => { for (const e of document.querySelectorAll('div')) if (!e.querySelector('canvas') && /Clique para jogar|WASD anda/i.test(e.textContent) && e.textContent.length < 160) e.style.display='none'; }, 100));
await page.evaluate(() => window.__c5frio().cai('C1'));
await page.waitForTimeout(3000);
await page.keyboard.press('2');
await vai(-5.2, -3.6, -5.2, 1.05, -1.75);
await page.waitForTimeout(500);
await page.screenshot({ path: D + 'p1.png' });
await page.keyboard.press('g');
for (let k=0;k<6;k++){ await page.waitForTimeout(500); console.log(await E()); }
await page.screenshot({ path: D + 'p2.png' });
await vai(-1, -12, -1, 3.2, 0); await page.waitForTimeout(700); await page.screenshot({ path: D + 'p3.png' });
await vai(0.5,-15,0.5,3,0); await page.waitForTimeout(700); await page.screenshot({path:D+'p4.png'}); console.log(erros); await b.close();
