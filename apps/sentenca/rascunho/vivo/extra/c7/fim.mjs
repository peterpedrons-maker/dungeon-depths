import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const id = process.argv[2] ?? 'lancar';
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await b.newPage({ viewport: { width: 640, height: 360 } });
page.on('pageerror', (e) => console.log('erro', e.message.slice(0, 300)));
await page.goto(`http://127.0.0.1:5321/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await page.evaluate(() => (window.__marca = 1));
await page.evaluate((i) => void window.__mdd.fim(i), id);
await page.waitForFunction(() => window.__mdd.fim(), null, { timeout: 60000 });
const e = await page.evaluate(() => { const n = window.__mdd.fim().planos.length; window.__mdd.fim(undefined, n - 1); return window.__mdd.fim(); });
console.log(JSON.stringify(e), await page.evaluate(() => JSON.stringify(window.__mdd.flags())));
const foto = (n) => page.screenshot({ path: `/tmp/claude-0/s/744101831698/scratchpad/c7/fim_${id}_${n}.png`, timeout: 180000 });
await page.waitForSelector('.final-tela', { timeout: 200000 }); console.log('tela');
let ant = ''; const t0 = Date.now();
while (Date.now() - t0 < 420000) {
  const c = await page.evaluate(() => (window.__marca ? document.querySelector('.final-tela')?.className ?? 'nada' : 'recarregou')).catch(() => 'indo');
  if (c !== ant) { console.log(((Date.now() - t0) / 1000).toFixed(1), c); ant = c; await page.waitForTimeout(c.includes('creditos') ? 9000 : 2600).catch(() => {}); if (c !== 'indo') await foto(c.split('f-')[1] ?? c).catch((x) => console.log(x.message.slice(0, 80))); if (c.includes('creditos')) await page.keyboard.down('Space'); }
  if (c === 'recarregou') break;
  await page.waitForTimeout(400);
}
await b.close();
