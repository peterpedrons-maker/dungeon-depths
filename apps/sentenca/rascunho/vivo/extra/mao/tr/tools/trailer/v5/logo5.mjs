// o logo SENTENÇA com «Coming soon» (tools/trailer/v2/logo.html, servido pelo vite), quadro a quadro a 24 qps, 4 s: clips/logo.mp4
import { createRequire } from 'module';
import { encoder, OUT, URL0, FPS } from './lib5.mjs';
const require = createRequire(new URL('../../../package.json', import.meta.url));
const { chromium } = require('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
page.on('pageerror', (e) => console.log('ERR', e.message));
await page.goto(URL0 + 'tools/trailer/v2/logo.html');
await page.waitForFunction(() => window.__ready, null, { timeout: 120000 });
const enc = encoder(OUT + 'clips/logo.mp4');
for (let f = 0; f < 4 * FPS; f++) {
  await page.evaluate((t) => { window.__T = t; window.__draw(); }, f / FPS);
  await enc.put(await page.screenshot({ type: 'jpeg', quality: 96 }));
}
await enc.close();
await browser.close();
console.log('ok logo');
