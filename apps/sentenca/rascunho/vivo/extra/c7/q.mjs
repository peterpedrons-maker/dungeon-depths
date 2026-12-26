import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await b.newPage({ viewport: { width: 192, height: 108 } });
page.on('pageerror', (e) => console.log('erro', e.message.slice(0, 200)));
const t0 = Date.now();
await page.goto(`http://127.0.0.1:5321/?cap7=1&ir=descida&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
console.log('pronto', (Date.now() - t0) / 1000);
for (const [x, z] of [[2, -9], [2, -14], [2, -25], [2, -40], [2, -73], [-5.05, -73], [-5.05, -50], [-5.05, -28.5]]) {
  const r = await page.evaluate(async ([x, z]) => {
    const m = window.__mdd, i = m.rooms().findIndex((r) => JSON.stringify(r).includes('A Descida'));
    m.placeIn(i, x, z, 0, 0);
    const a = m.where(i).pes;
    await new Promise((r) => setTimeout(r, 300));
    return { x, z, a, b: m.where(i).pes, st: JSON.stringify(m.state?.() ?? {}).slice(0, 300) };
  }, [x, z]);
  console.log(JSON.stringify(r));
}
await b.close();
