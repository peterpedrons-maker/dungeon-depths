import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/package.json')('playwright');
export async function abre(q = 'cap6=1&ir=arquivo6', w = 640, h = 360) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
  const cx = await b.newContext({ viewport: { width: w, height: h } }); const p = await cx.newPage(); p.setDefaultTimeout(150000);
  p.on('pageerror', (e) => console.log('ERRO', e.message)); p.on('console', (m) => /error|warn/.test(m.type()) && !/GPU|WebGL/.test(m.text()) && console.log('  [c]', m.text().slice(0, 200)));
  await p.addInitScript(() => { const g = Storage.prototype.getItem; const r = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))); Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? r : g.call(this, k); }; });
  await p.goto(`http://127.0.0.1:5321/?${q}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__arquivo, null, { timeout: 240000 });
  await p.addStyleTag({ content: '.clicktoplay { display: none !important }' }); await p.waitForTimeout(3000);
  const vai = (x, z, a, y, c) => p.evaluate(([x, z, a, y, c]) => { const i = window.__mdd.rooms().findIndex((r) => r.n.endsWith('O Arquivo Alto')); window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6, Math.hypot(a - x, c - z)), 0); }, [x, z, a, y, c]);
  const st = () => p.evaluate(() => window.__arquivo.state());
  const foto = async (n) => { await p.waitForTimeout(900); await p.screenshot({ path: `f_${n}.png`, timeout: 150000 }); };
  return { b, p, vai, st, foto };
}
