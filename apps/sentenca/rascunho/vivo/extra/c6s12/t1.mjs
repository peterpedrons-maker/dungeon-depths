import { abre, erros } from './lib.mjs';
{ const { browser, page, i, vai, foto } = await abre('cap6=1&ir=papelempe', 'Papel em Pé');
console.log('i', i, await page.evaluate(() => JSON.stringify(window.__mdd.state?.() ?? {}).slice(0, 400)));
await foto('s1_entrada');
await vai(4.5, -5, 3, 1.8, -13); await page.waitForTimeout(1500); await foto('s1_e1');
await vai(-3, -3, -7, 1.6, -2.5); await page.waitForTimeout(1500); await foto('s1_sw');
await vai(-6.3, -2.5, -25, 0.5, -2.5); await page.waitForTimeout(1500); await foto('s1_fresta');
await vai(-3, -8, -4.7, 4.6, -1); await page.waitForTimeout(1500); await foto('s1_misula');
await vai(0, -10, 0, 2.5, -18); await page.waitForTimeout(1500); await foto('s1_porta');
await browser.close(); }
{ const { browser, page, i, vai, foto } = await abre('cap6=1&ir=porumtriz', 'Por um Triz');
console.log('i', i);
await foto('s2_entrada');
await vai(-2, -3.5, -1, 5, -10); await page.waitForTimeout(1500); await foto('s2_torre');
await vai(4, -3.4, 3.5, 2, -10); await page.waitForTimeout(1500); await foto('s2_alcova');
await vai(-6, -1, -6, 1.6, -8); await page.waitForTimeout(1500); await foto('s2_passagem');
await vai(-2, -13, -2, 2.6, -18); await page.waitForTimeout(1500); await foto('s2_porta');
await browser.close(); }
console.log(erros.slice(0, 6));
