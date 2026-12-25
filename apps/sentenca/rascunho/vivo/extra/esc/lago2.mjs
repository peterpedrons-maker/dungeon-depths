// a escada da boca do abismo: do lago (doze pontos) até ao pé, sobe, e desce; a 60, 30 e 20 quadros
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 320, height: 180 } })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto(`http://127.0.0.1:5321/?cap6=1&ir=abismo&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 60000 });
await p.evaluate(() => window.__mdd.setFlag('boca6')); 
await p.waitForTimeout(6000);
const out = await p.evaluate(async () => {
  const THREE = await import('/@id/three'); const M = window.__mdd, T = M.three(), i = M.state().room, R = T.rooms[i]; const PR = 0.3, D = 0.34, res = [`sala ${R.name} chão no alto ${R.groundY(-7, -0.5, 7)} no pé ${R.groundY(-7, -6.3, 0).toFixed(2)}`];
  const pts = []; for (let x = -10; x <= 11; x += 3) for (let z = -2; z >= -26; z -= 3) if (R.groundY(x, z, 0) > -0.6) pts.push([x, z]);
  const anda = (rota, fps, corre) => { const dt = 1 / fps; let [x, z] = rota[0], pes = rota[0][2] ?? R.groundY(x, z, 0), vy = 0, v = 0, bate = 0, t = 0; const p0 = new THREE.Vector3();
    for (const [a, c] of rota.slice(1)) { let ok = false, melhor = 1e9, parado = 0;
      while (parado < 1.2) { t += dt; const dx = a - x, dz = c - z, d = Math.hypot(dx, dz); if (d < 0.3) { ok = true; break; } if (d < melhor - 0.02) (melhor = d, parado = 0); else parado += dt;
        M.placeIn(i, x, z, 0, 0, pes); const rit = R.ritmo?.(x, z, pes) ?? 1; v += (4.2 * (rit === 1 ? corre : 1) * rit - v) * (1 - Math.exp(-dt * 15)); const n = Math.max(1, Math.ceil((v * dt) / 0.1));
        for (let s = 0; s < n; s++) { x += (dx / d) * v * dt / n; z += (dz / d) * v * dt / n; for (let q = 0; q < 2; q++) for (const r of R.rects(pes)) { if (r[4] !== undefined && pes >= r[4] - 0.3) continue; if (r[5] !== undefined && pes < r[5] - 0.5) continue; const qx = Math.max(r[0], Math.min(r[2], x)), cz = Math.max(r[1], Math.min(r[3], z)); const e = Math.hypot(x - qx, z - cz); if (e < PR && e > 1e-6) (x = qx + ((x - qx) / e) * PR, z = cz + ((z - cz) / e) * PR); } p0.set(x, 0, z); R.clampPlayer?.(p0); x = p0.x; z = p0.z; }
        const g = R.groundY(x, z, pes), df = g - pes; if (df >= 0 || (df > -D && vy === 0)) (pes = g, vy = 0); else { vy -= 22 * dt; pes += vy * dt; if (pes <= g) (bate++, pes = g, vy = 0); } }
      if (!ok) return `PRESO a caminho de ${a},${c} em ${x.toFixed(2)},${z.toFixed(2)} pés ${pes.toFixed(2)}`; }
    return `ok pés ${pes.toFixed(2)} pousos ${bate} ${t.toFixed(0)}s`; };
  // por onde se anda: inundação a partir do pé da escada, em casas de 25 cm, com os mesmos muros e a mesma beira funda
  { const G = 0.25, k = (a, c) => a + ',' + c, visto = new Set(), fila = [[-28, -27]]; visto.add(k(-28, -27)); const p0 = new THREE.Vector3();
    while (fila.length) { const [a, c] = fila.pop(); const x = a * G, z = c * G, y = R.groundY(x, z, 0.2); for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = (a + u) * G, nz = (c + w) * G; if (visto.has(k(a + u, c + w)) || Math.abs(nx) > 14 || nz < -34 || nz > 0) continue; const g = R.groundY(nx, nz, y); if (g - y > 0.6) continue; if (R.rects(y).some((r) => !(r[4] !== undefined && y >= r[4] - 0.3) && !(r[5] !== undefined && y < r[5] - 0.5) && Math.hypot(nx - Math.max(r[0], Math.min(r[2], nx)), nz - Math.max(r[1], Math.min(r[3], nz))) < PR - 1e-6)) continue; M.placeIn(i, x, z, 0, 0, y); p0.set(x, 0, z); R.clampPlayer?.(p0); p0.set(nx, 0, nz); R.clampPlayer?.(p0); if (Math.hypot(p0.x - nx, p0.z - nz) > 0.05) continue; visto.add(k(a + u, c + w)); fila.push([a + u, c + w]); } }
    const no = pts.filter(([x, z]) => visto.has(k(Math.round(x / G), Math.round(z / G)))); res.push(`do pé da escada alcançam-se ${visto.size} casas; dos ${pts.length} pontos rasos da beira, ${no.length}; ficam de fora: ${pts.filter((q) => !no.includes(q)).map(([x, z]) => x + ',' + z + '(' + R.groundY(x, z, 0).toFixed(1) + ')').join(' ')}`); }
  for (const dx of [-0.5, 0, 0.5]) res.push(`sobe ${dx}: ` + [60, 30, 20].flatMap((f) => [1, 1.35].map((c) => anda([[-7 + dx, -6.7], [-7 + dx, -0.6]], f, c))).join(' | '));
  for (const dx of [-0.7, 0, 0.7]) res.push(`desce ${dx}: ` + [60, 30, 20].flatMap((f) => [1, 1.35].map((c) => anda([[-7 + dx, -0.2, 7], [-7 + dx, -6.7]], f, c))).join(' | '));
  // o que se vê contra o que se pisa
  const ray = new THREE.Raycaster(); R.group.updateMatrixWorld(true); let a = 0, m = 0, n = 0, soma = 0; const vis = []; R.group.traverseVisible((o) => o.isMesh && vis.push(o));
  for (const dx of [-0.6, 0, 0.6]) for (let z = -0.4; z > -6.4; z -= 0.1) { const g = R.groundY(-7 + dx, z, 7 + z - 0) ; const gg = R.groundY(-7 + dx, z, 7); ray.set(R.group.localToWorld(new THREE.Vector3(-7 + dx, gg + 0.9, z)), new THREE.Vector3(0, -1, 0)); ray.far = 4; const h = ray.intersectObjects(vis, false).find((t) => t.object.material.colorWrite !== false && (t.object.material.opacity ?? 1) > 0.5); if (!h) { n++; continue; } const y = R.group.worldToLocal(h.point.clone()).y - gg; a = Math.max(a, y); m = Math.min(m, y); soma += y; }
  res.push(`pedra-chão +${a.toFixed(2)} ${m.toFixed(2)} sem pedra ${n} média ${(soma / 180).toFixed(2)}`);
  return res; });
console.log(out.join('\n')); await b.close();
