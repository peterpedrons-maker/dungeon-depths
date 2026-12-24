// uso: node prova.mjs <prefixo> [lista]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [pre, lista] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
await p.addInitScript(() => { const g = Storage.prototype.getItem; const q = JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))); Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? q : g.call(this, k); }; });
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 400)));
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=bocafechada&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 100000 });
await p.waitForTimeout(6000);
await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
await p.evaluate(() => window.__mdd.noHud?.(true));
const i = await p.evaluate(() => window.__mdd.state().room);
const poe = (k, c) => p.evaluate(([i, x, z, a, b, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [i + k, ...c]);
for (const [n, k, c] of [['tres', 0, [6.5, -15.5, 0, 2.2, 0, 0]], ['porta', 0, [0, -0.3, 0, 2.2, 8, 1]], ['dentro', -1, [-2, -16.6, -1.6, 1.5, -6, 0]], ['centro', 0, [0, -9, 0, 2.2, 0, 0]]]) {
  await poe(k, c); await p.waitForTimeout(2500);
  for (const v of ['a', 'b', 'c']) { await p.screenshot({ path: `prova/${pre}_${n}_${v}.png` }); await p.waitForTimeout(300); }
  console.log(n, JSON.stringify(await p.evaluate(() => { const f = window.__mdd.perf(); return [window.__mdd.state().room, f.calls, f.tris]; })));
}
if (lista) console.log(await p.evaluate((i) => { const T = window.__mdd.three(); const g = T.rooms[i - 1].group; const out = []; const B = g.children[0].geometry; 
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert();
  for (const o of g.children) { let n = 0, luz = 0; const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; o.traverse((q) => { if (q.isLight) luz++; if (!q.geometry) return; n++; q.geometry.computeBoundingBox(); const bb = q.geometry.boundingBox.clone().applyMatrix4(q.matrixWorld).applyMatrix4(inv); ['x', 'y', 'z'].forEach((a, j) => { mn[j] = Math.min(mn[j], bb.min[a]); mx[j] = Math.max(mx[j], bb.max[a]); }); });
    if (n || luz) out.push([o.type, o.name, 'n' + n, luz ? 'LUZ' : '', o.visible ? '' : 'inv', mn.map((v) => v.toFixed(1)), mx.map((v) => v.toFixed(1))].join(' ')); } return out.join('\n'); }, i));
await b.close();
