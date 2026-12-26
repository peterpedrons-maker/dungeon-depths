// uso: VW VH TOQUE node ler15.mjs <pre> : a porta lida de cada sítio, parado; o campo no tempo; a volta ao andar e ao desviar; a mira e o recolher
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const pre = process.argv[2];
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 844), height: +(process.env.VH || 390) }, hasTouch: !!process.env.TOQUE, isMobile: !!process.env.TOQUE })).newPage();
await p.addInitScript(() => { const g = Storage.prototype.getItem; const q = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))); Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? q : g.call(this, k); }; });
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 400)));
await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=vintepassos&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.waitForTimeout(3000);
await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
await p.evaluate(() => window.__mdd.noHud?.(true));
const i = await p.evaluate(() => window.__mdd.state().room);
const poe = (x, z, a, y, c, f) => p.evaluate(([i, x, z, a, y, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6 - f, Math.hypot(a - x, c - z)), f), [i, x, z, a, y, c, f]);
const fov = () => p.evaluate(() => +window.__mdd.three().camera.fov.toFixed(1));
const ate = async () => { let v = -1; for (let k = 0; k < 25; k++) { await p.waitForTimeout(400); const w = await fov(); if (Math.abs(w - v) < 0.05 && k > 3) return w; v = w; } return v; };
for (const [n, x, z, f] of [['patamar', 0.3, -0.9, 1], ['l1', 4.2, -0.95, 2.225], ['l22', 6.4, -2.25, 2.925], ['l2b', 6.35, -4.6, 4.15], ['alto', 6.2, -6.4, 4.5]]) {
  await poe(x, z, 0.3, 6, -8.4, f); const f0 = await ate();
  await poe(x, z, 0.3, 1.6, -8.4, f); const f1 = await ate();
  await p.screenshot({ path: `${pre}_${n}.png`, timeout: 180000 });
  console.log(n, 'fora', f0, 'na porta', f1);
}
// o campo no tempo do jogo, ao entrar e ao andar
const seg = (ms) => p.evaluate((ms) => new Promise((ok) => { const c = window.__mdd.three().camera; const t0 = performance.now(); const o = []; const q = () => { const t = performance.now() - t0; o.push([Math.round(t), +c.fov.toFixed(1)]); t < ms ? requestAnimationFrame(q) : ok(o.filter((_, k) => k % Math.ceil(o.length / 14) === 0)); }; q(); }), ms);
await poe(6.4, -2.25, 0.3, 6, -8.4, 2.925); await ate();
await poe(6.4, -2.25, 0.3, 1.6, -8.4, 2.925); console.log('fecha', JSON.stringify(await seg(2500)));
await p.keyboard.down('w'); console.log('anda ', JSON.stringify(await seg(1500))); await p.keyboard.up('w');
await b.close();
