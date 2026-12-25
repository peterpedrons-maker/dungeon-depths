import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage();
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=vistacansada&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.waitForTimeout(1500);
const i = await p.evaluate(() => window.__mdd.state().room);
const vai = (x, z, a, b, c, feet = 0) => p.evaluate(([i, x, z, a, b, c, feet]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - feet, Math.hypot(a - x, c - z)), feet), [i, x, z, a, b, c, feet]);
for (const c of [[-2, -22.6, -2.4, 3.4, -18, 2], [-2, -22.2, -2.95, 3.86, -20.15, 2], [-1.6, -20.8, -2.95, 3.86, -20.15, 2], [-1.4, -20.15, -2.95, 3.86, -20.15, 2]]) {
  await vai(...c); await p.waitForTimeout(6000);
  console.log(c.join(), JSON.stringify(await p.evaluate((i) => ({ sala: window.__mdd.state().room, s: window.__mdd.inscriptions()[i].filter((q) => q.w === 'sempre').map((q) => [q.read, q.c]) }), i)));
}
await b.close();
