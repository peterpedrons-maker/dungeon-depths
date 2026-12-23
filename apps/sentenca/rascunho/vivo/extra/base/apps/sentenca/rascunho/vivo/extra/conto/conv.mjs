import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [h, pasta, ...ps] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] }); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
await p.goto(`http://127.0.0.1:5321/?vitrine=conto&h=${h}&splash=0&titulo=0&intro=0&lang=pt`);
await p.waitForFunction(() => window.__contoPlano, null, { timeout: 40000 });
await p.evaluate(() => (window.__contoManual = { pending: 0 }));
for (const x of ps) { const [n, k, t] = x.split('@');
  await p.evaluate(([k, t]) => window.__contoPlano(k, t), [+k - 1, +t]); await p.waitForTimeout(260);
  const u = await p.evaluate(() => { const c = document.querySelector('.conto canvas'); const o = document.createElement('canvas'); o.width = 1280; o.height = 720; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, 1280, 720); return o.toDataURL(); });
  fs.writeFileSync(`${pasta}/${n}.png`, Buffer.from(u.split(',')[1], 'base64')); }
await b.close();
