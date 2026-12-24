// o celular: 667 × 375, com toque
import { browser, erros } from './base.mjs';
const c = await browser.newContext({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
const page = await c.newPage();
await page.goto('http://127.0.0.1:5321/?cap5=1&ir=parapeito&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 90000 });
await page.waitForTimeout(6000);
const i = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Parapeito')));
await page.evaluate((i) => window.__mdd.placeIn(i, -1, -1.9, Math.PI, 0, 0), i);
await page.waitForFunction(() => window.__mdd.inv().prompt === 'Tocar a lousa', null, { timeout: 15000 });
await page.keyboard.press('e');
await page.waitForFunction(() => window.__mdd.painel().on && window.__mdd.painel().k >= 1, null, { timeout: 15000 });
const p = await page.evaluate(() => Array.from({ length: 11 }, (_, k) => window.__mdd.painel().tela(k)));
console.log('passo entre casas (px CSS):', (p[1][0] - p[0][0]).toFixed(1), 'da borda:', p[0][0].toFixed(0), p[10][0].toFixed(0), 'y', p[0][1]);
let bons = 0;
for (let k = 0; k < 11; k++) {
  await page.touchscreen.tap(p[k][0] + (k % 2 ? 14 : -14), p[k][1] + 12); // (fora do meio, como um dedo)
  bons += await page.waitForFunction((k) => window.__c5parapeito().palavras[k] === 'acima', k, { timeout: 5000 }).then(() => 1, () => 0);
}
console.log('toques que pegaram a casa certa:', bons, 'de 11', erros);
await page.screenshot({ path: '/tmp/claude-0/s/744101831698/scratchpad/s1112/f12/celular.png' });
await browser.close();
