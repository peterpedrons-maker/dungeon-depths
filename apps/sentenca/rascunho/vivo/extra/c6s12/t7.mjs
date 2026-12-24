import { abre, erros } from './lib.mjs';
const { browser, page, i } = await abre('cap6=1&ir=porumtriz', 'Por um Triz', 320, 180);
await page.keyboard.press('6'); await page.waitForTimeout(500);
for (const [x,z,a,b,c] of [[-1.4,-3.6,1.05,8.65,-8.97],[0.4,-4,1.05,8.65,-8.97]]) for (const [ey,ep] of [[0,0],[4,2],[-4,-2],[4,-3],[-4,3],[0,-4],[0,4],[2,1],[-2,1]]) {
  await page.evaluate((i) => window.__mdd.placeIn(i, 0, -3, Math.PI, 0), i); await page.waitForTimeout(500);
  await page.evaluate(([i, x, z, a, b, c, ey, ep]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)) + ey * Math.PI / 180, Math.atan2(b - 1.6, Math.hypot(a - x, c - z)) + ep * Math.PI / 180), [i, x, z, a, b, c, ey, ep]);
  await page.waitForTimeout(700);
  console.log(x, z, ey, ep, await page.evaluate(() => JSON.stringify(window.__mdd.painel().magnet)+' '+JSON.stringify(window.__mdd.ray?.(6)??'')));
}
await browser.close();
