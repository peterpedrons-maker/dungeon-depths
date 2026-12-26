import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
export const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
export async function abre(w = 960, h = 540, q = 'cap6=1&ir=vintepassos', o = {}) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, ...o })).newPage();
  p.on('pageerror', (e) => console.log('ERRO', e.message, (e.stack ?? '').split('\n')[1]));
  p.on('console', (m) => m.type() === 'error' && console.log('console', m.text().slice(0, 300)));
  await p.addInitScript(() => { const g = Storage.prototype.getItem; const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))); Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? r : g.call(this, k); }; });
  await p.goto(`http://127.0.0.1:5321/?${q}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 100000 });
  const i = await p.evaluate(() => window.__mdd.state().room);
  const vai = (x, z, a, bb, c, f = 0) => p.evaluate(([i, x, z, a, b, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [i, x, z, a, bb, c, f]);
  return { p, i, vai };
}
