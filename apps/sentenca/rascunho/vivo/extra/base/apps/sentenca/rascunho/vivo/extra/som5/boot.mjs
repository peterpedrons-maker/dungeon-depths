import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const page = await b.newPage({ viewport: { width: 320, height: 180 } });
page.on('pageerror', (e) => console.log('ERRO', e.message)); page.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 300)));
await page.goto('http://127.0.0.1:5321/?cap5=1&ir=' + (process.argv[2] ?? 'pedramolhada') + '&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
for (let i = 0; i < 14; i++) { await page.waitForTimeout(4000); console.log(i, JSON.stringify(await page.evaluate(() => [!!window.__mdd?.entao, window.__mdd?.boot?.()]).catch((e) => e.message))); if (await page.evaluate(() => window.__mdd?.boot?.().mode === 'play')) break; }
await b.close();
