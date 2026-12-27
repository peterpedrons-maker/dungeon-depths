import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
for (const q of ['titulo=0&intro=0&splash=0', 'titulo=0&intro=0&splash=0&ir=Pedra%20Solta']) { const p = await b.newPage({ viewport: { width: 200, height: 120 } }); await p.goto('http://127.0.0.1:5321/?lang=pt&' + q); await p.waitForFunction(() => window.__mdd?.three && window.__mdd.three().rooms.length, undefined, { timeout: 50000 }); console.log(JSON.stringify(await p.evaluate(() => window.__mdd.three().rooms.map((r, i) => i + ':' + r.name.replace(/^Sala \d+ · /, ''))))); await p.close(); }
process.exit(0);
