// uso: IRP=letramiuda node quempesa.mjs x,z,ax,ay,az,pes ...  : quem se desenha na passada da cena, por sala e por peça
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=${process.env.IRP}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 100000 });
await p.waitForTimeout(5000);
const i = await p.evaluate(() => { window.__mdd.noHud?.(true); return window.__mdd.state().room; });
if (process.env.ABERTA) { await p.evaluate((n) => { window.__mdd.skipRoom(n); }, i); await p.waitForTimeout(3000); }
for (const c of process.argv.slice(2)) {
  await p.evaluate(([i, x, z, a, b, c, f]) => window.__mdd.placeIn(i, x, z, Math.atan2(-(a - x), -(c - z)), Math.atan2(b - 1.6 - f, Math.hypot(a - x, c - z)), f), [i, ...c.split(',').map(Number)]);
  await p.waitForTimeout(900);
  const r = await p.evaluate((i) => new Promise((ok) => { const T = window.__mdd.three(); const r = T.renderer; const o = r.render; const d = r.renderBufferDirect;
    r.render = function (sc, cam) { if (sc !== T.scene || !this.getRenderTarget()) return o.call(this, sc, cam); r.render = o; const m = {}; const nomes = new Map(T.rooms.map((q) => [q.group, q.name]));
      r.renderBufferDirect = function (cam, s2, g, mat, obj, gr) { let a = obj; const cam2 = []; while (a && !nomes.has(a) && a.parent !== T.scene) { cam2.unshift(a.name || a.type); a = a.parent; } const k = (nomes.get(a) ?? 'fora:' + (a?.name || a?.type)) ; (m[k] ??= {}); obj.geometry.computeBoundingBox(); const B = obj.geometry.boundingBox.clone().applyMatrix4(obj.matrixWorld); const G = T.rooms.find((q) => q.name === nomes.get(a))?.group; if (G) B.applyMatrix4(G.matrixWorld.clone().invert()); const f = (v) => v.toArray().map((t) => t.toFixed(1)).join(','); window.__ey = 1; const q = obj.geometry.attributes.position.count + "v s" + mat.side + " " + cam2.join('>').slice(-40) + ' ' + mat.type.slice(4, 9) + ' ' + f(B.min) + ' | ' + f(B.max); m[k][q] = (m[k][q] ?? 0) + 1; return d.call(this, cam, s2, g, mat, obj, gr); };
      o.call(this, sc, cam); r.renderBufferDirect = d; ok(m); }; }), i);
  0 && await p.screenshot({ path: `s11/deF_${c.replace(/[,.]/g,'_')}.png` }); console.log('\n' + c); for (const [k, v] of Object.entries(r)) console.log(' ', k, Object.values(v).reduce((a, b) => a + b, 0), JSON.stringify(Object.entries(v).sort((a, b) => b[1] - a[1])));
}
await b.close();
