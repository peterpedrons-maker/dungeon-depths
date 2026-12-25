// simula o andar do motor (move/vertical de movement.ts) por cada escada, a 60, 30 e 20 quadros, a passo e a correr; e compara o chão com a pedra desenhada
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 320, height: 180 } })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=pescoco&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 60000 });
const out = await p.evaluate(async () => {
  const THREE = await import('/@id/three');
  const M = window.__mdd, T = M.three(), i = M.state().room, R = T.rooms[i];
  const Y = (k) => 3.65 + 3.67 * k, XS = [-8, -5.6, 0, 5.6, 8];
  const lajes = [[1, 2, 3], [2, 1, 2], [3, 1, 2], [4, 1, 2], [4, 2, 3], [5, 1, 2]];
  const casos = [];
  for (const z of [-11.6, -11.2, -10.8]) casos.push(['subida', '000000', [-5.8, z, 0], [3.2, z, Y(0)]]);
  for (const z of [-4, -3, -2]) casos.push(['patamar', '000000', [4.2, z, 0], [7.2, z, 1]]);
  for (const [n, k, a, z0, z1] of [['lance0', 0, -8, -14.2, -15.8], ['lance1', 1, 6.8, -14.6, -16], ['lance2', 2, 6.8, -13.8, -12.4]])
    for (const dx of [0.32, 0.6, 0.9]) { const s = Math.sign(z1 - z0); casos.push([n, '000000', [a + dx, z0 - s * (n === 'lance2' ? 0.6 : 0.9), Y(k)], [a + dx, z1 + s * 0.07, Y(k + 1)]]); }
  lajes.forEach(([k, a, c], n) => { for (const e of [1, 2]) for (const z of [-15.9, -14.2, -12.5]) { const L = '000000'.split(''); L[n] = String(e); const [x0, x1] = [XS[a], XS[c]]; const lo = e === 1 ? x0 + 0.47 : x1 - 0.47, hi = e === 1 ? x1 - 0.47 : x0 + 0.47; casos.push([`laje${n}${e === 1 ? 'A' : 'B'}`, L.join(''), [lo, z, Y(k - 1) + 0.31], [hi, z, Y(k) - 0.31]]); } });
  const PR = 0.3, res = [], D = 0.34;
  const ray = new THREE.Raycaster();
  const G = R.group; G.updateMatrixWorld(true);
  for (const [nome, L, A, B] of casos) {
    window.__c6pescocoPoe(L.split('').map(Number), true); G.updateMatrixWorld(true);
    // o que se vê: raio de cima para baixo, em 40 pontos
    let mais = 0, menos = 0, nada = 0;
    for (let q = 0; q <= 40; q++) { const u = q / 40, x = A[0] + (B[0] - A[0]) * u, z = A[1] + (B[1] - A[1]) * u; const pe = A[2] + (B[2] - A[2]) * u; const g = R.groundY(x, z, pe + 0.2);
      const o = G.localToWorld(new THREE.Vector3(x, g + 0.9, z)); ray.set(o, new THREE.Vector3(0, -1, 0)); ray.far = 3; const vis = []; G.traverseVisible((m) => m.isMesh && vis.push(m)); const h = ray.intersectObjects(vis, false).find((t) => t.object.material.colorWrite !== false && (t.object.material.opacity ?? 1) > 0.5);
      if (!h) { nada++; continue; } const y = G.worldToLocal(h.point.clone()).y; mais = Math.max(mais, y - g); menos = Math.min(menos, y - g); }
    for (const [sent, de, para] of [['sobe', A, B], ['desce', B, A]]) for (const [fps, corre] of [[60, 1], [60, 1.35], [30, 1], [30, 1.35], [20, 1], [20, 1.35]]) {
      const dt = 1 / fps; let [x, z] = de, pes = R.groundY(de[0], de[1], de[2] + 0.1), vy = 0, v = 0, t = 0, ar = 0, bate = 0, forte = 0, salto = 0, fim = null;
      const d = [para[0] - de[0], para[1] - de[1]], c = Math.hypot(...d); d[0] /= c; d[1] /= c;
      M.placeIn(i, x, z, 0, 0, pes); const p0 = new THREE.Vector3(x, 0, z); R.clampPlayer(p0);
      while (t < 9) {
        t += dt; M.placeIn(i, x, z, 0, 0, pes);
        const rit = R.ritmo(x, z, pes); const run = (rit === 1 ? corre : 1) * rit; v += (4.2 * run - v) * (1 - Math.exp(-dt * 15));
        const n = Math.max(1, Math.ceil((v * dt) / 0.1));
        for (let s = 0; s < n; s++) { const a0 = x, b0 = z; x += (d[0] * v * dt) / n; z += (d[1] * v * dt) / n;
          for (let q = 0; q < 2; q++) for (const r of R.rects(pes)) { if (r[4] !== undefined && pes >= r[4] - 0.3) continue; if (r[5] !== undefined && pes < r[5] - 0.5) continue; const qx = Math.max(r[0], Math.min(r[2], x)), cz = Math.max(r[1], Math.min(r[3], z)); const e = Math.hypot(x - qx, z - cz); if (e < PR && e > 1e-6) (x = qx + ((x - qx) / e) * PR, z = cz + ((z - cz) / e) * PR); }
          p0.set(x, 0, z); R.clampPlayer(p0); x = p0.x; z = p0.z; }
        const g = R.groundY(x, z, pes), df = g - pes; salto = Math.max(salto, df);
        if (df >= 0 || (df > -D && vy === 0)) (pes = g, vy = 0); else { ar++; vy -= 22 * dt; pes += vy * dt; if (pes <= g) (bate++, forte = Math.max(forte, Math.min(1, -vy / 9)), pes = g, vy = 0); }
        const u = ((x - de[0]) * d[0] + (z - de[1]) * d[1]) / c; if (u >= 1) { fim = 'ok'; break; }
      }
      res.push({ nome, z: +A[1].toFixed(1), x: +A[0].toFixed(1), sent, fps, corre, fim: fim ?? 'PRESO', t: +t.toFixed(1), pes: +pes.toFixed(2), quer: +para[2].toFixed(2), bate, forte: +forte.toFixed(2), mais: +mais.toFixed(2), menos: +menos.toFixed(2), nada });
    }
  }
  return res;
});
await b.close();
import { writeFileSync } from 'node:fs'; writeFileSync('sim.json', JSON.stringify(out));
const g = {}; for (const r of out) (g[r.nome] ??= []).push(r);
for (const [n, l] of Object.entries(g)) console.log(n.padEnd(8), 'presos', l.filter((r) => r.fim !== 'ok').length + '/' + l.length, '| pousos ao descer', l.filter((r) => r.sent === 'desce').map((r) => `${r.fps}${r.corre > 1 ? 'c' : ''}:${r.bate}`).join(' '), '| pedra-chão', Math.max(...l.map((r) => r.mais)), Math.min(...l.map((r) => r.menos)), 'sem pedra', Math.max(...l.map((r) => r.nada)), '| fora do alvo', l.filter((r) => Math.abs(r.pes - r.quer) > 0.4).length);
