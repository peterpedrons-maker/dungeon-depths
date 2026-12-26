import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 160, height: 90 } });
await p.goto('http://127.0.0.1:5347/?cap7=1&ir=juiz&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
console.log(await p.evaluate(() => { const i = window.__mdd.state().room; const o = window.__mdd.three(); return JSON.stringify({ k: Object.keys(o), r: (window.__mdd.roomObj?.(i) ?? o.rooms?.[i])?.rects?.() }); }));
await b.close();
