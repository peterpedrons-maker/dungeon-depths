import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
setTimeout(() => { console.log('TEMPO'); process.exit(1); }, 59000).unref();
const page = await b.newPage({ viewport: { width: 320, height: 180 } });
const erros = []; page.on('pageerror', (e) => erros.push(e.message));
await page.goto('http://127.0.0.1:5321/?ir=abeira&cap5=1&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot?.().mode === 'play', null, { timeout: 40000 });
await page.keyboard.press('Shift');
await page.waitForFunction(() => window.__mdd.audio().amb.c4.n >= 30, null, { timeout: 25000 }).catch(() => console.log('som incompleto'));
const A = () => page.evaluate(() => window.__mdd.audio());
const rs = await page.evaluate(() => window.__mdd.rooms().map((x) => x.name ?? x)); const I = (n) => rs.findIndex((x) => JSON.stringify(x).includes(n));
const [be, mo] = [I('A Beira'), I('Pedra Molhada')]; console.log('salas', be, mo);
const vai = (i, x, z, y, p, f = 0) => page.evaluate((a) => window.__mdd.placeIn(...a), [i, x, z, y, p, f]);
let n0 = (await A()).logN;
const nota = async (t) => { const r = await A(); const c = r.amb; console.log(t, '|', r.log.slice(-Math.min(60, r.logN - n0 || 0.1)).filter((x) => !/^(drip|crackle)/.test(x)).join(' ') || '-', '| vento', c.wind, 'fogo', c.fire, c.firePan, JSON.stringify(c.c4)); n0 = r.logN; };
const S = Math.PI;
if (process.argv[2] === 'lugar') {
  for (const [n, ...a] of [['escada', -6.4, -3.8, S / 2, 0, 1.6]]) { await vai(be, ...a); await page.waitForTimeout(4500); await nota(n); }
} else if (process.argv[2] === 'dado') {
  await vai(be, 5, -0.45, S, +(process.argv[3] ?? 0)); await page.waitForTimeout(500); await nota('antes');
  await page.mouse.move(160, 90); await page.keyboard.press(process.argv[4] ?? '3'); await page.waitForTimeout(300);
  await page.keyboard.press('f'); const t0 = Date.now();
  for (let k = 0; k < 14; k++) { await page.waitForTimeout(500); await nota(((Date.now() - t0) / 1000).toFixed(1) + ' ' + JSON.stringify(await page.evaluate(() => { const s = window.__mdd.state(); return [s.die, s.dieP, s.diePos]; }))); }
} else if (process.argv[2] === 'sino') {
  await vai(be, 0, -0.45, S, -0.35); const t0 = Date.now(); let ult = '';
  while (Date.now() - t0 < 33000) { await page.waitForTimeout(1500); const r = await A(); if (r.log.slice(-6).includes('sino') || ult) { ult = 's'; await nota(((Date.now() - t0) / 1000).toFixed(1)); } }
} else {
  await vai(mo, 2.2, -1, S / 2, 0.3, -1.3); await page.waitForTimeout(500); console.log(JSON.stringify(await page.evaluate(() => window.__mdd.state())).slice(0, 300)); await nota('antes');
  await page.keyboard.press('e'); await page.waitForTimeout(600); await nota('E'); await page.waitForTimeout(2500); await nota('depois');
}
console.log('ERROS', erros.length, erros.slice(0, 3)); await b.close(); process.exit(0);
