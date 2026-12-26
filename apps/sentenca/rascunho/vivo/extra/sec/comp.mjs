// node comp.mjs <porta> <final> <pasta>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const [porta, id, out] = process.argv.slice(2);
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const page = await b.newPage({ viewport: { width: 640, height: 360 } });
page.on('pageerror', (e) => console.log('erro', e.message.slice(0, 300)));
await page.addInitScript(() => { let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
await page.goto(`http://127.0.0.1:${porta}/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 280000 });
await page.evaluate((i) => void window.__mdd.fim(i), id);
await page.waitForFunction(() => window.__mdd.fim()?.i >= 0, null, { timeout: 200000 });
await page.evaluate(() => void window.__mdd.fim(undefined, 0, 0, true));
await page.waitForFunction(() => window.__mdd.fimPreparo()?.acabou && !window.__mdd.fimPreparo().faltam, null, { timeout: 400000 });
await page.addStyleTag({ content: '[class*=skip], [class*=pular] { display: none !important }' });
await page.evaluate(() => window.__mdd.noHud?.(true));
const pl = await page.evaluate(() => window.__mdd.fim().planos);
for (let i = 0; i < pl.length; i++) {
  await page.evaluate((i) => void window.__mdd.fim(undefined, i, 0, true), i);
  await page.waitForFunction((i) => window.__mdd.fim()?.i === i, i, { timeout: 250000 });
  const N = Math.min(60, Math.floor(pl[i][1] * 6 * 0.93)); // (passos de 1/6 s)
  for (let k = 1; k <= N; k++) {
    const foto = k === Math.round(N * 0.35) || k === Math.round(N * 0.8);
    await page.evaluate(([t, f]) => new Promise((ok) => { window.__mdd.fimPasso(1 / 6, t); f ? requestAnimationFrame(() => requestAnimationFrame(ok)) : ok(); }), [100 + i * 60 + k / 6, foto]);
    if (foto) await page.screenshot({ path: `${out}/${String(i).padStart(2, '0')}_${pl[i][0]}_${k}.png`, timeout: 180000 });
  }
}
console.log('feito', pl.map((p) => p.slice(0, 2).join(' ')).join(', '));
await b.close();
