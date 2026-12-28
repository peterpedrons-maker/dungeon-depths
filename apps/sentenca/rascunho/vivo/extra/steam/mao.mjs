import { createRequire } from 'module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
await p.goto('http://127.0.0.1:5321/?ir=ovestibulo&titulo=0&intro=0&splash=0&aviso=0&lang=pt');
await p.waitForFunction(() => { try { return window.__mdd.boot().mode === 'play'; } catch { return false; } }, null, { timeout: 100000 });
await p.waitForTimeout(6000);
await p.screenshot({ path: process.argv[2] });
await b.close();
