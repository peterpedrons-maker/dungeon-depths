import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } });
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=vistacansada&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 180000 });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play' && window.__c6vista, null, { timeout: 240000 });
await p.waitForTimeout(8000);
const i = await p.evaluate(() => window.__mdd.rooms().findIndex((r) => r.n.endsWith('Vista Cansada')));
for (const [x, z, a, h, c] of [[1.6, -11.5, -0.5, 1.8, -11.5], [2.2, -10.6, -0.5, 1.8, -11], [1.6, -11.5, -0.5, 1.8, -11.5]]) {
  await p.keyboard.press('6'); await p.waitForTimeout(600);
  await p.evaluate(([i, x, z, a, b, c]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6, Math.hypot(a - x, c - z)), 0), [i, x, z, a, h, c]);
  await p.waitForTimeout(500);
  console.log(JSON.stringify(await p.evaluate(() => ({ inv: window.__mdd.inv(), s: window.__mdd.state(), d: window.__mdd.quiz().why.dieState }))).slice(0, 400));
  await p.evaluate(() => window.__mdd.act());
  for (let k = 0; k < 6; k++) { await p.waitForTimeout(700); console.log(JSON.stringify(await p.evaluate(() => { const n = window.__mdd.nao(); return { dado: n.dado?.id, d: window.__mdd.quiz().why.dieState, pos: window.__mdd.dadoPos?.() ?? window.__mdd.die?.() }; })).slice(0, 200)); }
  await p.evaluate(() => window.__mdd.quiz().why.dieState !== 'hand' && window.__mdd.act());
  await p.waitForTimeout(2500);
}
await b.close();
