import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
setTimeout(() => { console.log('TEMPO'); process.exit(1); }, 400000).unref();
const page = await b.newPage({ viewport: { width: 320, height: 180 } });
const erros = []; page.on('pageerror', (e) => erros.push(e.message));
await page.goto('http://127.0.0.1:5321/?ir=aguaparada&cap5=1&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot?.().mode === 'play', null, { timeout: 90000 });
await page.keyboard.press('Shift');
await page.waitForFunction(() => window.__mdd.audio().amb.c4.n >= 34, null, { timeout: 40000 }).catch(() => console.log('som incompleto'));
let n0 = (await page.evaluate(() => window.__mdd.audio())).logN, f0 = '';
console.log(JSON.stringify((await page.evaluate(() => window.__mdd.audio())).amb).slice(0, 500));
const i = await page.evaluate(() => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes('Água Parada')));
await page.evaluate((i) => window.__mdd.placeIn(i, 0.2, -15.2, Math.atan2(-(8.9 - 0.2), -(-6.6 + 15.2)), 0.2, 1), i);
const T0 = Date.now(); let abriu = 0;
for (;;) {
  const r = await page.evaluate(() => { const a = window.__mdd.audio(); const c = window.__c5agua(); return { log: a.log, n: a.logN, f: c.f, k: c.doorK, pr: window.__mdd.inv().prompt }; });
  const novos = r.log.slice(-Math.min(60, r.n - n0 || 0.1)).filter((x) => !/^(crackle|fire)/.test(x)); if (r.n === n0) novos.length = 0; n0 = r.n;
  if (r.f !== f0 || novos.length) console.log(((Date.now() - T0) / 1000).toFixed(1), r.f, 'porta', r.k.toFixed(2), '|', novos.join(' '));
  f0 = r.f;
  if (r.f === 'chao') { await page.evaluate((i) => window.__mdd.placeIn(i, 0.2, -15.2, Math.atan2(-(1.4 - 0.2), 0.4), -0.5, 1), i); if (r.pr) await page.keyboard.press('e'); }
  if (r.f === 'le' && !abriu) abriu = Date.now();
  if (r.f === 'le' && Date.now() - abriu > 15000) await page.evaluate(() => window.__mdd.diary(false));
  if (r.f === 'fim' && r.k >= 1) break;
  await page.waitForTimeout(250);
}
console.log('ERROS', erros.length, erros.slice(0, 3)); await b.close(); process.exit(0);
