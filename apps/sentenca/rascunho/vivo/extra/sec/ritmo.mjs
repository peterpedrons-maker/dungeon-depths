import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await b.newPage({ viewport: { width: 480, height: 270 } });
page.on('pageerror', (e) => console.log('erro', e.message.slice(0, 300)));
page.on('console', (m) => m.type() === 'error' && console.log('console', m.text().slice(0, 300)));
await page.goto('http://127.0.0.1:5321/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await page.evaluate(() => {
  const o = WebGL2RenderingContext.prototype; window.__c = { prog: 0, tex: 0, buf: 0 };
  for (const [k, f] of [['prog', 'linkProgram'], ['tex', 'texImage2D'], ['tex', 'texStorage2D'], ['buf', 'bufferData']]) { const a = o[f]; o[f] = function (...x) { window.__c[k]++; return a.apply(this, x); }; }
  void window.__mdd.fim('lancar');
});
await page.waitForFunction(() => window.__mdd.fim()?.planos?.length > 5, null, { timeout: 200000 });
await page.evaluate(() => void window.__mdd.fim(undefined, 4, 0));
await page.waitForFunction(() => window.__mdd.fim()?.i === 4, null, { timeout: 280000 });
await page.evaluate(() => { const L = (window.__L = []); let a = performance.now(); const f = () => { const n = performance.now(); const e = window.__mdd.fim(); L.push([e.plano, e.t, Math.round(n - a), window.__c.prog, window.__c.tex, window.__c.buf]); a = n; if (e.i < 6) requestAnimationFrame(f); else window.__fim = 1; }; f(); });
await page.waitForFunction(() => window.__fim, null, { timeout: 400000 });
const L = await page.evaluate(() => window.__L);
const ar = L.filter((x) => x[0] === 'ar');
console.log('quadros', L.length, 'mediana ms', ar.map((x) => x[2]).sort((a, b) => a - b)[ar.length >> 1]);
for (const c of [0, 2.6, 4.9, 7.1, 9.2, 11.6]) { const i = ar.findIndex((x) => x[1] >= c); console.log(c, JSON.stringify(ar.slice(Math.max(0, i - 2), i + 4))); }
await b.close();
