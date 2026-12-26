import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 320, height: 180 } })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 400)));
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=papelempe&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.waitForTimeout(2000);
const i = await p.evaluate(() => window.__mdd.state().room);
await p.evaluate(() => { window.__mdd.setFlag('cap6'); window.__mdd.setFlag('fim6'); window.__mdd.three().rooms.find((r) => /Vinte Passos/.test(r.name)).skip(); });
await p.waitForTimeout(3000);
await p.evaluate((i) => window.__mdd.placeIn(i, -4.5, -2.5, Math.PI / 2, 0, 0), i);
await p.keyboard.down('w');
for (let k = 0; k < 24; k++) { await p.waitForTimeout(1500); console.log(JSON.stringify(await p.evaluate(() => { const s = window.__mdd.state(); const r = window.__mdd.rooms()[s.room]; return [s.room, +(s.x - r.x).toFixed(2), +(s.z - r.z).toFixed(2), window.__mdd.feet(), window.__c6vinte().abre]; }))); }
await b.close();
