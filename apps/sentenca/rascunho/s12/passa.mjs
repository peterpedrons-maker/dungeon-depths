import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio'] });
const abre = async (q) => { const p = await b.newPage({ viewport: { width: 320, height: 180 } }); p.on('pageerror', (e) => console.log('ERRO', e.message));
  await p.goto('http://127.0.0.1:5321/?' + q + 'titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__mdd?.rooms && window.__mdd.boot().mode === 'play', null, { timeout: 200000 }); await p.waitForTimeout(3000); return p; };
const sala = (p, n) => p.evaluate((n) => window.__mdd.rooms().findIndex((r) => JSON.stringify(r).includes(n)), n);
{ const p = await abre(''); console.log('sem a chave:', await p.evaluate(() => { const r = JSON.stringify(window.__mdd.rooms()); return [window.__mdd.rooms().length, r.includes('Papel de Seda'), r.includes('Pescoço')]; }), await p.evaluate(() => window.__mdd.boot().mode)); await p.close(); }
for (const [de, para, x, z, yaw, feet] of [['Mal Contado', 'Pescoço Duro', -7, -15, Math.PI / 2, 0], ['Pescoço Duro', 'Papel de Seda', 0, -1.2, Math.PI, 0]]) {
  const p = await abre('cap6=1&ir=' + (de === 'Mal Contado' ? 'malcontado' : 'pescoco') + '&'); const [i, j] = [await sala(p, de), await sala(p, para)];
  console.log(de, i, para, j, Object.keys(await p.evaluate(() => Object.fromEntries(Object.keys(window.__mdd).filter((k) => /skip|solve|resol|salta/i.test(k)).map((k) => [k, 1])))));
  const r = await p.evaluate((i) => { const m = window.__mdd; const f = m.skip ?? m.solve ?? m.resolve; return f ? (f(i), 'ok') : 'sem gancho'; }, i); await p.waitForTimeout(1500);
  await p.evaluate(([i, x, z, y, f]) => window.__mdd.placeIn(i, x, z, y, 0, f), [i, x, z, yaw, feet]); await p.keyboard.down('w');
  const foi = await p.waitForFunction((j) => window.__mdd.state().room === j, j, { timeout: 40000 }).then(() => true, () => false); await p.keyboard.up('w');
  console.log(r, de, '->', para, foi, JSON.stringify(await p.evaluate(() => { const s = window.__mdd.state(); return [s.room, s.x, s.z, window.__mdd.feet()]; }))); await p.close(); }
await b.close();
