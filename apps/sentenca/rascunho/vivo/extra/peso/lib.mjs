import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const req = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs');
export const { chromium } = (() => { try { return req('playwright'); } catch { return createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'); } })();
export async function abre({ porta = 5390, cel = false, ir, cap = 6, semDesenho = true, config = {} }) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
  const c = await b.newContext(cel ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 } : { viewport: { width: 1280, height: 720 } });
  const p = await c.newPage();
  p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 300)));
  await p.addInitScript(([cfg, sd]) => {
    const g = Storage.prototype.getItem; const q = JSON.stringify(Object.fromEntries(Array.from({ length: 60 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }])));
    Storage.prototype.getItem = function (k) { return /quiz/.test(k) ? q : g.call(this, k); };
    localStorage.setItem('mdd-config-v1', JSON.stringify(cfg));
    window.__noCatchUp = true; window.__semDesenho = false;
    if (sd) for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) { const o = WebGL2RenderingContext.prototype[n]; WebGL2RenderingContext.prototype[n] = function (...a) { if (!window.__semDesenho) o.apply(this, a); }; }
  }, [cel ? { quality: 'media', shadows: 'baixas', ...config } : { quality: 'alta', shadows: 'altas', ...config }, semDesenho]);
  await p.goto(`http://127.0.0.1:${porta}/?${process.env.CAPS ?? "cap6=1"}&ir=${ir}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
  await p.evaluate(() => { window.__semDesenho = true; });
  await p.waitForTimeout(4000);
  await p.evaluate(() => window.__mdd.noHud?.(true));
  await p.evaluate(gancho);
  return { b, p };
}
export function gancho() {
  const M = window.__mdd, T = M.three(), r = T.renderer, S = T.scene;
  const G = (window.__G = { mundo: [0, 0], sombra: [0, 0], n: 0, quem: null });
  let dentro = 0;
  const sm = r.shadowMap.render;
  r.shadowMap.render = function (l, s, c) { const a = r.info.render.calls, t = r.info.render.triangles; const q = G.quem; G.quem = null; sm.call(this, l, s, c); G.quem = q; if (s === S) { G.sombra[0] += r.info.render.calls - a; G.sombra[1] += r.info.render.triangles - t; } };
  const o = r.render;
  r.render = function (s, c) {
    if (s !== S || dentro) return o.call(this, s, c);
    dentro++; const a = r.info.render.calls, t = r.info.render.triangles; const [sa, st] = G.sombra;
    try { o.call(this, s, c); } finally { dentro--; }
    G.mundo[0] += r.info.render.calls - a - (G.sombra[0] - sa); G.mundo[1] += r.info.render.triangles - t - (G.sombra[1] - st);
  };
  const reset = r.info.reset.bind(r.info);
  r.info.reset = () => { G.ult = { mundo: G.mundo, sombra: G.sombra }; G.mundo = [0, 0]; G.sombra = [0, 0]; G.n++; G.fim?.(); reset(); };
  const bd = r.renderBufferDirect;
  r.renderBufferDirect = function (cam, s, g, m, ob, gr) { const a = r.info.render.calls, t = r.info.render.triangles; bd.call(this, cam, s, g, m, ob, gr); if (G.quem) G.quem.push([ob, m, r.info.render.calls - a, r.info.render.triangles - t]); };
  // espera n quadros desenhados inteiros e devolve o último
  window.__quadros = (n) => new Promise((ok) => { let k = 0, sm = [0, 0]; G.fim = () => { if (k > 0 && G.ult.sombra[0] > sm[0]) sm = G.ult.sombra; if (++k > n) { G.fim = null; ok({ m: G.ult.mundo, s: sm }); } }; });
  window.__salaDe = (o2) => { const nomes = window.__nomes ?? (window.__nomes = new Map(T.rooms.map((q) => [q.group, q.name]))); const cam = []; while (o2 && !nomes.has(o2)) { cam.push(o2); o2 = o2.parent; } return [o2 ? nomes.get(o2) : 'FORA', cam]; };
  // os pontos aonde se chega andando
  window.__chao = (i, passo) => {
    const R = T.rooms[i], F = M.footprints()[i], g = 0.25, PR = 0.3; const cache = new Map();
    const livre = (x, z, y) => { const k = Math.round(y * 4); let rs = cache.get(k); if (!rs) cache.set(k, (rs = R.rects(y))); for (const q of rs) { if (q[4] !== undefined && y >= q[4] - 0.3) continue; if (q[5] !== undefined && y < q[5] - 0.5) continue; if (Math.hypot(x - Math.max(q[0], Math.min(q[2], x)), z - Math.max(q[1], Math.min(q[3], z))) < PR - 1e-6) return false; } return true; };
    const s = R.start, f = [[Math.round(s.x / g), Math.round(s.z / g), R.entranceY ?? 0]], v = new Set(), pts = [];
    while (f.length && v.size < 60000) { const [a, b, y] = f.shift(); for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (a + da) * g, z = (b + db) * g; if (x < F.x0 - 1 || x > F.x1 + 1 || z < F.z0 - 1 || z > F.z1 + 1 || !livre(x, z, y)) continue; const h = R.groundY(x, z, y); if (y - h > 1.2) continue; const ch = `${a + da},${b + db},${Math.round(h * 2)}`; if (v.has(ch)) continue; v.add(ch); f.push([a + da, b + db, h]); pts.push([x, z, h]); } }
    // (os mais afastados uns dos outros)
    const e = [[s.x, s.z, R.entranceY ?? 0]]; const d = pts.map((q) => Math.hypot(q[0] - e[0][0], q[1] - e[0][1], (q[2] - e[0][2]) * 1.5));
    while (e.length < 40 && pts.length) { let k = 0; for (let j = 1; j < d.length; j++) if (d[j] > d[k]) k = j; if (d[k] < passo) break; e.push(pts[k]); for (let j = 0; j < d.length; j++) d[j] = Math.min(d[j], Math.hypot(pts[j][0] - pts[k][0], pts[j][1] - pts[k][1], (pts[j][2] - pts[k][2]) * 1.5)); }
    return e.map((q) => q.map((w) => +w.toFixed(2)));
  };
  window.__tex = (gs) => { const v = new Set(); let b = 0; for (const g of gs) g.traverse((o3) => { const m = o3.material; if (!m) return; for (const mt of Array.isArray(m) ? m : [m]) { const l = Object.values(mt); if (mt.uniforms) for (const u of Object.values(mt.uniforms)) l.push(u?.value); for (const tx of l) { if (!tx?.isTexture || v.has(tx.source ?? tx)) continue; v.add(tx.source ?? tx); const im = tx.image; if (im?.width) b += im.width * im.height * 4 * (tx.generateMipmaps ? 1.33 : 1) * (im.depth || 1); } } }); return [v.size, +(b / 1048576).toFixed(1)]; };
}
