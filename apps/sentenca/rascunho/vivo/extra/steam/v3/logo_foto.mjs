import { createRequire } from 'module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://127.0.0.1:5321/tools/trailer/steam/cartoes.html?lang=pt'); await p.waitForFunction(() => window.__ready, null, { timeout: 60000 });
let i = 0; for (const u of [0.2, 0.9, 1.6, 2.3, 3, 3.7, 4.6, 5.6, 6.3, 7.2, 9, 12.4]) { await p.evaluate((t) => window.__draw('logo', t), u * 0.625); await p.screenshot({ path: `/tmp/claude-0/s/744101831698/scratchpad/steam/v3/l${String(i++).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 90 }); }
await b.close();
