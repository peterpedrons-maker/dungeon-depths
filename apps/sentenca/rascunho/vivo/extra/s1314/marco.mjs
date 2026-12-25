import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } });
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=nemninguem&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
for (let k = 0; k < 12; k++) { await p.waitForTimeout(2500); console.log(JSON.stringify(await p.evaluate(() => ({ f: window.__mdd.flags().varal6fim ?? null, room: window.__mdd.rooms()[window.__mdd.state().room].n, q: window.__mdd.quiz().why.busy, nem: window.__c6nem().fase })))); }
await b.close();
