import { chromium } from 'playwright';
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } });
await p.goto('http://127.0.0.1:5341/?cap5=1&ir=cincolinhas&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.progs && window.__mdd.boot().mode === 'play' && window.__mdd.progs().warm === 'done', null, { timeout: 240000 });
await p.waitForTimeout(2500);
await p.evaluate(() => { const M = window.__mdd; const i = M.rooms().findIndex((r) => r.n.endsWith('Cinco Linhas')); M.three().rooms[i].skip(); M.placeIn(i, -13.9, -1.95, Math.PI / 2, 0, 24); });
await p.waitForTimeout(1500);
await p.keyboard.down('w');
for (let k = 0; k < 14; k++) { console.log(await p.evaluate(() => { const s = window.__mdd.state(); return [s.x, s.y, s.z, window.__mdd.feet()].map((v) => (+v).toFixed(2)).join(' ') + ' ' + window.__mdd.rooms()[s.room].n; })); await p.waitForTimeout(700); }
await b.close();
