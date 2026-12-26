import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [pre, ...ts] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 800), height: +(process.env.VH || 450) }, hasTouch: !!process.env.TOQUE, isMobile: !!process.env.TOQUE })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 600)));
p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 600)));
await p.goto(`http://127.0.0.1:${process.env.PORTA || 5349}/?cap7=1&ir=juiz&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 200000 });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__juiz7, null, { timeout: 400000 });
await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
const i = await p.evaluate(() => window.__mdd.state().room);
const quadros = (n) => p.evaluate((n) => new Promise((f) => { let k = 0; const r = () => (++k >= n ? f() : requestAnimationFrame(r)); requestAnimationFrame(r); }), n);
const V = JSON.parse(process.env.VISTA || '[0,0.4,0,8.6,-12.8]');
const olha = ([x, z, ax, ay, az]) => p.evaluate(([i, x, z, ax, ay, az]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(ax - x), -(az - z)), Math.atan2(ay - 1.6, Math.hypot(ax - x, az - z)), 0), [i, x, z, ax, ay, az]);
await olha(V); await p.waitForTimeout(1200); await p.evaluate(() => (window.__timeScale = 0.0001));
for (const T of ts) {
  const [s, vista] = T.split('@'); await olha(vista ? JSON.parse(vista) : V);
  await p.evaluate((s) => window.__juiz7.linhasEm(s), +s); await quadros(5);
  await p.screenshot({ path: `${pre}_${s.replace('.', '_')}.png`, timeout: 180000 });
  console.log(s, await p.evaluate(() => new Promise((ok) => { const T = window.__mdd.three(); const r = T.renderer; const o = r.render; r.render = function (s, c) { const [a, t] = [r.info.render.calls, r.info.render.triangles]; o.call(this, s, c); if (s !== T.scene) return; r.render = o; ok(`${r.info.render.calls - a} desenhos ${r.info.render.triangles - t} tri`); }; })), JSON.stringify(await p.evaluate(() => window.__juiz7.fase())));
}
await b.close();
