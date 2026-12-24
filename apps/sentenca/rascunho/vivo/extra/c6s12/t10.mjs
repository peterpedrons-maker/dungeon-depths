import { abre, erros } from './lib.mjs';
const { browser, page, i } = await abre('cap6=1&ir=papelempe', 'Papel em Pé', 320, 180);
await page.keyboard.press('6'); await page.waitForTimeout(500);
for (const [x,z,a,b,c,ey,ep] of [[-4.7,-7,-4.7,5.35,-0.95,4,2],[-4.7,-7,-4.7,5.35,-0.95,-4,-2],[-6.4,-5,-4.7,5.35,-0.95,4,2],[-6.4,-5,-4.7,5.35,-0.95,-4,-2],[-6.4,-5,-4.7,5.35,-0.95,4,-3]]) {
  for (let k = 0; k < 80; k++) { const st = await page.evaluate(() => window.__mdd.quiz().why.dieState); if (st === 'hand') break; if (st === 'rest') await page.evaluate(() => window.__mdd.act()); await page.waitForTimeout(400); }
  await page.evaluate(([i, x, z, a, b, c, ey, ep]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)) + ey * Math.PI / 180, Math.atan2(b - 1.6, Math.hypot(a - x, c - z)) + ep * Math.PI / 180), [i, x, z, a, b, c, ey, ep]);
  await page.waitForTimeout(700);
  const m = await page.evaluate(() => JSON.stringify([window.__mdd.painel().magnet, window.__dbg]));
  const tr = await page.evaluate(() => new Promise((r) => { const out = []; console.log; window.__mdd.act(); let n = 0; const f = () => { const s = window.__mdd.state(); out.push(s.die.map((v) => +v.toFixed(2)).join()); if (++n > 45 || s.dieState === 'rest') r(out.join(' > ') + ' ' + JSON.stringify(window.__mdd.nao().dado)); else requestAnimationFrame(f); }; f(); }));
  console.log(x, z, ey, ep, m, tr);
}
await browser.close();
