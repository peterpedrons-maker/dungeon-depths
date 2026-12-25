import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage();
await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=pescoco&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 100000 });
await p.waitForTimeout(3000);
await p.evaluate(() => window.__mdd.noHud?.(true));
const i = await p.evaluate(() => window.__mdd.state().room);
const Y = (k) => 3.65 + 3.67 * k;
const V = {
  l0pe: ['000000', -7.4, -13.2, -7.4, Y(0) + 1.9, -15.5, Y(0)], l0meio: ['000000', -7.4, -15, -7.4, Y(0) + 4, -16.3, Y(0) + 2.1], l0lado: ['000000', -6.7, -15.2, -7.6, Y(0) + 1.5, -15.4, Y(0)], l0topo: ['000000', -7.4, -16.1, -7.4, Y(0), -14, Y(1)],
  l1topo: ['000000', 6.4, -16.1, 7.6, Y(1) + 1.5, -14.6, Y(2)], l2pe: ['000000', 7.4, -14.3, 7.4, Y(2) + 2, -12.4, Y(2)],
  s4pe: ['000020', 0.7, -14.2, 5, Y(4) + 0.5, -14.2, Y(4)], s4baixo: ['000020', 5.2, -14.2, 0, Y(3) + 2.6, -14.2, Y(3)], s4sob: ['000020', 2.2, -14.2, 5.6, Y(3) + 1.6, -14.2, Y(3)],
};
const f = process.argv[2] && new RegExp(process.argv[2]);
for (const [n, [L, x, z, a, by, c, pes]] of Object.entries(V)) { if (f && !f.test(n)) continue;
  await p.evaluate(([i, L, x, z, a, b, c, f]) => { window.__c6pescocoPoe(L.split('').map(Number), true); window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f); }, [i, L, x, z, a, by, c, pes]);
  await p.waitForTimeout(700); await p.screenshot({ path: `${process.env.OUT}/${n}.png`, timeout: 60000 }); }
await b.close();
