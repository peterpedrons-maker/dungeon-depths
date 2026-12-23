// node v.mjs <prefixo> <vistas,...> [L A] [extra da url]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const [,, P, quais, W = '960', H = '540', extra = ''] = process.argv;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const p = await b.newPage({ viewport: { width: +W, height: +H } });
p.on('pageerror', (e) => console.log('ERRO', e.message));
p.on('console', (m) => m.type() === 'error' && console.log('console', m.text().slice(0, 300)));
await p.goto('http://127.0.0.1:5321/?ir=abeira&cap5=1&titulo=0&intro=0&splash=0&lang=pt' + extra, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__mdd.rooms, null, { timeout: 60000 });
await p.waitForTimeout(1200);
await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
await p.evaluate(() => window.__mdd.noHud());
const acha = (n) => p.evaluate((n) => window.__mdd.rooms().findIndex((x) => JSON.stringify(x).includes(n)), n);
const [beira, molhada] = [await acha('A Beira'), await acha('Pedra Molhada')];
// olhar de (x,z) para um ponto do abismo (coordenadas do abismo): beira = abismo - (0,24,-26)
const mira = (x, z, tx, ty, tz, h = 1.6) => { const d = [tx - x, ty - 24 - h, tz + 26 - z]; return [Math.atan2(-d[0], -d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]))]; };
const VS = {
  ent: [beira, 11.2, -2.25, Math.PI * 0.62, -0.12, 0],
  ent0: [beira, 11.2, -2.25, Math.PI / 2, 0, 0],
  bC: [beira, 0, -0.45, ...mira(0, -0.45, 0, 8, -4), 0],
  bC2: [beira, 0, -0.45, ...mira(0, -0.45, 0, 1, -12), 0],
  bSE: [beira, 4, -0.45, ...mira(4, -0.45, 6, 13, 0), 0],
  bSW: [beira, 0, -0.45, ...mira(0, -0.45, -7, 16, 0), 0],
  bO: [beira, 7, -0.45, ...mira(7, -0.45, -12, 10, -6), 0],
  bL: [beira, -9, -0.45, ...mira(-9, -0.45, 12, 3, -12), 0],
  bO2: [beira, 7, -0.45, ...mira(7, -0.45, -12, 25, -7), 0],
  eco: [beira, 0, -0.45, ...mira(0, -0.45, 6, 0, -9), 0],
  esc: [beira, 0.5, -1.5, Math.PI / 2 - 0.22, 0.1, 0],
  oeste: [beira, -5, -1.8, Math.PI / 2, 0, 0],
  leste: [beira, -10.8, -2.2, -Math.PI / 2, 0, 0],
  pat: [beira, -8.4, -3.8, Math.PI / 2 - 0.9, 0.05, 2.5],
  t_s6: [beira, 5, -0.45, ...mira(5, -0.45, -12, 26, -6), 0],
  t_s8: [beira, 0, -0.45, ...mira(0, -0.45, -6, 22.5, 0), 0],
  t_s12: [beira, 0, -0.45, ...mira(0, -0.45, 3.5, 15.5, 0), 0],
  t_s13: [beira, 0, -0.45, ...mira(0, -0.45, 8, 14, 0), 0],
  t_s14: [beira, -6, -0.45, ...mira(-6, -0.45, 12, 2, -9.5), 0],
  t_portao6: [beira, 5, -0.45, ...mira(5, -0.45, -12, 5, -6), 0],
  t_boca6: [beira, 0, -0.45, ...mira(0, -0.45, -5, 8.8, 0), 0],
  borda: [beira, 1.5, -0.45, ...mira(1.5, -0.45, -1.5, 9, -3), 0],
  banco: [beira, 9.9, -1.6, Math.PI / 2 + 0.55, -0.3, 0],
  fio: [beira, 1.6, -1.6, -1.25, -0.6, 0],
  fio2: [beira, 5.2, -0.45, Math.PI * 0.62, -0.75, 0],
  desce: [beira, -9, -4.4, Math.PI + 0.1, -0.35, 2.5],
  tampa: [molhada, 4.6, -0.6, Math.PI / 2, 0.45, -2.5],
  tampa2: [molhada, 5.6, -0.7, Math.PI / 2, 0.75, -2.5],
};
for (const v of quais.split(',').filter(Boolean)) {
  await p.evaluate((a) => window.__mdd.placeIn(...a), VS[v]);
  await p.waitForTimeout(+W > 1000 ? 1600 : 800);
  await p.screenshot({ path: `${P}${v}.png` });
  console.log(v, await p.evaluate(() => { const r = window.__mdd.three().renderer.info.render; return r.calls + ' calls ' + r.triangles + ' tri'; }));
}
if (process.env.JS) console.log(JSON.stringify(await p.evaluate(process.env.JS), null, 0));
const st = () => p.evaluate(() => { const s = window.__mdd.state(); return [s.x - 42.55, s.y + 104, s.z + 29.95].map(v => v.toFixed(2)).join(' '); });
await p.evaluate((a) => window.__mdd.placeIn(...a), [beira, -2.6, -3.75, Math.PI / 2, 0, 0]); await p.waitForTimeout(400);
await p.keyboard.down('w'); for (let i = 0; i < 9; i++) { await p.waitForTimeout(900); console.log(await st()); } await p.keyboard.up('w');
await p.evaluate((a) => window.__mdd.placeIn(...a), [beira, -9, -3.75, 0, 0, 2.5]); await p.waitForTimeout(400);
await p.keyboard.down('w'); for (let i = 0; i < 5; i++) { await p.waitForTimeout(900); console.log('vao', await st()); } await p.keyboard.up('w');
console.log(await p.evaluate(() => JSON.stringify(window.__mdd.rectsNear?.())?.slice(0, 1500)));
await b.close();
