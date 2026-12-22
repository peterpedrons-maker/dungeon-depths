import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } }); const er = []; p.on('response', (r) => r.status() >= 400 && er.push(r.url())); p.on('pageerror', (e) => er.push(e.message));
await p.goto(process.argv[2] + '?cap4=1&ir=obraparada&splash=0&titulo=0&intro=0&lang=pt'); const t0 = Date.now();
while (Date.now() - t0 < 60000) { await p.waitForTimeout(6000); await p.addStyleTag({ content: '.clicktoplay{display:none!important}' }); await p.mouse.click(160, 90); const x = await p.evaluate(() => window.__mdd?.boot?.().audio).catch(() => 0); console.log(Math.round((Date.now() - t0) / 1000), x); if (x >= 1) break; }
console.log(process.argv[2], er); await b.close();
