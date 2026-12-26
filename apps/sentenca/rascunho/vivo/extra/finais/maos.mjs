// as mãos dela na mureta: ossos, o que entra na pedra, a folga por cima do beiral, e as fotos. node maos.mjs saida [W H touch]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const [saida, W = 640, H = 360, touch, so] = process.argv.slice(2);
const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
const P = process.env.CURTO ? { conf: [['giz', [1.8, 3.2]]], denovo: [['giz', [1.3, 3.9]]], lancar: [['giz', [1.3]]], nao: [['manto', [3, 5.3]]] } : { conf: [['giz', [0.6, 1.8, 2.4, 3.2, 4.4, 5, 5.6, 6.6]]], denovo: [['giz', [0.1, 1.0, 1.3, 2, 2.6, 3.2, 3.9, 4.8]]], lancar: [['giz', [0.1, 0.8, 1.3, 1.6]]], nao: [['manto', [0.4, 1.5, 3, 4.4, 5.3, 7, 8, 10]], ['chave', [0.3]]] };
try {
  const pg = await br.newPage({ viewport: { width: +W, height: +H }, hasTouch: !!+touch }); pg.setDefaultTimeout(240000);
  pg.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 200)));
  await pg.goto('http://127.0.0.1:5346/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { timeout: 180000 });
  await pg.waitForFunction(() => window.__mdd?.fimJa && window.__mdd.state?.() && window.__mdd.progs().warm === 'done', null, { timeout: 600000 });
  let n = 0; await pg.evaluate((b) => (window.__bb = b), !!process.env.BB);
  for (const [id, ps] of Object.entries(P)) {
    if (so && !so.split(',').includes(id)) continue;
    await pg.evaluate((id) => void window.__mdd.fim(id), id);
    await pg.waitForFunction((id) => { const e = window.__mdd.fim(); return e?.id === id && e.i >= 0 && window.__mdd.fimPreparo()?.acabou; }, id, { timeout: 400000 });
    for (const [nome, ts] of ps) for (const [k, t] of ts.entries()) {
      // (o pano e as mãos têm inércia: vai ao começo do instante e deixa correr)
      await pg.evaluate(([nm, t]) => { const m = window.__mdd; m.fim(undefined, m.fim().planos.findIndex((x) => x[0] === nm), t, true); }, [nome, t]);
      await pg.waitForTimeout(1300);
      const r = await pg.evaluate(() => {
        const T = window.__mdd.three(); const TOPO = 2.1, MURO = 0.17, BEI = 0.05; let out = null;
        T.scene.traverse((o) => {
          if (!o.isSkinnedMesh || !o.visible) return; let g = null, vis = true;
          for (let p = o; p; p = p.parent) { vis &&= p.visible; if (Math.abs(p.position.y - 1.35) < 1e-3 && p.position.z < -0.3 && p.position.z > -0.7 && p.parent) g ??= p.parent; }
          if (!g || !vis) return;
          out ??= { L: { dentro: 0, gap: 9, zs: [9, -9], n: 0 }, R: { dentro: 0, gap: 9, zs: [9, -9], n: 0 } };
          o.updateWorldMatrix(true, true); const inv = g.matrixWorld.clone().invert(); const b = o.skeleton.bones; const si = o.geometry.attributes.skinIndex, sw = o.geometry.attributes.skinWeight; const v = o.position.clone();
          for (let i = 0; i < si.count; i++) {
            let best = 0, w = -1; for (let c = 0; c < 4; c++) { const x = sw.getComponent(i, c); if (x > w) (w = x), (best = si.getComponent(i, c)); }
            const m = /(Left|Right)Hand/.exec(b[best].name); if (!m) continue; const q = out[m[1][0]];
            o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(inv); q.n++; q.min = Math.min(q.min ?? 9, v.y - TOPO);
            q.zs[0] = Math.min(q.zs[0], v.z); q.zs[1] = Math.max(q.zs[1], v.z);
            if (v.z > -MURO && v.z < BEI) q.gap = Math.min(q.gap, v.y - TOPO);
            const fr = v.y > TOPO - 0.1 ? BEI : 0; if (v.y < TOPO && v.y > 0 && v.z > -MURO && v.z < fr) q.dentro = Math.max(q.dentro, Math.min(TOPO - v.y, fr - v.z, v.z + MURO));
          }
        });
        const bb = []; T.scene.traverse((o) => { if (!/Left(Arm|ForeArm|Hand|HandIndex1|HandIndex2|HandIndex3|HandIndex4)$/.test(o.name)) return; let g = null; for (let p = o; p; p = p.parent) if (Math.abs(p.position.y - 1.35) < 1e-3 && p.position.z < -0.3 && p.position.z > -0.7) g ??= p; if (!g) return; const v = g.worldToLocal(o.getWorldPosition(o.position.clone())); bb.push(o.name.replace('mixamorigLeft', '').replace('mixamorig:Left', '') + ' ' + v.toArray().map((x) => x.toFixed(2)).join(',')); }); const os = []; T.scene.traverse((o) => { if (!/(Left|Right)Arm$/.test(o.name)) return; let ok = false; for (let p = o; p; p = p.parent) if (Math.abs(p.position.y - 1.35) < 1e-3 && p.position.z < -0.3 && p.position.z > -0.7) ok = true; if (!ok) return; const f = o.children.find((c) => /ForeArm$/.test(c.name)), h = f?.children.find((c) => /Hand$/.test(c.name)); if (!h) return; const w = (x) => x.getWorldPosition(x.position.clone()); os.push([w(o).distanceTo(w(f)), w(f).distanceTo(w(h))].map((x) => +x.toFixed(4))); });
        const f = (q) => q && `entra ${(q.dentro * 100).toFixed(1)} cm, folga ${q.gap > 5 ? '-' : (q.gap * 100).toFixed(1)}, mais baixo ${(q.min * 100).toFixed(1)}, z ${q.zs.map((x) => x.toFixed(2)).join('..')}`;
        return { t: window.__mdd.fim().t, esq: f(out?.L), dir: f(out?.R), os: JSON.stringify(os) + (window.__bb ? bb.join(' | ') : '') };
      });
      await pg.screenshot({ path: `${saida}_${n++}.png`, timeout: 200000 });
      console.log(id, nome, t, '| ESQ', r.esq, '| DIR', r.dir, '|', r.os);
    }
  }
} catch (e) { console.log('FALHOU', e.message.slice(0, 400)); }
await br.close();
