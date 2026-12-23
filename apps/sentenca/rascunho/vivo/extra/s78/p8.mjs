import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
await p.goto(`http://127.0.0.1:5321/?cap5=1&ir=comlicenca&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.entao && window.__mdd.boot().mode === 'play', null, { timeout: 90000 });
await p.waitForTimeout(1500);
await p.addStyleTag({ content: '#root *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
let k = 0;
for (const [x, z, yaw, pit, f = 0] of [[-5.8, -13.2, -2.45, -0.125], [-7, -1.6, -1.1, -0.15, 1], [-6.6,-7,-1.9,-0.1], [0.5,-13.3,Math.PI,-0.25], [6.4,-9,2.2,-0.15]]) {
  await p.evaluate(([x, z, y, q, f]) => window.__mdd.placeIn(85, x, z, y, q, f), [x, z, yaw, pit, f]);
  await p.waitForTimeout(900);
  if (k === 0) console.log(await p.evaluate(() => [...document.querySelectorAll('#root *')].filter((e) => { const r = e.getBoundingClientRect(); return getComputedStyle(e).visibility === 'visible' && r.width > 5 && r.width < 400; }).map((e) => e.tagName + '.' + e.className + JSON.stringify(e.getBoundingClientRect())).slice(0, 5)));
  console.log(k, JSON.stringify(await p.evaluate(() => [window.__mdd.pick(), window.__mdd.inv().prompt])).slice(0, 500));
  await p.screenshot({ path: `/tmp/claude-0/s/744101831698/scratchpad/s78/fotos/P_${k++}.png`, timeout: 90000 });
}
await b.close();
