import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } });
const t0 = Date.now(); const T = () => ((Date.now() - t0) / 1000).toFixed(1);
p.on('pageerror', (e) => console.log(T(), 'ERRO', e.message.slice(0, 300)));
p.on('console', (m) => console.log(T(), m.type(), m.text().slice(0, 200)));
p.on('framenavigated', () => console.log(T(), 'navegou'));
p.on('crash', () => console.log(T(), 'CAIU'));
await p.goto(`http://127.0.0.1:5321/?cap5=1&ir=${process.argv[2]}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
for (let k = 0; k < 12; k++) { await p.waitForTimeout(4000); const r = await Promise.race([p.evaluate(() => JSON.stringify([window.__mdd?.boot?.(), !!window.__mdd?.entao])), new Promise((k) => setTimeout(() => k('preso'), 6000))]); console.log(T(), r); if (/"play"/.test(r)) break; }
await b.close();
