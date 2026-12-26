import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const page = await b.newPage({ viewport: { width: 320, height: 180 } });
page.setDefaultTimeout(200000);
await page.goto('http://127.0.0.1:5321/?cap6=1&ir=escada3&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play' && window.__mdd.nao, null, { timeout: 280000 });
const o = await page.evaluate(async () => {
  const M = window.__mdd, T = M.three(), i = M.rooms().findIndex((r) => r.n.endsWith('Sempre Embaixo da Luz')), v = M.rooms().findIndex((r) => r.n.endsWith('A Varanda'));
  const THREE = window.THREE ?? (await import('/node_modules/.vite/deps/three.js'));
  const gs = [T.rooms[i].group, T.rooms[v].group]; gs.forEach((g) => g.updateWorldMatrix(true, true));
  const ray = new THREE.Raycaster(); ray.camera = T.camera;
  const ms = []; gs.forEach((g, k) => g.traverse((m) => { if (m.isMesh && !(m.material.transparent)) { m.geometry.computeBoundingBox?.(); ms.push([m, k]); } }));
  const out = [];
  for (const [ex, ey, ez] of [[-4.55, 19.6, -0.75], [-4.35, 19.6, -1.15]]) for (const pit of [-0.6, -0.3, 0, 0.3, 0.6, 1]) {
    const e = new THREE.Vector3(...M.localToWorld(i, ex, ey, ez)); let l = '';
    const linha = [];
    for (let a = 180; a < 262; a += 1) { // (angulo em planta: 180 = oeste, 270 = sul/-z, 90 = +z)
      const t = a * Math.PI / 180;
      const p = new THREE.Vector3(...M.localToWorld(i, ex + Math.cos(t), ey + pit, ez + Math.sin(t)));
      ray.set(e, p.sub(e).normalize());
      let m = null; for (const [x, k] of ms) { const h = ray.intersectObject(x, false)[0]; if (h && (!m || h.distance < m.d)) { const q = M.worldToLocal(i, h.point.x, h.point.y, h.point.z); m = { d: h.distance, k, q: q.map((n) => +n.toFixed(2)) }; } }
      linha.push(`${a}:${m ? `${m.k ? 'V' : 'P'} ${m.d.toFixed(1)} (${m.q})` : 'NADA'}`);
    }
    out.push([ex, ez, pit, linha.join(' | ')]);
  }
  // e para o norte-oeste
  return out;
});
o.forEach((x) => console.log(x[0], x[1], x[2], (x[3].match(/\d+:NADA/g) ?? []).join(' ')));
await b.close();
