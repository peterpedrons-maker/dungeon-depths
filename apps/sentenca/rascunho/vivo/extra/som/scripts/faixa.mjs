import { abre, grava } from './pw.mjs';
import { readFileSync } from 'node:fs';
const spec = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const out = process.argv[3];
const { browser, page, erros } = await abre();
await page.waitForTimeout(1500);
await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
for (const [n, L] of Object.entries(spec)) {
  const t0 = Date.now();
  const b = await page.evaluate(([s, o, d]) => window.__mdd.renderAudio(s, o, d), [L.secs, L.ops, L.dry ?? false]);
  grava(`${out}/${n}.wav`, b);
  console.log(n, ((Date.now() - t0) / 1000).toFixed(0) + ' s');
}
console.log('erros', erros.length, erros.slice(0, 3));
await browser.close();
