import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
for (const [ir, x, z, chave] of [['ceupequeno', -2, -11, 'bancada']]) {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const page = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage(); let erros = 0; page.on('pageerror', (e) => { erros++; console.log('ERRO', e.message); });
  await page.goto(`http://127.0.0.1:5317/?cap4=1&ir=${ir}&splash=0&titulo=0&intro=0&lang=pt`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__mdd?.boot?.().ready && window.__mdd.state().room >= 0, null, { timeout: 240000 });
  await page.evaluate(async ([x, z]) => {
    const u = performance.getEntriesByType('resource').map((r) => r.name).find((n) => /\/scene\/audio\.ts/.test(n));
    const m = await import(u); const C = Object.values(m).find((v) => typeof v === 'function' && v.prototype?.play); window.__s = [];
    const o = C.prototype.play; C.prototype.play = function (n, v, k, p) { if (n === 'lugar4') { const w = window.__mdd.where(window.__mdd.state().room); window.__s.push([+(performance.now() / 1000).toFixed(1), k, +(+v).toFixed(2), window.__mdd.state().room, w.x, w.z]); } return o.call(this, n, v, k, p); };
    const i = window.__mdd.state().room; const q = window.__mdd.localToWorld(i, x, 0, z); window.__mdd.place(q[0], q[2], 0, 0, q[1]);
  }, [x, z]);
  for (let k = 0; k < 14; k++) { await page.waitForTimeout(2000); console.log(await page.evaluate(() => { const s = window.__mdd.state(), w = window.__mdd.where(s.room); return JSON.stringify([+(performance.now() / 1000).toFixed(1), s.room, w.x, w.z, window.__s.length]); })); }
  const s = await page.evaluate(() => window.__s); console.log(ir, chave, s.filter((a) => a[1] === chave).length, 'vezes; erros', erros, JSON.stringify(s).slice(0, 1500));
  await b.close();
}
