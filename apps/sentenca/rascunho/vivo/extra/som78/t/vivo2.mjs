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
const olha = async (nome, ms, est) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const r = await page.evaluate((e) => { const a = window.__mdd.audio(); return { log: a.log, n: a.logN, c4: a.amb.c4, m: a.music?.esc ?? window.__mdd.music?.()?.esc, e: e ? eval(e) : '' }; }, est); const nv = r.n === n0 ? [] : r.log.slice(-Math.min(60, r.n - n0)); n0 = r.n; const L = Object.entries(r.c4).filter(([k]) => ['trilho', 'polida'].includes(k)).join(' '); if (nv.length) console.log(((Date.now() - T0) / 1000).toFixed(1), nome, r.e, '|', L, '|', nv.join(' '), '|', r.m ? r.m.modo + ' ' + r.m.vol : ''); await page.waitForTimeout(120); } };
const i = await page.evaluate((n) => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes(n)), qual === 'bocaseca' ? 'Boca Seca' : 'Com Licença');
console.log('n', JSON.stringify((await page.evaluate(() => window.__mdd.audio())).amb.c4), 'sala', i);
if (qual === 'bocaseca') {
  await page.evaluate((i) => window.__mdd.placeIn(i, 3, -8, -Math.PI / 2, 0), i);
  await page.evaluate(() => window.__c5boca().solta());
  await olha('sem giz', 7000, 'window.__c5boca().luz');
} else {
  const SALA = await page.evaluate(() => window.__c5licenca().SALA);
  const D = { L: [1, 0], O: [-1, 0], N: [0, 1], S: [0, -1] }, yaw = { L: -Math.PI / 2, O: Math.PI / 2, N: 0, S: Math.PI };
  for (const q of SALA.solucao) {
    const [px, pz] = await page.evaluate((id) => window.__c5licenca().onde[id], q[0]);
    const [dx, dr] = D[q[1]];
    await page.evaluate(([i, x, z, y]) => window.__mdd.placeIn(i, x, z, y, -0.4), [i, px - dx * 1.2, pz + dr * 1.2, yaw[q[1]]]);
    await page.waitForTimeout(250);
    await page.keyboard.press('e');
    await olha(q, 1900, 'window.__c5licenca().pedras + " " + window.__c5licenca().resolvida');
  }
  console.log('amb', JSON.stringify((await page.evaluate(() => window.__mdd.audio())).amb).slice(0, 260));
  await olha('fim', 2500, 'window.__c5licenca().porta');
}
console.log('ERROS', erros.length, erros.slice(0, 3)); await b.close(); process.exit(0);
