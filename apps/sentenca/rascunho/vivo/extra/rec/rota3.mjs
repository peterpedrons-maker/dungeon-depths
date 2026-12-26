// traça o caminho mais folgado da porta à entrada em cada sala do recuo
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await b.newPage({ viewport: { width: 320, height: 180 } });
page.on('pageerror', (e) => console.log('erro', e.message.slice(0, 300)));
await page.goto('http://127.0.0.1:5321/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await page.evaluate(async (l) => { const m = await import('/src/scene/finais/recuo.ts'); const ps = []; for (const [f, n] of l) ps.push({ faz: (await import('/src/scene/rooms/' + f + '.ts'))[n], meio: [] }); m.PARADAS.splice(0, 6, ...ps); void window.__mdd.fim('denovo'); }, JSON.parse(process.argv[2]));
await page.waitForFunction(() => window.__recuo?.filter(Boolean).length === 6, null, { timeout: 300000 });
await page.evaluate(() => window.__mdd.fim(undefined, 0, 1, true));
for (const k of [0, 1, 2, 3, 4, 5]) {
  const o = await page.evaluate((k) => {
    const { r, en, ex, y0, y1, THREE } = window.__recuo[k];
    const t0 = performance.now();
    r.group.updateWorldMatrix(true, true);
    const inv = r.group.matrixWorld.clone(), W = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(inv);
    // as caixas de cada malha (as instâncias, uma a uma), no espaço da sala
    const ms = [], m4 = new THREE.Matrix4(), inv4 = inv.clone().invert();
    r.group.traverseVisible((m) => {
      if (!m.isMesh || m.userData.semColisao) return;
      const mt = Array.isArray(m.material) ? m.material[0] : m.material;
      if (mt.blending === THREE.AdditiveBlending || (mt.transparent && (mt.opacity < 0.5 || !mt.depthWrite))) return;
      ms.push(m);
    });
    const ray = new THREE.Raycaster();
    const bate = (o, d, far) => { ray.set(o, d); ray.far = far; let m = Infinity; for (const x of ms) { const h = []; x.raycast(ray, h); for (const y of h) if (y.distance < m) m = y.distance; } return m; };
    const P = 0.4, cache = new Map(), D8 = Array.from({ length: 8 }, (_, a) => new THREE.Vector3(Math.cos(a * Math.PI / 4), 0, Math.sin(a * Math.PI / 4)));
    const dn = new THREE.Vector3(0, -1, 0);
    const info = (i, j, h) => {
      const c = `${i},${j},${Math.round(h * 2)}`;
      if (cache.has(c)) return cache.get(c);
      const x = i * P, z = j * P, o = W(x, h + 1.7, z);
      const f = bate(o, dn, 2.6);
      const chao = f < 2.6 ? h + 1.7 - f : null;
      const y = chao ?? h;
      let folga = 1.2;
      for (const e of [1.0, 1.7]) for (const d of D8) folga = Math.min(folga, bate(W(x, y + e, z), d, 1.2));
      const v = { y, falta: chao === null, folga };
      cache.set(c, v);
      return v;
    };
    const a = [ex.x - ex.dx * 1.6, ex.z - ex.dz * 1.6], q = [en.x + en.dx * 1.6, en.z + en.dz * 1.6];
    const G = [Math.round(q[0] / P), Math.round(q[1] / P)], S0 = [Math.round(a[0] / P), Math.round(a[1] / P)];
    const best = new Map(), aberta = [{ i: S0[0], j: S0[1], h: y0, g: 0, de: null }];
    const hh = (n) => Math.hypot(n.i - G[0], n.j - G[1]);
    let fim = null, passos = 0;
    while (aberta.length && passos++ < 9000 && performance.now() - t0 < 100000) {
      let m = 0;
      for (let u = 1; u < aberta.length; u++) if (aberta[u].g + hh(aberta[u]) < aberta[m].g + hh(aberta[m])) m = u;
      const n = aberta.splice(m, 1)[0], c = `${n.i},${n.j},${Math.round(n.h)}`;
      if (best.has(c)) continue;
      best.set(c, 1);
      if (hh(n) < 1.5) { fim = n; break; }
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const v = info(n.i + di, n.j + dj, n.h);
        if (v.folga < 0.33 || Math.abs(v.y - n.h) > 0.75) continue;
        aberta.push({ i: n.i + di, j: n.j + dj, h: v.y, g: n.g + Math.hypot(di, dj) * (1 + (v.falta ? 3 : 0) + (v.folga < 1.2 ? 2 * (1.2 - v.folga) : 0)), de: n });
      }
    }
    const cam = [];
    for (let n = fim; n; n = n.de) cam.unshift([+(n.i * P).toFixed(2), +(n.j * P).toFixed(2), +n.h.toFixed(2)]);
    let perto = null; if (!fim) { const all = [...best.keys()].map((c) => c.split(',').map(Number)); all.sort((a, b) => Math.hypot(a[0]-G[0],a[1]-G[1]) - Math.hypot(b[0]-G[0],b[1]-G[1])); perto = all.slice(0, 3).map((c) => [c[0]*P, c[1]*P, c[2]]); }
    return { perto, nome: r.name, a, q, y0, y1, malhas: ms.length, passos, ms: Math.round(performance.now() - t0), cam };
  }, k);
  console.log(JSON.stringify(o));
}
await b.close();
