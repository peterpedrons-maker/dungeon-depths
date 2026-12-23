import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
setTimeout(() => { console.log('TEMPO'); process.exit(1); }, 100000).unref();
const page = await b.newPage({ viewport: { width: 320, height: 180 } });
const erros = []; page.on('pageerror', (e) => erros.push(e.message));
const ir = process.argv[2] === 'tampa' ? 'pedramolhada' : 'frionospes';
await page.goto(`http://127.0.0.1:5321/?ir=${ir}&cap5=1&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot?.().mode === 'play', null, { timeout: 60000 });
await page.keyboard.press('Shift');
await page.waitForFunction(() => window.__mdd.audio().amb.c4.n >= 30, null, { timeout: 30000 }).catch(() => console.log('som incompleto'));
const A = () => page.evaluate(() => window.__mdd.audio());
let n0 = (await A()).logN;
const nota = async (t) => { const r = await A(); console.log(t, '|', r.log.slice(-Math.min(60, r.logN - n0 || 0.1)).filter((x) => !/^(drip|crackle)/.test(x)).join(' ') || '-', '| c4', JSON.stringify(r.amb.c4), 'fogo', r.amb.fire); n0 = r.logN; };
const F = () => page.evaluate(() => { const { SALA, ...r } = window.__c5frio(); return JSON.stringify(r); });
const rs = await page.evaluate(() => window.__mdd.rooms().map((x) => JSON.stringify(x)));
const i = rs.findIndex((x) => x.includes(ir === 'frionospes' ? 'Frio nos P' : 'Pedra Molhada'));
const vai = (x, z, y, p, f = 0) => page.evaluate((a) => window.__mdd.placeIn(...a), [i, x, z, y, p, f]);
const ate = (f, arg, ms = 15000) => page.waitForFunction(f, arg, { timeout: ms, polling: 30 }).then(() => true, () => false);
if (ir === 'pedramolhada') {
  await vai(2.2, -1, Math.PI / 2, 0.3, -1.3); await page.waitForTimeout(500); await nota('antes');
  const h0 = await page.evaluate(() => JSON.stringify(window.__mdd.state()).slice(0, 700)); console.log(h0);
  await page.keyboard.press('e'); await page.waitForTimeout(700); await nota('E');
  console.log(await page.evaluate(() => JSON.stringify(window.__mdd.state()).slice(0, 700)));
} else {
  await vai(0, -12.1, Math.PI, 0.2); await page.waitForTimeout(4000); await nota('chegou');
  const cai = (...ids) => page.evaluate((l) => l.forEach((id) => window.__c5frio().cai(id)), ids);
  await cai('C1'); await ate(() => window.__c5frio().diferenca === 1); await page.waitForTimeout(1800); await nota('C1'); console.log(await F());
  await cai('P1'); await ate(() => window.__c5frio().diferenca === 0); await page.waitForTimeout(1800); await nota('P1, nivela'); console.log(await F());
  await cai('C5', 'P2', 'P3'); await ate(() => window.__c5frio().caidos.length === 5 && window.__c5frio().diferenca === 0); await page.waitForTimeout(1800); await nota('tres juntos (nivel a nivel)'); console.log(await F());
  await cai('C2'); await ate(() => window.__mdd.recusas().n > 0); await page.waitForTimeout(1500); await nota('C2: encosta e recusa');
  await ate(() => !window.__c5frio().tocou && window.__c5frio().caidos.length === 0); await page.waitForTimeout(3500); await nota('voltou'); console.log(await F());
  await page.evaluate(() => window.__c5frio().puxa()); await ate(() => !window.__c5frio().puxada); await page.waitForTimeout(700); await nota('corrente'); 
  await cai('P0'); await ate(() => window.__mdd.recusas().n > 1); await page.waitForTimeout(300); await nota('setimo');
}
console.log('ERROS', erros.length, erros.slice(0, 3)); await b.close(); process.exit(0);
