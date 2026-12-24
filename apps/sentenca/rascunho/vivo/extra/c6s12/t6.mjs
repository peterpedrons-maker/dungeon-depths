import { abre, erros } from './lib.mjs';
const roda = async (q, nome, casos) => {
  const { browser, page, i } = await abre(q, nome, 320, 180);
  await page.keyboard.press('6'); await page.waitForTimeout(500);
  for (const [id, x, z, a, b, c] of casos) {
    const out = [];
    for (const [ey, ep] of [[4, 2], [-4, -2], [4, -3], [-4, 3]]) {
      for (let k = 0; k < 80; k++) { const st = await page.evaluate(() => window.__mdd.quiz().why.dieState); if (st === 'hand') break; if (st === 'rest') await page.evaluate(() => window.__mdd.act()); await page.waitForTimeout(500); }
      await page.evaluate(([i, x, z, a, b, c, ey, ep]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)) + ey * Math.PI / 180, Math.atan2(b - 1.6, Math.hypot(a - x, c - z)) + ep * Math.PI / 180), [i, x, z, a, b, c, ey, ep]);
      await page.waitForTimeout(600);
      await page.evaluate(() => window.__mdd.act());
      const r = await page.waitForFunction(() => window.__mdd.nao().dado?.id, null, { timeout: 20000 }).then((h) => h.jsonValue(), () => 'nada');
      out.push(r);
      await page.evaluate(() => window.__mdd.act());
    }
    console.log(id, '←', out.join(' '));
  }
  await browser.close();
};
if (process.argv[2] === '1') await roda('cap6=1&ir=papelempe', 'Papel em Pé', [['peso', -4.7, -7, -4.7, 5.45, -1.65], ['peso', -3, -8, -4.7, 5.45, -1.65], ['peso', -6.4, -5, -4.7, 5.45, -1.65]]);
else await roda('cap6=1&ir=porumtriz', 'Por um Triz', [['Q2', -1.4, -3.6, 1.05, 8.65, -8.97], ['Q2', 0.4, -4, 1.05, 8.65, -8.97], ['peso3', 5.8, -6, 3.5, 0.75, -7.1], ['Q1', -1.4, -4.4, 1.05, 6.75, -8.97],['Q1', -3, -3.4, 1.05, 6.75, -8.97]]);
console.log(erros);
