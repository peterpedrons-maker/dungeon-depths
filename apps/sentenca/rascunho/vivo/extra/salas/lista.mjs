// node lista.mjs k vista : o que a sala desenha nessa vista (por malha)
import { createRequire } from 'node:module';
import { SALAS, VISTAS } from './vistas.mjs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , k, vs] = process.argv;
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await (await browser.newContext({ viewport: { width: 640, height: 360 } })).newPage();
await page.goto(`http://127.0.0.1:5317/?cap4=1&ir=${SALAS[k]}&splash=0&titulo=0&intro=0&lang=pt`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__mdd?.boot?.().ready && window.__mdd.state().room >= 0, null, { timeout: 240000 });
const ev = (f, a) => page.evaluate(f, a);
await page.waitForTimeout(2000);
const i = await ev(() => window.__mdd.state().room);
for (const n of vs.split(',')) {
  const [x, y, z, tx, ty, tz] = VISTAS[k][n];
  await ev(([i, x, y, z, yaw, p]) => { const q = window.__mdd.localToWorld(i, x, y, z); window.__mdd.place(q[0], q[2], 0, p, q[1]); window.__mdd.lookIn(i, yaw, p); }, [i, x, y, z, Math.atan2(-(tx - x), -(tz - z)), Math.atan2(ty - (y + 1.6), Math.hypot(tx - x, tz - z))]);
  await page.waitForTimeout(1500);
  console.log('== vista', n, await ev(async () => {
    const t = window.__mdd.three(); const L = new Map();
    const r = t.renderer; const o = r.renderBufferDirect.bind(r); let on = false; const O = r.render.bind(r);
    r.render = (s, c) => { on = s === t.scene && c.isPerspectiveCamera && !on; O(s, c); on = false; };
    let q = null; r.renderBufferDirect = function (cam, sc, g, m, ob, gr) { if (on && cam.isPerspectiveCamera) { const cor = m.color ? '#' + m.color.getHexString() : ''; const nome = `${ob.type} ${m.type} ${cor} tri${Math.round((g.index?.count ?? g.attributes.position?.count ?? 0) / 3)} ${ob.name} ${ob.parent?.name ?? ''}`; (window.__L ??= new Map()).set(ob.id + '/' + m.id, nome); } return o(cam, sc, g, m, ob, gr); };
    window.__L = new Map(); await new Promise((r) => setTimeout(r, 600)); r.renderBufferDirect = o; r.render = O;
    const a = [...window.__L.values()]; return a.length + '\n' + a.sort().join('\n');
  }));
}
await browser.close();
