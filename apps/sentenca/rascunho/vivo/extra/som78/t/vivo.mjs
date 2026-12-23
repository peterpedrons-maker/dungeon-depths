import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const qual = process.argv[2];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
setTimeout(() => { console.log('TEMPO'); process.exit(1); }, 85000).unref();
const page = await b.newPage({ viewport: { width: 256, height: 144 } });
const erros = []; page.on('pageerror', (e) => erros.push(e.message));
await page.goto(`http://127.0.0.1:5321/?ir=${qual}&cap5=1&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot?.().mode === 'play', null, { timeout: 50000 });
await page.keyboard.press('Shift');
await page.waitForFunction(() => window.__mdd.audio().amb.c4.n >= 45, null, { timeout: 20000 }).catch(() => console.log('som incompleto'));
const T0 = Date.now(); let n0 = 0;
const olha = async (nome, ms, est) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const r = await page.evaluate((e) => { const a = window.__mdd.audio(); return { log: a.log, n: a.logN, c4: a.amb.c4, m: a.music?.esc ?? window.__mdd.music?.()?.esc, e: e ? eval(e) : '' }; }, est); const nv = r.n === n0 ? [] : r.log.slice(-Math.min(60, r.n - n0)); n0 = r.n; const L = Object.entries(r.c4).filter(([k]) => ['trilho', 'polida'].includes(k)).join(' '); if (nv.length || L) console.log(((Date.now() - T0) / 1000).toFixed(1), nome, r.e, '|', L, '|', nv.join(' '), '|', r.m ? r.m.modo + ' ' + r.m.vol : ''); await page.waitForTimeout(120); } };
const i = await page.evaluate((n) => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes(n)), qual === 'bocaseca' ? 'Boca Seca' : 'Com Licença');
console.log('n', JSON.stringify((await page.evaluate(() => window.__mdd.audio())).amb.c4), 'sala', i);
if (qual === 'bocaseca') {
  await page.evaluate((i) => window.__mdd.placeIn(i, 3, -8, -Math.PI / 2, 0), i);
  await page.evaluate(() => window.__c5boca().solta());
  await olha('sem giz', 7000, 'window.__c5boca().luz');
} else {
  await page.evaluate((i) => window.__mdd.placeIn(i, 3.25, -11.25, Math.PI / 2, -0.4), i);
  await page.waitForTimeout(600);
  await page.keyboard.press('e');
  await olha('A oeste', 3500, "window.__c5licenca().pedras");
  await page.evaluate((i) => window.__mdd.placeIn(i, 3.4, -1.8, -Math.PI / 2, 0), i);
  await olha('cena', 40000, "(() => { const c = window.__c5cena8(); return c.f + ' ' + c.n + ' laje ' + c.laje.toFixed(1); })()");
}
console.log('ERROS', erros.length, erros.slice(0, 3)); await b.close(); process.exit(0);
