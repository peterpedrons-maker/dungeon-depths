// node v2.mjs <prefixo> <salas> <fracoes> [W H touch]
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const [pre, ss, ff, W = 640, H = 360, touch] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await b.newPage({ viewport: { width: +W, height: +H }, hasTouch: !!touch, isMobile: !!touch });
page.on('pageerror', (e) => console.log('erro', e.message.slice(0, 300)));
page.on('console', (m) => m.type() === 'error' && console.log('console', m.text().slice(0, 300)));
if (process.env.BAIXA) await page.addInitScript(() => localStorage.setItem('mdd-config-v1', JSON.stringify({ quality: 'baixa', shadows: 'desligadas' })));
await page.goto('http://127.0.0.1:5321/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await page.evaluate(() => void window.__mdd.fim('denovo'));
await page.waitForFunction(() => window.__mdd.fim()?.planos?.length > 5, null, { timeout: 200000 });
const pl = await page.evaluate(() => window.__mdd.fim().planos);
const i0 = pl.findIndex((p) => p[0] === 'paratras');
const n = pl.filter((p) => p[0].startsWith('paratras')).length;
console.log(JSON.stringify(pl.slice(i0, i0 + n)));
for (const k of ss.split(',').map(Number)) if (k < n) for (const f of ff.split(',').map(Number)) {
  await page.evaluate(([i, t]) => void window.__mdd.fim(undefined, i, t, true), [i0 + k, pl[i0 + k][1] * f / 100]);
  await page.waitForFunction((i) => window.__mdd.fim()?.i === i, i0 + k, { timeout: 250000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `/tmp/claude-0/s/744101831698/scratchpad/rec/${pre}_${k}_${String(f).padStart(2, '0')}.png`, timeout: 180000 });
}
console.log(JSON.stringify(await page.evaluate(() => window.__recuo?.map((x) => x && [x.r.name, x.L && +x.L.toFixed(1), x.custo]))));
await b.close();
