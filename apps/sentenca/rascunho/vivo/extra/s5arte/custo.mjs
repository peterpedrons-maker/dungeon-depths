import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , url, cel] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const c = await b.newContext(cel ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 720 } });
const p = await c.newPage();
await p.goto(url + '?cap5=1&ir=ferrugem&splash=0&titulo=0&intro=0&lang=pt');
await p.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 150000 });
await p.waitForTimeout(6000);
const i = await p.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Ferrugem')));
for (const [n, v] of Object.entries({ entrada: [7.2, -16.25, 2, 0, 3, -1], frente: [0, -9, 0, 0, 3.6, 0], perto: [1.6, -5.7, 0, 1, 4.2, -1], oeste: [3, -9, 0, -8, 2, -9] })) {
  await p.evaluate(([i, x, z, f, a, bb, c]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(bb - 1.6 - f, Math.hypot(a - x, c - z)), f), [i, ...v]);
  await p.waitForTimeout(1200);
  console.log(n, await p.evaluate(() => new Promise((ok) => { const T = []; let t = performance.now(); const f = () => { const u = performance.now(); T.push(u - t); t = u; T.length < 16 ? requestAnimationFrame(f) : ok('ms p50 ' + Math.round(T.sort((a, b) => a - b)[8]) + ' ' + JSON.stringify(window.__mdd.perf())); }; requestAnimationFrame(f); })));
}
await b.close();
