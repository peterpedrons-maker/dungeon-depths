// A RÉGUA DO PIXEL (DESIGN.md §333): em cada superfície com imagem, quantos pixels de textura por metro, se estão esticados e se são nítidos.
// node tools/mede_pixel.mjs --url http://127.0.0.1:5321/ --sala <nome ou número> [--sai arquivo.json] : mede a metade do mundo dessa sala
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
const { chromium } = createRequire(`${execSync('npm root -g').toString().trim()}/`)('playwright');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 640, height: 360 } });
p.on('pageerror', (e) => console.log('ERRO', e.message));
await p.goto(`${arg('url', 'http://127.0.0.1:5321/')}?ir=${arg('sala', 'vestibulo')}&titulo=0&intro=0&splash=0&lang=pt&aviso=0`);
await p.waitForFunction(() => window.__mdd?.three && window.__mdd.boot?.().mode === 'play', null, { timeout: 90000 });
await p.waitForFunction(() => { const b = window.__mdd.boot(); return !b.resto || b.resto.fase === 'pronto'; }, null, { timeout: 120000 }).catch(() => console.log('(o mundo não acabou de montar)'));
const r = await p.evaluate(() => {
  const { scene, rooms } = window.__mdd.three();
  scene.updateMatrixWorld(true);
  const saida = [];
  const V = scene.position.constructor;
  const a = new V(), b = new V(), c = new V(), e1 = new V(), e2 = new V(), n = new V();
  scene.traverse((o) => {
    if (!o.isMesh || !o.geometry?.attributes?.position) return;
    const g = o.geometry, pos = g.attributes.position, uv = g.attributes.uv, ix = g.index;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const grupos = g.groups.length && Array.isArray(o.material) ? g.groups : [{ start: 0, count: ix ? ix.count : pos.count, materialIndex: 0 }];
    let vis = true; for (let q = o; q; q = q.parent) if (!q.visible) vis = false;
    for (const gr of grupos) {
      const m = mats[gr.materialIndex ?? 0]; const t = m?.map; if (!t?.image || !uv) continue;
      const W = t.image.width * Math.abs(t.repeat.x), H = t.image.height * Math.abs(t.repeat.y);
      let area = 0, sA = 0, sB = 0, nx = 0, ny = 0, nz = 0, y0 = 1e9, y1 = -1e9; const fim = Math.min(gr.start + gr.count, ix ? ix.count : pos.count);
      const passo = 3 * Math.max(1, Math.floor((fim - gr.start) / 3 / 400));
      for (let i = gr.start; i + 2 < fim; i += passo) {
        const [i0, i1, i2] = [0, 1, 2].map((k) => (ix ? ix.getX(i + k) : i + k));
        a.fromBufferAttribute(pos, i0).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(pos, i1).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(pos, i2).applyMatrix4(o.matrixWorld);
        e1.subVectors(b, a); e2.subVectors(c, a); const A = n.crossVectors(e1, e2).length() / 2; if (A < 1e-6) continue; n.normalize(); if (n.y > 0.6) ny += A; else if (n.y < -0.6) nz += A; else nx += A; y0 = Math.min(y0, a.y, b.y, c.y); y1 = Math.max(y1, a.y, b.y, c.y);
        const u1 = (uv.getX(i1) - uv.getX(i0)) * W, v1 = (uv.getY(i1) - uv.getY(i0)) * H, u2 = (uv.getX(i2) - uv.getX(i0)) * W, v2 = (uv.getY(i2) - uv.getY(i0)) * H;
        // os dois tamanhos do pixel (valores singulares da passagem metro -> pixel)
        const E = e1.dot(e1), F = e1.dot(e2), G = e2.dot(e2), D = E * G - F * F; if (D < 1e-12) continue;
        const xx = (u1 * u1 * G - 2 * u1 * u2 * F + u2 * u2 * E) / D, yy = (v1 * v1 * G - 2 * v1 * v2 * F + v2 * v2 * E) / D, xy = (u1 * v1 * G - (u1 * v2 + u2 * v1) * F + u2 * v2 * E) / D;
        const tr = xx + yy, dd = Math.sqrt(Math.max(0, (xx - yy) ** 2 + 4 * xy * xy)); const s1 = Math.sqrt((tr + dd) / 2), s2 = Math.sqrt(Math.max(0, (tr - dd) / 2));
        area += A; sA += s1 * A; sB += s2 * A;
      }
      if (!area) continue;
      const w = new V().setFromMatrixPosition(o.matrixWorld); const bb = (g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere)); w.copy(bb.center).applyMatrix4(o.matrixWorld);
      let sala = '?'; try { let best = 1e9; rooms.forEach((R) => { const cx = R.origin?.x ?? R.group?.position.x ?? 0, cz = R.origin?.z ?? R.group?.position.z ?? 0; for (let q = o; q; q = q.parent) if (q === R.group) { best = -1; sala = R.name; } if (best < 0) return; void cx; void cz; }); } catch { /* */ }
      saida.push({ lado: ny >= nx && ny >= nz ? 'piso' : nx >= nz ? 'parede' : 'teto', y0: +y0.toFixed(2), y1: +y1.toFixed(2), pos: [w.x, w.y, w.z].map((q) => +q.toFixed(1)), prog: (m.customProgramCacheKey?.() || '').slice(0, 60), sala, nome: [o.name, m.name, t.name].filter(Boolean).join('/'), tipo: m.type, img: `${t.image.width}x${t.image.height}`, area: +area.toFixed(2) * (o.isInstancedMesh ? o.count : 1), max: Math.round(sA / area), min: Math.round(sB / area), mag: t.magFilter === 1003 ? 'nitido' : 'BORRADO', transp: !!m.transparent, add: m.blending === 2, em: [w.x, w.y, w.z].map((q) => +q.toFixed(1)), vis, chaves: Object.keys(m.userData || {}).join(','), cor: m.color?.getHexString?.() });
    }
  });
  return { saida, rooms: rooms.map((R) => Object.keys(R).slice(0, 14).join(',')).slice(0, 1) };
});
await b.close();
console.log(r.rooms[0], r.saida.length, 'superfícies com imagem');
writeFileSync(arg('sai', '/tmp/pixel.json'), JSON.stringify(r.saida));
