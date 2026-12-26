// node olha.mjs <prefixo> <n do lugar> <t> <quantas>   : procura sítios com espaço em volta e fotografa-os
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const [pre, ns, Q = 8] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await b.newPage({ viewport: { width: 640, height: 360 } });
page.on('pageerror', (e) => console.log('erro', e.message.slice(0, 300)));
await page.goto('http://127.0.0.1:5321/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 240000 });
await page.evaluate(() => void window.__mdd.fim('lancar'));
await page.waitForFunction(() => window.__ar?.lugares, null, { timeout: 200000 });
const T0 = [0, 2.6, 4.9, 7.1];
for (const n of ns.split(',').map(Number)) {
  await page.evaluate(([t]) => void window.__mdd.fim(undefined, 5, t, true), [T0[n] + 1]);
  await page.waitForFunction(() => window.__mdd.fim()?.i === 5, null, { timeout: 280000 });
  await page.waitForTimeout(1200);
  const c = await page.evaluate(([n, Q]) => {
    const { lugares, THREE } = window.__ar;
    const l = lugares[n];
    const g = l.c.g;
    g.updateMatrixWorld(true);
    const O = new THREE.Vector3().setFromMatrixPosition(g.matrixWorld);
    const ms = [];
    const bx = new THREE.Box3();
    g.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !o.material.transparent && o.geometry?.attributes?.position) { ms.push(o); } });
    for (const m of ms) bx.expandByObject(m);
    bx.translate(O.clone().negate());
    const rc = new THREE.Raycaster();
    const dirs = [];
    for (let i = 0; i < 40; i++) { const y = 1 - (2 * (i + 0.5)) / 40, r = Math.sqrt(1 - y * y), a = i * 2.39996; dirs.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); }
    let s = 12345; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const out = [];
    const t0 = performance.now();
    for (let k = 0; k < 400 && performance.now() - t0 < 25000; k++) {
      const p = new THREE.Vector3().lerpVectors(bx.min, bx.max, 0).set(bx.min.x + rnd() * (bx.max.x - bx.min.x), bx.min.y + rnd() * (bx.max.y - bx.min.y), bx.min.z + rnd() * (bx.max.z - bx.min.z));
      let min = 99, livre = 0; const ds = [];
      for (const d of dirs) { rc.set(p.clone().add(O), d); rc.far = 40; const h = rc.intersectObjects(ms, false)[0]; const q = h ? h.distance : 99; ds.push(q); if (q > 98) livre++; min = Math.min(min, q); }
      if (min < 1.7 || livre > 6) continue;
      let bi = 0, bv = 0;
      dirs.forEach((d, i) => { if (Math.abs(d.y) < 0.55) { const v = Math.min(18, ds[i]); if (v > bv) (bv = v), (bi = i); } });
      out.push({ p: p.toArray().map((x) => +x.toFixed(1)), d: dirs[bi].toArray().map((x) => +x.toFixed(2)), min: +min.toFixed(1), far: +bv.toFixed(1), v: ds.reduce((a, q) => a + Math.min(q, 12), 0) });
    }
    out.sort((a, b) => b.v - a.v);
    const fica = [];
    for (const o of out) if (fica.every((f) => Math.hypot(f.p[0] - o.p[0], f.p[1] - o.p[1], f.p[2] - o.p[2]) > 3)) fica.push(o);
    return { bx: [bx.min.toArray(), bx.max.toArray()].map((a) => a.map((x) => +x.toFixed(1))), n: out.length, c: fica.slice(0, Q) };
  }, [n, +Q]);
  console.log(n, JSON.stringify(c));
  let k = 0;
  for (const x of c.c) {
    await page.evaluate(([n, x, t]) => {
      const { lugares, THREE } = window.__ar;
      const l = lugares[n];
      l.de.set(...x.p); l.ate.set(...x.p); l.olha.set(x.p[0] + x.d[0] * 6, x.p[1] + x.d[1] * 6, x.p[2] + x.d[2] * 6); l.tomba = 0;
      window.__mdd.fim(undefined, 5, t, true);
    }, [n, x, T0[n] + 1]);
    await page.waitForTimeout(900);
    await page.screenshot({ path: `/tmp/claude-0/s/744101831698/scratchpad/sec/${pre}_${n}${String(k++).padStart(2, '0')}_${x.p.join(' ')}.png`, timeout: 180000 });
  }
}
await b.close();
