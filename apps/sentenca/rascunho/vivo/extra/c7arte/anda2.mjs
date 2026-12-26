import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 256, height: 144 } });
p.on('pageerror', (e) => console.log('ERRO', e.stack.slice(0, 700)));
p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 500)));
await p.goto('http://127.0.0.1:5347/?cap7=1&ir=juiz&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await p.waitForTimeout(2500);
const i = await p.evaluate(() => window.__mdd.state().room);
await p.evaluate((i) => { window.__mdd.placeIn(i, 0, 22, 0, 0, 0); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', code: 'KeyW', bubbles: true })); }, i);
for (let k = 0; k < 24; k++) { await p.waitForTimeout(700); console.log(JSON.stringify(await p.evaluate((i) => { const q = window.__mdd.where(i); window.__mdd.lookIn(i, Math.atan2(-(3.4 - q.x), -(2 - q.z)), -0.1); return [+q.x.toFixed(2), +q.z.toFixed(2), +q.pes.toFixed(2), window.__mdd.state().room, window.__juiz7.fase()]; }, i))); }
await b.close();
