import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 850, height: 540 } })).newPage();
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=pescoco&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.waitForTimeout(3000);
const i = await p.evaluate(() => window.__mdd.state().room);
await p.keyboard.press('6'); await p.waitForTimeout(500);
for (const [n, x, z, yaw, pitch, f, face] of [['f6chao', 3, -13.5, 0.4, -0.75, 3.65, '6'], ['f6parede', -7.4, -14.4, 1.57, 0, 3.65, '6'], ['f6longe', 3, -13.5, 0.4, -0.2, 3.65, '6'], ['f3chao', 3, -13.5, 0.4, -0.75, 3.65, '3']]) {
  await p.keyboard.press(face); await p.waitForTimeout(600);
  await p.evaluate(([i, x, z, y, q, f]) => window.__mdd.placeIn(i, x, z, y, q, f), [i, x, z, yaw, pitch, f]);
  await p.waitForTimeout(1200);
  console.log(n, JSON.stringify(await p.evaluate(() => [window.__mdd.hud().ghost, window.__mdd.state().face, window.__mdd.state().tool])));
  await p.screenshot({ path: `lances/roxo_${n}.png`, timeout: 90000 });
}
await b.close();
