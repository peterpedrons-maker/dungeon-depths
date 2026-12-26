// fotos do recuo: cada sala em K instantes. node v.mjs [salas 0,1,..] [porta]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const quais = (process.argv[2] ?? '0,1,2,3,4,5').split(',').map(Number);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await b.newPage({ viewport: { width: 640, height: 360 } });
page.on('pageerror', (e) => console.log('erro', e.message.slice(0, 300)));
page.on('console', (m) => m.type() === 'error' && console.log('console', m.text().slice(0, 300)));
await page.goto('http://127.0.0.1:5321/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await page.evaluate(() => void window.__mdd.fim('denovo'));
await page.waitForFunction(() => window.__mdd.fim()?.planos?.length > 5, null, { timeout: 200000 });
const pl = await page.evaluate(() => window.__mdd.fim().planos);
console.log(JSON.stringify(pl));
const i0 = pl.findIndex((p) => p[0] === 'paratras');
for (const k of quais) {
  for (const f of [0.06, 0.3, 0.6, 0.92]) {
    const t0 = Date.now();
    await page.evaluate(([i, t]) => void window.__mdd.fim(undefined, i, t, true), [i0 + k, pl[i0 + k][1] * f]);
    await page.waitForFunction((i) => window.__mdd.fim()?.i === i, i0 + k, { timeout: 200000 });
    await page.waitForTimeout(900);
    await page.screenshot({ path: `/tmp/claude-0/s/744101831698/scratchpad/rec/r${k}_${Math.round(f * 100)}.png`, timeout: 180000 });
    if (f < 0.1) console.log(k, Date.now() - t0, 'ms');
  }
}
await b.close();
