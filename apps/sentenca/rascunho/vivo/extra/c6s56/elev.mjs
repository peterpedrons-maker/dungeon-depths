import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } });
p.on('pageerror', e => console.log('ERRO', e.message));
await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=retrato&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.waitForTimeout(3000);
const i = await p.evaluate(() => window.__mdd.state().room);
await p.evaluate(i => window.__mdd.placeIn(i, -14.75, -16, 1.57, 0, 1), i);
for (let k = 0; k < 9; k++) { await p.waitForTimeout(3000); console.log(JSON.stringify(await p.evaluate(() => { const r = window.__c6retrato(), s = window.__mdd.state(); return [r.cabine, r.vai, r.cidade, window.__mdd.feet(), s.y, s.x, s.z, window.__mdd.rooms()[s.room].n]; }))); }
await b.close();
