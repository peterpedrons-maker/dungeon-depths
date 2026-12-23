// node tit.mjs <saida.png> : a borda, olhando FICAR/ESPERAR e as de baixo, sem interface
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 960, height: 540 } });
await p.goto('http://127.0.0.1:5321/?ir=abeira&cap5=1&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__mdd.rooms, null, { timeout: 60000 });
const i = await p.evaluate(() => window.__mdd.rooms().findIndex((x) => JSON.stringify(x).includes('A Beira')));
await p.evaluate((i) => window.__mdd.placeIn(i, 9, -0.5, Math.PI * 0.72, -0.12, 0), i);
await p.waitForTimeout(1500);
await p.screenshot({ path: process.argv[2] });
await b.close();
