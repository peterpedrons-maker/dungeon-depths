import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } });
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto('http://127.0.0.1:5321/?cap5=1&ir=seguir&lang=pt');
await p.waitForFunction(() => window.__mdd?.state?.(), null, { timeout: 100000 }); await p.waitForTimeout(6000);
console.log(JSON.stringify(await p.evaluate(() => { const s = window.__mdd.state(); return { sala: window.__mdd.rooms()[s.room].n, face: s.face, res: window.__fires['O Fogo que Corre']().solved, par: Object.keys(window.__mdd.entao().paradas).length }; })));
await b.close();
