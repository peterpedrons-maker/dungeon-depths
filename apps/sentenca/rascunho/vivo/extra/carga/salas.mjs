import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: 320, height: 180 } });
await p.goto('http://127.0.0.1:5321/?lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.three, null, { timeout: 120000, polling: 200 });
console.log(await p.evaluate(() => { const R = window.__mdd.three().rooms; const out = []; let c = {}; let sc = R[0].group.parent; const cnt = (g, o = {}) => (g.traverse((x) => { if (x.isLight) { const k = x.type + (x.castShadow ? '*' : ''); o[k] = (o[k] || 0) + 1; } }), o); R.forEach((r, i) => { const o = cnt(r.group); if (Object.keys(o).length) out.push(i + ' ' + r.name + ' ' + JSON.stringify(o)); }); return out.join('\n') + '\nTOTAL ' + JSON.stringify(cnt(sc)); }));
await b.close();
