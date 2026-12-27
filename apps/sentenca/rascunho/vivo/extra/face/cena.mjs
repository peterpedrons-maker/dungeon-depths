import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); const D = '/tmp/claude-0/s/744101831698/scratchpad/face/f3/';
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 300))); p.on('console', (m) => { if (m.type() === 'error') console.log('CON', m.text().slice(0, 300)); });
// a tela inicial (o dado de verdade, em ouro) e o capítulo 1 com uma face só (em ouro, sem plaquinha)
await p.goto('http://127.0.0.1:5321/?intro=0&splash=0&lang=pt', { waitUntil: 'load' });
await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'title', null, { timeout: 60000 }); await p.waitForTimeout(7000); await p.screenshot({ path: D + 'titulo.png' });
await p.goto('http://127.0.0.1:5321/?ir=lousa&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'load' });
await p.waitForFunction(() => window.__mdd?.boot?.().mode === 'play' && window.__mdd?.state?.(), null, { timeout: 60000 }); await p.waitForTimeout(5000); await p.screenshot({ path: D + 'cap1.png' });
console.log(JSON.stringify(await p.evaluate(() => [window.__mdd.state().room, document.querySelectorAll('.fc-item').length])));
await b.close();
