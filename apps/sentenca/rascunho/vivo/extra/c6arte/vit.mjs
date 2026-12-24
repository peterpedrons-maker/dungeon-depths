import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } });
await p.goto('http://127.0.0.1:5321/?vitrine=cap6&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play', null, { timeout: 60000 }).catch(() => console.log('sem play'));
await p.waitForTimeout(3000);
await p.screenshot({ path: 'r/vit.png' });
await b.close();
