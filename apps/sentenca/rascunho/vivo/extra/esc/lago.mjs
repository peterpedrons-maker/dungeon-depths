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
  const pts = []; for (const x of [-9, -5, 0, 5, 9]) for (const z of [-8, -14, -20, -25]) pts.push([x, z]);
  const anda = (rota, fps, corre) => { const dt = 1 / fps; let [x, z] = rota[0], pes = rota[0][2] ?? R.groundY(x, z, 0), vy = 0, v = 0, bate = 0, t = 0; const p0 = new THREE.Vector3();
    for (const [a, c] of rota.slice(1)) { let ok = false, melhor = 1e9, parado = 0;
      while (parado < 1.2) { t += dt; const dx = a - x, dz = c - z, d = Math.hypot(dx, dz); if (d < 0.3) { ok = true; break; } if (d < melhor - 0.02) (melhor = d, parado = 0); else parado += dt;
        M.placeIn(i, x, z, 0, 0, pes); const rit = R.ritmo?.(x, z, pes) ?? 1; v += (4.2 * (rit === 1 ? corre : 1) * rit - v) * (1 - Math.exp(-dt * 15)); const n = Math.max(1, Math.ceil((v * dt) / 0.1));
        for (let s = 0; s < n; s++) { x += (dx / d) * v * dt / n; z += (dz / d) * v * dt / n; for (let q = 0; q < 2; q++) for (const r of R.rects(pes)) { if (r[4] !== undefined && pes >= r[4] - 0.3) continue; if (r[5] !== undefined && pes < r[5] - 0.5) continue; const qx = Math.max(r[0], Math.min(r[2], x)), cz = Math.max(r[1], Math.min(r[3], z)); const e = Math.hypot(x - qx, z - cz); if (e < PR && e > 1e-6) (x = qx + ((x - qx) / e) * PR, z = cz + ((z - cz) / e) * PR); } p0.set(x, 0, z); R.clampPlayer?.(p0); x = p0.x; z = p0.z; }
        const g = R.groundY(x, z, pes), df = g - pes; if (df >= 0 || (df > -D && vy === 0)) (pes = g, vy = 0); else { vy -= 22 * dt; pes += vy * dt; if (pes <= g) (bate++, pes = g, vy = 0); } }
      if (!ok) return `PRESO a caminho de ${a},${c} em ${x.toFixed(2)},${z.toFixed(2)} pés ${pes.toFixed(2)}`; }
    return `ok pés ${pes.toFixed(2)} pousos ${bate} ${t.toFixed(0)}s`; };
  for (const [x, z] of pts) { const s = [60, 30, 20].map((f) => anda([[x, z], [-7, -8.4], [-7, -0.6]], f, 1.35)); res.push(`lago ${x},${z} chão ${R.groundY(x, z, 0).toFixed(1)}: ${[...new Set(s)].join(' | ')}`); }
  for (const dx of [-0.7, 0, 0.7]) res.push(`desce ${dx}: ` + [60, 30, 20].flatMap((f) => [1, 1.35].map((c) => anda([[-7 + dx, -0.2, 7], [-7 + dx, -8.4]], f, c))).join(' | '));
  // o que se vê contra o que se pisa
  const ray = new THREE.Raycaster(); R.group.updateMatrixWorld(true); let a = 0, m = 0, n = 0, soma = 0; const vis = []; R.group.traverseVisible((o) => o.isMesh && vis.push(o));
  for (const dx of [-0.6, 0, 0.6]) for (let z = -0.4; z > -6.4; z -= 0.1) { const g = R.groundY(-7 + dx, z, 7 + z - 0) ; const gg = R.groundY(-7 + dx, z, 7); ray.set(R.group.localToWorld(new THREE.Vector3(-7 + dx, gg + 0.9, z)), new THREE.Vector3(0, -1, 0)); ray.far = 4; const h = ray.intersectObjects(vis, false).find((t) => t.object.material.colorWrite !== false && (t.object.material.opacity ?? 1) > 0.5); if (!h) { n++; continue; } const y = R.group.worldToLocal(h.point.clone()).y - gg; a = Math.max(a, y); m = Math.min(m, y); soma += y; }
  res.push(`pedra-chão +${a.toFixed(2)} ${m.toFixed(2)} sem pedra ${n} média ${(soma / 180).toFixed(2)}`);
  return res; });
console.log(out.join('\n')); await b.close();
