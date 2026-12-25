import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 640, height: 360 } })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 300)));
await p.goto('http://127.0.0.1:5321/?cap6=1&ir=vistacansada&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 200000 });
await p.waitForTimeout(4000);
const i = await p.evaluate(() => window.__mdd.state().room);
for (const [n, c] of Object.entries({ frente: [-1.4, -20.15, -2.95, 3.22, -20.15, 2], vem: [-2, -23.6, -2.1, 3.2, -19, 2], meio: [-1.75, -21.9, -2.95, 3.1, -19.9, 2], volta: [-2, -17.2, -2.1, 3.2, -21.5, 2] })) {
  await p.evaluate(([i, x, z, a, y, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(y - 1.6 - f, Math.hypot(a - x, c - z)), f), [i, ...c]);
  await p.waitForTimeout(1500);
  console.log(n, JSON.stringify(await p.evaluate(() => new Promise((ok) => { const T = window.__mdd.three(); const r = T.renderer; const o = r.render; r.render = function (s, c) { const [a, t] = [r.info.render.calls, r.info.render.triangles]; o.call(this, s, c); if (s !== T.scene) return; r.render = o; ok({ desenhos: r.info.render.calls - (r.info.autoReset ? 0 : a), tri: r.info.render.triangles - (r.info.autoReset ? 0 : t) }); }; }))));
}
console.log('o friso', JSON.stringify(await p.evaluate((i) => { const T = window.__mdd.three(); const l = []; T.rooms[i].group.traverse((o) => { if (!o.isMesh) return; o.geometry.computeBoundingBox(); const B = o.geometry.boundingBox; if (B.min.z > -21.5 && B.max.z < -18.8 && B.min.z < -21.2) l.push(o.geometry.attributes.position.count / 3); }); return l; }, i)));
await b.close();
