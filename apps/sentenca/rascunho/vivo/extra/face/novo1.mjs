import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.goto('http://127.0.0.1:5321/?titulo=0&intro=0&splash=0&lang=pt');
await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play', null, { timeout: 60000 }); await p.waitForTimeout(4000);
console.log(JSON.stringify(await p.evaluate(() => ({ s: window.__mdd.state().dieState, face: window.__mdd.state().face, itens: document.querySelectorAll('.fc-item').length }))));
await p.screenshot({ path: 'fin1/novo.png' }); await b.close();
