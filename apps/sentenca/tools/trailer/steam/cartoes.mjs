// os cartões do trailer da Steam (cartoes.html): node tools/trailer/steam/cartoes.mjs [cartão…]  → OUT/clips/cartao_<nome>.mp4
import { createRequire } from 'module';
import { encoder, OUT, URL0, FPS, LANG } from './lib.mjs';
const { chromium } = createRequire(new URL('../../../package.json', import.meta.url))('playwright');
const b = await chromium.launch({ executablePath: process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const page = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
page.on('pageerror', (e) => console.log('ERRO', e.message));
await page.goto(`${URL0}tools/trailer/steam/cartoes.html?lang=${LANG}`);
await page.waitForFunction(() => window.__ready, null, { timeout: 60000 });
const P = await page.evaluate(() => window.__planos), q = process.argv.slice(2);
for (const [n, s] of Object.entries(P)) {
  if (q.length && !q.includes(n)) continue;
  const enc = encoder(OUT + `clips/cartao_${n}.mp4`);
  for (let f = 0; f < s * FPS; f++) { await page.evaluate(([n, t]) => window.__draw(n, t), [n, f / FPS]); await enc.put(await page.screenshot({ type: 'jpeg', quality: 95 })); }
  await enc.close();
  console.log('ok', n);
}
await b.close();
