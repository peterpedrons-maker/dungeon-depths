import { abre, browser } from './base.mjs';
const { page, i, ate, vai } = await abre('quemvemla', true);
const S = await page.evaluate(() => window.__c5quem().SALA);
await page.evaluate(() => window.__mdd.face(4));
const t0 = Date.now(); const T = () => ((Date.now() - t0) / 1000).toFixed(1);
const marca = () => page.evaluate(() => window.__mdd.troca().marca?.casa ?? null);
const ped = () => page.evaluate(() => Object.entries(window.__c5quem().pedras).map(([a, b]) => a + ':' + b.slice(0, 2).join('.')).join(' '));
for (const [l, k] of [['4', 1], ['2', 1], ['2', 1], ['5', 1], ['5', 1], ['1', 1], ['5', 0], ['2', 0]]) {
  const [x, z, nx, nz] = S.lugares[l].pedra;
  if (await page.evaluate(() => window.__mdd.painel().on)) await page.keyboard.press('e');
  const a = await ate(() => window.__mdd.quiz().why.dieState === 'hand' && window.__mdd.painel().k === 0, null, 15000);
  await vai(x + nx * 1.7, z + nz * 1.7, x, 1.0, z);
  const b = await ate(() => window.__mdd.inv().prompt === 'Tocar a pedra', null, 10000);
  await page.keyboard.press('e');
  const c = await ate(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1, null, 10000);
  const q = await page.evaluate((k) => window.__mdd.painel().tela(k), k);
  console.log(T(), l, k, a, b, c, q, 'face', await page.evaluate(() => window.__mdd.quiz().why.dieState), await page.evaluate(() => window.__mdd.state()).then((s) => s.face));
  if (!q) continue;
  await page.mouse.click(q[0], q[1]);
  for (let n = 0; n < 6; n++) { await page.waitForTimeout(700); console.log('   ', T(), await marca(), await ped(), await page.evaluate(() => window.__mdd.quiz().why.dieState)); }
}
await browser.close();
