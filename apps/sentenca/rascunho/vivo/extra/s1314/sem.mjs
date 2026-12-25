import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } }); const er = []; p.on('pageerror', (e) => er.push(e.message));
await p.goto('http://127.0.0.1:5321/?titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot().mode === 'play', null, { timeout: 240000 });
await p.waitForTimeout(3000);
console.log(JSON.stringify(await p.evaluate(() => ({ salas: window.__mdd.rooms().length, cap6: window.__mdd.rooms().filter((r) => /Nem Ningu|Passo Curto/.test(r.n)).length }))), 'erros', er.length, er[0] ?? '');
await b.close();
