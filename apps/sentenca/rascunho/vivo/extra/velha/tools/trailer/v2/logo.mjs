// o plano 18: o logo (logo.html, servido pelo vite para importar a grade de src/ui/logo.ts), quadro a quadro
import { createRequire } from 'module';
import { encoder, OUT, URL0, FPS } from './lib.mjs';
const require = createRequire(new URL('../../../package.json', import.meta.url));
const { chromium } = require('playwright');
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
page.on('pageerror', (e) => console.log('ERR', e.message));
await page.goto(URL0 + 'tools/trailer/v2/logo.html');
await page.waitForFunction(() => window.__ready, null, { timeout: 60000 });
const enc = encoder(OUT + 'clips/p18.mp4');
for (let f = 0; f < 120; f++) {
  await page.evaluate((t) => { window.__T = t; window.__draw(); }, f / FPS);
  await enc.put(await page.screenshot({ type: 'jpeg', quality: 96 }));
}
await enc.close();
await browser.close();
console.log('ok logo');
